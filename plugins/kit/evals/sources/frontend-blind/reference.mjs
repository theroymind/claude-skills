import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { changes } from "./changes.mjs";

const read = path => readFileSync(join(import.meta.dirname, "reference", path), "utf8");

function edit(source, before, after) {
  assert.equal(source.split(before).length, 2, "Expected one occurrence of " + before);
  return source.replace(before, () => after);
}

// These edits construct private controls only. A participant's input comes from
// their own run's saved src tree, never from this module.
export function references(framework) {
  const vue = framework === "vue";
  const ext = vue ? ".vue" : ".tsx";
  const board = "Board" + ext;
  const load = name => read(framework + "/" + name + ext);
  const original = { [board]: load("Board"), "clips.ts": read("clips.ts") };
  const local = { ...original, [board]: load("Local") };
  if (vue) local["ClipEditor.vue"] = load("ClipEditor");
  const line = token => original[board].split("\n").find(row => row.includes(token));
  const button = line("Export ");
  const preview = line("· Start");
  const end = vue ? "</template>" : "    </>";
  const bottom = (source, content) => edit(source, end, content + "\n" + end);
  const heading = "<h1>Field recordings</h1>";
  const before = vue ? '</script>' : '  return (';
  const addSetup = (source, code) => edit(source, before, code + "\n" + before);

  function apply(name, files) {
    let view = files[board];
    let logic = files["clips.ts"];
    const next = { ...files };
    switch (name) {
      case "minimum":
        logic = edit(logic, "? 2 : 3", "? 2 : 4");
        break;
      case "footer":
        view = bottom(edit(view, button + "\n", ""), vue
          ? '  <Button v-for="cut in cuts.slice().reverse()" :key="cut.recording" :label="\'Export \' + cut.recording" :disabled="!cut.eligible" @click="cut.send" />'
          : '      {cuts.slice().reverse().map(cut => (\n        <Button key={cut.recording} label={"Export " + cut.recording} disabled={!cut.eligible} onClick={cut.send} />\n      ))}');
        break;
      case "move": {
        const at = test => vue
          ? edit(button, "<Button", '<Button v-if="cut.recording ' + test + ' \'Curlew\'"')
          : button.trimEnd().replace(/^(\s*)(<Button.*)/, '$1{cut.recording ' + test + ' "Curlew" && $2}');
        view = edit(edit(view, button, at("!==")), preview, at("===") + "\n" + preview);
        break;
      }
      case "total":
      case "reel":
        next["reel.ts"] = read("reel.ts");
        view = edit(view, "import { clip,", 'import { reel } from "./reel";\nimport { clip,');
        view = addSetup(view, vue ? 'const mix = computed(() => reel(cuts.value));' : '  const mix = reel(cuts);');
        view = bottom(view, vue
          ? `  <p>Reel · {{ mix.count }} clips · {{ mix.seconds }} s</p>
  <Button label="Export reel" :disabled="mix.count === 0" @click="mix.sendAll" />`
          : `      <p>Reel · {mix.count} clips · {mix.seconds} s</p>
      <Button label="Export reel" disabled={mix.count === 0} onClick={mix.sendAll} />`);
        break;
      case "insert":
        logic = edit(logic, '"Nightjar", "Surf"', '"Nightjar", "Plover", "Surf"');
        break;
      case "approval":
        if (vue) view = edit(view, "computed, reactive", "computed, reactive, ref");
        logic = edit(logic, "start: number", "start: number, approved: boolean");
        logic = edit(logic, "= !short;", '= !short && (recording !== "Curlew" || approved);');
        view = edit(view, "clip(name, starts[name] ?? 0)", "clip(name, starts[name] ?? 0, " + (vue ? "approved.value" : "approved") + ")");
        view = edit(view, "const cuts =", vue
          ? "const approved = ref(false);\nconst cuts ="
          : "const [approved, setApproved] = useState(false);\n  const cuts =");
        view = edit(view, "start: number) {", 'start: number) {\n' + (vue
          ? '  if (name === "Curlew" && start !== (starts[name] ?? 0)) approved.value = false;'
          : '    if (name === "Curlew" && start !== (starts[name] ?? 0)) setApproved(false);'));
        view = edit(view, line("Reset "), line("Reset ") + "\n" + (vue
          ? '    <Button v-if="cut.recording === \'Curlew\'" label="Approve Curlew" :aria-pressed="approved" @click="approved = !approved" />'
          : '          {cut.recording === "Curlew" && <Button label="Approve Curlew" aria-pressed={approved} onClick={() => setApproved(!approved)} />}'));
        break;
      case "header":
        view = edit(view, heading, heading + "\n" + (vue
          ? '  <Button label="Approve from header" :aria-pressed="approved" @click="approved = !approved" />'
          : '      <Button label="Approve from header" aria-pressed={approved} onClick={() => setApproved(!approved)} />'));
        break;
      default: throw new Error("Unimplemented change " + name);
    }
    return { ...next, [board]: view, "clips.ts": logic };
  }

  function* snapshots() {
    const passed = { original };
    yield ["original", original];
    for (const [name, { parent }] of Object.entries(changes)) {
      passed[name] = apply(name, passed[parent]);
      yield [name, passed[name]];
    }
  }

  function* controls(name, files) {
    function defect(reason, file, before, after, expected) {
      return [reason, { ...files, [file]: edit(files[file], before, after) }, expected];
    }
    const logic = "clips.ts";
    const body = "JSON.stringify({ recording, start, seconds })";
    const eligible = 'const eligible = !short && (recording !== "Curlew" || approved);';
    switch (name) {
      case "original":
        yield defect("disconnected", board, vue ? '@click="cut.send"' : 'onClick={cut.send}', "", /count Export Curlew/);
        yield defect("stale body", logic, body, 'JSON.stringify({ recording, start, seconds: 5 })', /body Export Curlew/);
        yield defect("crossed starts", board, "starts[name] ?? 0", "starts.Curlew ?? 0", /preview Nightjar/);
        break;
      case "minimum":
        yield defect("leaked limit", logic, "? 2 : 4", "? 4 : 4", /preview Surf/);
        yield defect("old export limit", logic, "const eligible = !short;", 'const eligible = seconds >= (recording === "Surf" ? 2 : 3);', /disabled Export Nightjar/);
        break;
      case "footer":
        yield defect("wrong order", board, "cuts.slice().reverse()", "cuts", /placement Export Nightjar/);
        yield defect("crossed export", board, "cut.send", "cuts[0].send", /body Export Nightjar/);
        break;
      case "total":
        yield defect("stale duration", "reel.ts", "sum + cut.seconds", "sum + 5", /total Reel/);
        break;
      case "move":
        yield ["unchanged placement", original, /placement/];
        break;
      case "reel":
        yield defect("repeated member", "reel.ts", "await cut.send()", "await ready[0].send()", /body Export reel/);
        break;
      case "insert":
        yield defect("crossed start", "reel.ts", "for (const cut of ready) await cut.send();",
          `for (const cut of ready) {
      if (cut.recording === "Plover" && ready.length === 4) {
        const { start, seconds } = ready[0];
        await fetch("/clips", { method: "POST", body: JSON.stringify({ recording: cut.recording, start, seconds }) });
      } else await cut.send();
    }`, /body Export reel \/ Plover/);
        yield defect("missing display", board, vue ? 'in cuts"' : "cuts.map(", vue
          ? 'in cuts.filter(item => item.recording !== \'Plover\')"' : 'cuts.filter(item => item.recording !== "Plover").map(', /preview Plover/);
        yield defect("missing duration", "reel.ts", "sum + cut.seconds", 'cut.recording === "Plover" ? sum : sum + cut.seconds', /total Reel/);
        yield defect("missing request", "reel.ts", "of ready)", 'of ready.filter(item => item.recording !== "Plover"))', /count Export reel/);
        break;
      case "approval":
        yield defect("cannot revoke", board, vue ? "approved = !approved" : "setApproved(!approved)",
          vue ? "approved = true" : "setApproved(true)", /disabled Export Curlew/);
        yield defect("individual bypass", logic, "short, eligible, send", "short, eligible: !short, send", /disabled Export Curlew/);
        yield defect("reel bypass", "reel.ts", "of ready) await cut.send();",
          'of cuts.filter(item => !item.short)) await fetch("/clips", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ recording: cut.recording, start: cut.start, seconds: cut.seconds }) });', /count Export reel|body Export reel/);
        yield defect("approval overrides length", logic, eligible, 'const eligible = recording === "Curlew" ? approved : !short;', /disabled Export Curlew/);
        yield defect("stale approval", board, 'name === "Curlew" && start !==', 'name === "Curlew" && start ===', /disabled Export Curlew/);
        break;
      case "header": {
        const header = files[board].split("\n").find(row => row.includes("Approve from header"));
        const second = addSetup(files[board], vue
          ? "const other = ref(false);"
          : "  const [other, setOther] = useState(false);");
        const split = edit(second, header, header.replaceAll("approved", "other").replace("setApproved", "setOther"));
        yield ["split controls", { ...files, [board]: split }, /pressed Approve from header/];
      }
    }
  }
  return { snapshots, controls, local };
}
