#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { readFileSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative } from "node:path";

const SOURCE_FILE_PATTERN = /\.(ts|tsx)$/;
const SKIPPED_FILE_PATTERN = /(\.d\.ts|\.generated\.ts)$|\/node_modules\//;
const TEST_FILE_PATTERN = /\.(spec|test)\.tsx?$|\.testUtils\.tsx?$|\/e2e\//;
const PRAGMA_COMMENT_PATTERN = /^(\/\/\s*@ts-strict-ignore|\/\/\/\s*<reference|#!)/;
const TRIVIAL_FUNCTIONS = new Set(["String", "Number", "Boolean", "BigInt", "Symbol", "t"]);
const TRIVIAL_METHODS = new Set([
  "Object.keys",
  "Object.values",
  "Object.entries",
  "Array.isArray",
]);
const TRIVIAL_RECEIVERS = new Set(["Math"]);
const MINIMUM_SIGNATURE_FIELDS = 3;

const readStdin = () => readFileSync(0, "utf8");

const runGit = (args, cwd) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });

const findRepoRoot = filePath => {
  const fileDirectory = dirname(filePath);
  const output = runGit(["rev-parse", "--show-toplevel"], fileDirectory);
  return output.trim();
};

const isTracked = (filePath, repoRoot) => {
  try {
    runGit(["ls-files", "--error-unmatch", filePath], repoRoot);
    return true;
  } catch {
    return false;
  }
};

const parseAddedLines = diffOutput => {
  const addedLines = new Set();
  const hunkHeaders = diffOutput.matchAll(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/gm);
  for (const header of hunkHeaders) {
    const start = Number(header[1]);
    const count = header[2] === undefined ? 1 : Number(header[2]);
    for (let line = start; line < start + count; line++) addedLines.add(line);
  }
  return addedLines;
};

const getAddedLines = (filePath, repoRoot, lineCount) => {
  const isNewFile = !isTracked(filePath, repoRoot);
  if (isNewFile) {
    const allLines = Array.from({ length: lineCount }, (_, index) => index + 1);
    return new Set(allLines);
  }
  const diffOutput = runGit(["diff", "-U0", "HEAD", "--", filePath], repoRoot);
  return parseAddedLines(diffOutput);
};

const loadTypeScript = repoRoot => {
  const packagePath = join(repoRoot, "package.json");
  const requireFromRepo = createRequire(packagePath);
  return requireFromRepo("typescript");
};

const loadFirstPartyAliases = (ts, repoRoot) => {
  const tsconfigPath = join(repoRoot, "tsconfig.json");
  const { config } = ts.readConfigFile(tsconfigPath, ts.sys.readFile);
  const pathKeys = Object.keys(config?.compilerOptions?.paths ?? {});
  return pathKeys.map(key => key.replace(/\*$/, ""));
};

const createChecker = context => {
  const { ts, sourceFile, addedLines, isTestFile, firstPartyAliases } = context;
  const findings = new Map();

  const lineOf = position => sourceFile.getLineAndCharacterOfPosition(position).line + 1;

  const report = (position, message) => {
    const line = lineOf(position);
    if (!addedLines.has(line)) return;
    findings.set(`${line}:${message}`, { line, message });
  };

  const shorten = text => {
    const singleLine = text.replace(/\s+/g, " ");
    return singleLine.length > 50 ? `${singleLine.slice(0, 47)}...` : singleLine;
  };

  const unwrap = expression => {
    let current = expression;
    while (
      ts.isParenthesizedExpression(current) ||
      ts.isAwaitExpression(current) ||
      ts.isAsExpression(current) ||
      ts.isNonNullExpression(current) ||
      ts.isSatisfiesExpression(current) ||
      ts.isSpreadElement(current)
    ) {
      current = current.expression;
    }
    return current;
  };

  const isCall = node => ts.isCallExpression(node) || ts.isNewExpression(node);

  const isTrivialCall = call => {
    const callee = call.expression;
    if (ts.isIdentifier(callee)) return TRIVIAL_FUNCTIONS.has(callee.text);
    if (!ts.isPropertyAccessExpression(callee)) return false;
    const calleeText = callee.getText(sourceFile);
    const receiverText = callee.expression.getText(sourceFile);
    return TRIVIAL_METHODS.has(calleeText) || TRIVIAL_RECEIVERS.has(receiverText);
  };

  const takesCallback = call =>
    (call.arguments ?? []).some(argument => ts.isArrowFunction(argument) || ts.isFunctionExpression(argument));

  const describeCall = call => `\`${shorten(call.expression.getText(sourceFile))}(...)\``;

  const isReturnedDirectly = call => {
    const parent = call.parent;
    if (ts.isReturnStatement(parent)) return true;
    return ts.isArrowFunction(parent) && parent.body === call;
  };

  const checkCallArguments = call => {
    if (isReturnedDirectly(call)) return;
    for (const argument of call.arguments ?? []) {
      const inner = unwrap(argument);
      if (!isCall(inner) || isTrivialCall(inner)) continue;
      report(inner.getStart(sourceFile), `${describeCall(inner)} is passed straight into another call. Assign it to a named const first.`);
    }
  };

  const collectConditionCalls = expression => {
    const inner = unwrap(expression);
    if (ts.isPrefixUnaryExpression(inner)) return collectConditionCalls(inner.operand);
    if (ts.isBinaryExpression(inner)) {
      const leftCalls = collectConditionCalls(inner.left);
      const rightCalls = collectConditionCalls(inner.right);
      return [...leftCalls, ...rightCalls];
    }
    return isCall(inner) && !isTrivialCall(inner) ? [inner] : [];
  };

  const checkCondition = expression => {
    const calls = collectConditionCalls(expression);
    for (const call of calls) {
      report(call.getStart(sourceFile), `${describeCall(call)} is called inside a condition. Assign the result to a named const first.`);
    }
  };

  const checkHoistedValue = (expression, location, allowsCallbacks) => {
    if (!expression) return;
    const inner = unwrap(expression);
    if (!isCall(inner) || isTrivialCall(inner)) return;
    if (allowsCallbacks && takesCallback(inner)) return;
    report(inner.getStart(sourceFile), `${describeCall(inner)} is called inside ${location}. Hoist it into a named const above.`);
  };

  const getFunctionName = node => {
    if (node.name && ts.isIdentifier(node.name)) return node.name.text;
    const parent = node.parent;
    if (ts.isVariableDeclaration(parent) && ts.isIdentifier(parent.name)) return parent.name.text;
    return null;
  };

  const isInlineCallback = node => {
    const parent = node.parent;
    if (ts.isCallExpression(parent) || ts.isNewExpression(parent)) return (parent.arguments ?? []).includes(node);
    return ts.isJsxExpression(parent) || ts.isPropertyAssignment(parent);
  };

  const checkSignatureDestructuring = node => {
    if (node.parameters.length !== 1) return;
    const [parameter] = node.parameters;
    if (!ts.isObjectBindingPattern(parameter.name)) return;
    if (parameter.name.elements.length < MINIMUM_SIGNATURE_FIELDS) return;
    if (isInlineCallback(node)) return;
    const functionName = getFunctionName(node);
    const isComponent = functionName !== null && /^[A-Z]/.test(functionName);
    if (isComponent) return;
    report(parameter.getStart(sourceFile), `The signature destructures ${parameter.name.elements.length} fields. Name the param and destructure it on the first line of the body.`);
  };

  const isFirstPartyModule = modulePath =>
    modulePath.startsWith(".") || firstPartyAliases.some(alias => alias !== "" && modulePath.startsWith(alias));

  const checkViMock = call => {
    const callee = call.expression;
    if (!ts.isPropertyAccessExpression(callee)) return;
    const calleeText = callee.getText(sourceFile);
    if (calleeText !== "vi.mock" && calleeText !== "vi.doMock") return;
    const [moduleArgument] = call.arguments;
    if (!moduleArgument || !ts.isStringLiteralLike(moduleArgument)) return;
    if (!isFirstPartyModule(moduleArgument.text)) return;
    report(call.getStart(sourceFile), `\`${calleeText}("${moduleArgument.text}")\` mocks a first-party module. Render the real module and mock only external boundaries (.agents/rules/testing_vitest/mocking.md).`);
  };

  const checkComments = () => {
    const seenPositions = new Set();
    const text = sourceFile.getFullText();

    const reportComment = range => {
      if (seenPositions.has(range.pos)) return;
      seenPositions.add(range.pos);
      const commentText = text.slice(range.pos, range.end);
      if (PRAGMA_COMMENT_PATTERN.test(commentText)) return;
      const firstLine = lineOf(range.pos);
      const lastLine = lineOf(range.end);
      for (let line = firstLine; line <= lastLine; line++) {
        if (!addedLines.has(line)) continue;
        findings.set(`${line}:comment`, { line, message: "Added a comment. Remove it unless the user asked for a comment in this spot." });
        return;
      }
    };

    const visitTrivia = node => {
      const leading = ts.getLeadingCommentRanges(text, node.pos) ?? [];
      const trailing = ts.getTrailingCommentRanges(text, node.end) ?? [];
      for (const range of [...leading, ...trailing]) reportComment(range);
      for (const child of node.getChildren(sourceFile)) visitTrivia(child);
    };

    visitTrivia(sourceFile);
  };

  const visit = node => {
    if (isCall(node)) {
      if (!isTestFile) checkCallArguments(node);
      if (isTestFile) checkViMock(node);
    }
    if (!isTestFile) {
      if (ts.isIfStatement(node) || ts.isWhileStatement(node) || ts.isDoStatement(node)) checkCondition(node.expression);
      if (ts.isConditionalExpression(node)) checkCondition(node.condition);
      if (ts.isSwitchStatement(node)) checkCondition(node.expression);
      if (ts.isTemplateSpan(node)) checkHoistedValue(node.expression, "a template literal", false);
      if (ts.isJsxExpression(node)) checkHoistedValue(node.expression, "JSX", true);
      if (ts.isPropertyAssignment(node)) checkHoistedValue(node.initializer, "an object literal", false);
      if (ts.isArrayLiteralExpression(node)) {
        for (const element of node.elements) checkHoistedValue(element, "an array literal", false);
      }
    }
    if (ts.isFunctionDeclaration(node) || ts.isArrowFunction(node) || ts.isFunctionExpression(node) || ts.isMethodDeclaration(node)) {
      checkSignatureDestructuring(node);
    }
    ts.forEachChild(node, visit);
  };

  return {
    run: () => {
      checkComments();
      visit(sourceFile);
      return [...findings.values()].sort((first, second) => first.line - second.line);
    },
  };
};

const main = () => {
  const input = JSON.parse(readStdin());
  const requestedPath = input.tool_input?.file_path ?? input.tool_response?.filePath;
  if (!requestedPath || !SOURCE_FILE_PATTERN.test(requestedPath) || SKIPPED_FILE_PATTERN.test(requestedPath)) return 0;
  const filePath = realpathSync(requestedPath);

  const repoRoot = findRepoRoot(filePath);
  const ts = loadTypeScript(repoRoot);
  const sourceText = readFileSync(filePath, "utf8");
  const scriptKind = filePath.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const sourceFile = ts.createSourceFile(filePath, sourceText, ts.ScriptTarget.Latest, true, scriptKind);
  const lineCount = sourceFile.getLineStarts().length;
  const addedLines = getAddedLines(filePath, repoRoot, lineCount);
  if (addedLines.size === 0) return 0;

  const isTestFile = TEST_FILE_PATTERN.test(filePath);
  const firstPartyAliases = loadFirstPartyAliases(ts, repoRoot);
  const checker = createChecker({ ts, sourceFile, addedLines, isTestFile, firstPartyAliases });
  const findings = checker.run();
  if (findings.length === 0) return 0;

  const displayPath = relative(repoRoot, filePath);
  const findingLines = findings.map(finding => `- line ${finding.line}: ${finding.message}`);
  const report = [`Standards check on ${displayPath} (changed lines only):`, ...findingLines].join("\n");
  process.stderr.write(`${report}\n`);
  return 2;
};

try {
  const exitCode = main();
  process.exit(exitCode);
} catch (error) {
  process.stderr.write(`standards-check failed: ${error.message}\n`);
  process.exit(1);
}
