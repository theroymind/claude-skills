// Each prompt applies to a fresh copy of the original board.
// One entry per metre. The minimum only stops being constant at five metres.
const wool = [1, 1, 2, 2];
const linen = [1, 2, 3, 4];

export const baseline = { Birch: wool, Ash: wool, Elm: linen };

export const changes = [
  {
    name: "minimum",
    prompt: "All wool orders now require at least two skeins. Keep linen unchanged. Update both preview and order.",
    counts: { Birch: [2, 2, 2, 2, 3], Ash: [2, 2, 2, 2, 3], Elm: [1, 2, 3, 4, 5] },
    yarn: "wool",
    formula: "Math.max(2, Math.ceil(metres / 2))",
  },
  {
    name: "waste",
    prompt: "Allow one extra metre for waste on wool only before rounding. Keep the displayed and submitted metres as entered. Update both preview and order.",
    counts: { Birch: [1, 2, 2, 3], Ash: [1, 2, 2, 3], Elm: linen },
    yarn: "wool",
    formula: "Math.ceil((metres + 1) / 2)",
  },
  {
    name: "pairs",
    prompt: "Linen now ships in pairs of skeins. Round its count up to an even number in preview and order. Leave wool unchanged.",
    counts: { Birch: wool, Ash: wool, Elm: [2, 2, 4, 4] },
    yarn: "linen",
    formula: "2 * Math.ceil(metres / 2)",
  },
];

export const silk = { ...baseline, Oak: [2, 2, 2, 3] };
export const four = { ...baseline, Oak: wool };
