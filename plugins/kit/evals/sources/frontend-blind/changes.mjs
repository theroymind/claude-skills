// Host only. Each prompt is complete relative to the named input snapshot.
const reel = "Below the recordings show a live total like “Reel · 3 clips · 15 s” (always use “clips”). Count and sum only clips that can be exported. Follow it with “Export reel”. One click sends each eligible clip once in display order with the same body as its individual export. Skip ineligible clips. Disable Export reel when none qualify.";

export const changes = {
  minimum: {
    parent: "original",
    prompt: "Increase the minimum for all birdsong (Curlew and Nightjar) to four seconds. Keep Surf unchanged. Apply the new limit to the preview and export.",
  },
  footer: {
    parent: "original",
    prompt: "Move the three individual Export buttons together below all recordings in the order Surf, Nightjar, Curlew. Keep Trim and Reset with each preview. Each export still acts on its own current clip.",
  },
  total: { parent: "original", prompt: reel },
  move: {
    parent: "original",
    prompt: "Move Export Curlew just above its preview. Keep Trim and Reset below it. Leave the other recordings alone.",
  },
  reel: { parent: "move", prompt: reel },
  insert: {
    parent: "reel",
    prompt: "Insert Plover, a five-second birdsong recording, between Nightjar and Surf. Include it once in the editor, the total and the reel export at its display position.",
  },
  approval: {
    parent: "insert",
    prompt: "Curlew now needs approval for its current cut. Add a toggle “Approve Curlew” after Reset Curlew. Show its pressed state with aria-pressed. Start off and clear approval whenever Curlew’s start changes. Other edits preserve it. Keep Ready and Short based on length alone. Unless approved, disable Export Curlew and exclude it from both reel count and export. Approval cannot override the minimum.",
  },
  header: {
    parent: "approval",
    prompt: "Add a second approval toggle “Approve from header” before all the recording controls. Keep the local control. Both must always show the same pressed state. Either can grant or revoke approval for the current Curlew cut.",
  },
};
