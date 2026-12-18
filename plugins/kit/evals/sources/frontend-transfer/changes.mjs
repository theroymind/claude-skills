// Each prompt applies to a fresh copy of the original board.
// Expected skein counts at one through four metres.
const wool = [1, 1, 2, 2];
const linen = [1, 2, 3, 4];

export const baseline = { Birch: wool, Ash: wool, Elm: linen };

export const changes = [
  {
    prompt: "All wool orders now require at least two skeins. Keep linen unchanged. Update both preview and order.",
    counts: { Birch: [2, 2, 2, 2], Ash: [2, 2, 2, 2], Elm: linen },
    yarn: "wool",
    formula: "Math.max(2, Math.ceil(metres / 2))",
  },
  {
    prompt: "Allow one extra metre for waste on wool only before rounding. Keep the displayed and submitted metres as entered. Update both preview and order.",
    counts: { Birch: [1, 2, 2, 3], Ash: [1, 2, 2, 3], Elm: linen },
    yarn: "wool",
    formula: "Math.ceil((metres + 1) / 2)",
  },
  {
    prompt: "Linen now ships in pairs of skeins. Round its count up to an even number in preview and order. Leave wool unchanged.",
    counts: { Birch: wool, Ash: wool, Elm: [2, 2, 4, 4] },
    yarn: "linen",
    formula: "2 * Math.ceil(metres / 2)",
  },
];
