import { baseline, changes, silk, four } from "./changes.mjs";
import { edit } from "./snapshots.mjs";

const wool = "Math.ceil(metres / 2)";
const linen = "return metres;";

function formula(files, change, yarn = change.yarn) {
  return yarn === "wool"
    ? edit(files, "orders.ts", "return " + wool, "return " + change.formula)
    : edit(files, "orders.ts", linen, "return " + change.formula + ";");
}

// Materialize a step only after the previous working snapshot passes.
export function* cases(source) {
  const original = { name: "original", files: source.initial, counts: baseline };
  yield original;
  for (const change of changes) {
    const files = formula(original.files, change);
    yield { name: change.name, parent: original, files, change, counts: change.counts };
  }
  yield { ...original, name: "bar", parent: original, files: source.bar(original.files), bar: true };
  yield { ...original, name: "totals", parent: original, files: source.totals(original.files), batch: true };
  yield { name: "silk", parent: original, files: source.silk(original.files), counts: silk, silk: true };

  let last = original;
  for (const [name, apply, expectations] of [
    ["birch", source.moveBirch, { birchFirst: true }],
    ["batch", source.totals, { batch: true }],
    ["oak", source.oak, { counts: four }],
    ["guard", source.calibration, { calibration: true }],
    ["toolbar", source.toolbar, { toolbar: true }],
  ]) {
    last = { ...last, ...expectations, name, parent: last, files: apply(last.files) };
    yield last;
  }
}

// Bad variants start from a passing snapshot and must fail for the named observation.
export function* controls(source, scenario) {
  const { name, files, change } = scenario;
  const { board, station, birch, vue } = source;
  if (name === "original") {
    const binding = vue ? '@click="station.order"' : "onClick={station.order}";
    yield ["disconnected", edit(files, station, binding, ""), /order count Order Birch/];
    const stale = edit(files, "orders.ts", "body: JSON.stringify(order)",
      'body: JSON.stringify(order.loom === "Elm" && order.metres === 4 ? { ...order, skeins: 3 } : order)');
    yield ["stale payload", stale, /payload Order Elm/];
  }
  if (change) {
    const other = change.yarn === "wool" ? "linen" : "wool";
    const caller = other === "linen" ? "Elm" : "Birch";
    yield ["leaked rule", formula(files, change, other), new RegExp("preview " + caller)];
    if (name === "minimum") {
      yield ["constant wool", edit(files, "orders.ts", change.formula, "2"), /preview Birch · 5 m · Skeins 3/];
      const stale = edit(files, "orders.ts", "body: JSON.stringify(order)",
        'body: JSON.stringify(order.loom === "Ash" ? { ...order, skeins: 2 } : order)');
      yield ["constant payload", stale, /payload Order Ash at 5 m/];
    }
  }
  if (name === "bar") {
    const switched = files[board].replace(/Order (Birch|Ash)/g, label => label === "Order Ash" ? "Order Birch" : "Order Ash");
    yield ["reversed bar", { ...files, [board]: switched }, /bar order/];
    const ash = 'const ash = useStation("Ash", "wool");';
    const crossed = edit(files, board, ash, ash + '\n  function crossed() { return submit({ loom: "Ash", metres: birch.metres, skeins: birch.skeins }); }');
    const imported = edit(crossed, board, "import { useStation }", 'import { submit } from "./orders";\nimport { useStation }');
    yield ["crossed lengths", edit(imported, board, "ash.order", "crossed"), /payload Order Ash/];
  }
  if (name === "totals") {
    yield ["stale total", edit(files, "batch.ts", "sum + station.metres", "sum + 1"), /total All looms · 4 m/];
  }
  if (name === "silk") {
    const wrong = vue
      ? edit(files, "SilkStation.vue", "spools: spools.value", "skeins: spools.value")
      : edit(files, "SilkStation.tsx", ", spools }", ", skeins: spools }");
    yield ["wrong silk unit", wrong, /payload Order Oak/];
  }
  if (name === "birch") {
    const lines = files[birch].split("\n");
    const preview = lines.findIndex(line => line.includes("aria-live"));
    [lines[preview], lines[preview - 1]] = [lines[preview - 1], lines[preview]];
    yield ["unmoved Birch", { ...files, [birch]: lines.join("\n") }, /placement Birch/];
  }
  if (name === "batch") {
    const crossed = edit(files, "batch.ts", "await station.order();",
      'await submit({ loom: station.loom, metres: members[0].metres, skeins: members[0].skeins });');
    const imported = edit(crossed, "batch.ts", "import type", 'import { submit } from "./orders";\nimport type');
    yield ["crossed batch", imported, /payload Order all at 2 m .* Ash/];
  }
  if (name === "oak") {
    const oak = files[board].split("\n").find(line => line.includes("stations.oak"));
    yield ["missing display", edit(files, board, oak, ""), /preview Oak/];
    yield ["missing total", edit(files, "batch.ts", "sum + station.skeins", 'station.loom === "Oak" ? sum : sum + station.skeins'), /total All looms/];
    yield ["missing batch member", edit(files, "batch.ts", "of members)", "of members.slice(0, 3))"), /order count Order all/];
  }
  if (name === "guard") {
    const unguarded = edit(files, "batch.ts", "for (const station of members) await station.order();",
      "for (const { loom, metres, skeins } of members) await submit({ loom, metres, skeins });");
    yield ["bulk bypass", edit(unguarded, "batch.ts", "import type", 'import { submit } from "./orders";\nimport type'), /order count Order all|payload Order all at 1 m \/ Ash/];
    yield ["individual bypass", edit(files, "useBirchStation.ts", vue ? "if (calibrated.value) " : "if (calibrated) ", ""), /order count Order Birch|unexpected traffic/];
  }
  if (name === "toolbar") {
    const second = edit(files, board, "const stations =", "const other = useBirchStation();\n  const stations =");
    const control = vue ? ':station="stations.birch" label' : "station={stations.birch} label";
    yield ["split calibration", edit(second, board, control, control.replace("stations.birch", "other")), /calibration state/];
  }
}
