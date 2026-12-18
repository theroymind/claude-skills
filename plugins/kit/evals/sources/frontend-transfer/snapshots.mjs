import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const read = name => readFileSync(join(import.meta.dirname, name), "utf8");

// Each edit returns a new source tree. Refuse to silently miss or broaden an edit.
export function edit(files, file, before, after) {
  assert.equal(files[file].split(before).length, 2, file + ": expected one " + before);
  return { ...files, [file]: files[file].replace(before, after) };
}

export function snapshots(framework) {
  const vue = framework === "vue";
  const ext = vue ? ".vue" : ".tsx";
  const board = "Board" + ext;
  const station = "LoomStation" + ext;
  const birch = "BirchStation" + ext;
  const component = name => read(framework + "/" + name + ext);
  const initial = {
    [board]: component("Board"),
    [station]: component("LoomStation"),
    "useStation.ts": read(framework + "/useStation.ts"),
    "orders.ts": read("orders.ts"),
  };

  function place(files, parent, child, before, after) {
    const statement = vue ? `import ${child} from "./${child}.vue";` : `import { ${child} } from "./${child}";`;
    const anchor = files[parent].split("\n").find(line => line.startsWith("import "));
    const imported = edit(files, parent, anchor, statement + "\n" + anchor);
    imported[child + ext] ??= component(child);
    return edit(imported, parent, before, after);
  }

  function silk(files) {
    const widened = edit(files, "orders.ts", "skeins: number };", 'skeins: number } | { loom: "Oak"; metres: number; spools: number };');
    const elm = '<LoomStation loom="Elm" yarn="linen" />';
    return place(widened, board, "SilkStation", elm, elm + "\n" + (vue ? "  " : "      ") + "<SilkStation />");
  }

  function moveBirch(files) {
    return place(files, board, "BirchStation", '<LoomStation loom="Birch" yarn="wool" />', "<BirchStation />");
  }

  function lift(files, name) {
    const path = name + ext;
    const end = vue ? "</script>" : "  return (";
    const setup = files[path].split(end)[0];
    const props = vue
      ? `<script setup lang="ts">
import Button from "./Button.vue";
import type { useStation } from "./useStation";

defineProps<{ station: ReturnType<typeof useStation> }>();
`
      : `import { Button } from "./Button";
import type { useStation } from "./useStation";

type Props = { station: ReturnType<typeof useStation> };

export function ${name}({ station }: Props) {
`;
    return edit(files, path, setup, props);
  }

  function bar(files) {
    const lifted = lift(files, "LoomStation");
    const button = lifted[station].split("\n").find(line => line.includes("station.order"));
    return edit({ ...lifted, [board]: component("BoardWithBar") }, station, button + "\n", "");
  }

  function totals(files) {
    const lifted = lift(files, "LoomStation");
    const batch = { ...lifted, [board]: component("BoardWithTotals"), "batch.ts": read("batch.ts") };
    if (!files[birch]) return batch;
    const line = batch[board].split("\n").find(line => line.includes("stations.birch"));
    const separate = lift(batch, "BirchStation");
    return place(separate, board, "BirchStation", line, line.replace("LoomStation", "BirchStation"));
  }

  function oak(files) {
    const declaration = 'elm: useStation("Elm", "linen"),';
    const registered = edit(files, board, declaration, declaration + "\n" + (vue ? "  " : "    ") + 'oak: useStation("Oak", "wool"),');
    const elm = files[board].split("\n").find(line => line.includes("stations.elm"));
    return edit(registered, board, elm, elm + "\n" + elm.replace("stations.elm", "stations.oak"));
  }

  function calibration(files) {
    const hook = "useBirchStation";
    const specialized = edit(files, board, 'import { useStation }', 'import { useBirchStation } from "./useBirchStation";\nimport { useStation }');
    specialized[hook + ".ts"] = read(framework + "/" + hook + ".ts");
    const built = edit(specialized, board, 'useStation("Birch", "wool")', "useBirchStation()");
    const typed = { ...built, [birch]: built[birch].replaceAll("useStation", hook) };
    const control = vue ? '<BirchCalibration :station="station" label="Calibrate Birch" />'
      : '<BirchCalibration station={station} label="Calibrate Birch" />';
    return place(typed, birch, "BirchCalibration", "</section>", "  " + control + (vue ? "\n  " : "\n    ") + "</section>");
  }

  function toolbar(files) {
    const control = vue ? '<BirchCalibration :station="stations.birch" label="Calibrate Birch from toolbar" />'
      : '<BirchCalibration station={stations.birch} label="Calibrate Birch from toolbar" />';
    return place(files, board, "BirchCalibration", "</h1>", "</h1>\n" + (vue ? "  " : "      ") + control);
  }

  return { initial, vue, board, station, birch, bar, silk, moveBirch, totals, oak, calibration, toolbar };
}
