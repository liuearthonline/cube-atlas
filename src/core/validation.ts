import { centers, colors, faces, type CubeState } from "./cube";
// Order around each corner is significant. Only cyclic permutations are possible.
const corners = [
  [8, 9, 20],
  [6, 18, 38],
  [0, 36, 47],
  [2, 45, 11],
  [29, 26, 15],
  [27, 44, 24],
  [33, 53, 42],
  [35, 17, 51],
];
const edges = [
  [5, 10],
  [7, 19],
  [3, 37],
  [1, 46],
  [32, 16],
  [28, 25],
  [30, 43],
  [34, 52],
  [23, 12],
  [21, 41],
  [50, 39],
  [48, 14],
];
function parity(p: number[]) {
  return (
    p.reduce((n, v, i) => n + p.slice(i + 1).filter((x) => x < v).length, 0) % 2
  );
}
export function validate(s: CubeState) {
  const c = centers(s);
  const fail = (error: string, indices: number[] = []) => ({
    error,
    indices,
    facelets: "",
  });
  if (new Set(c).size !== 6 || c.includes(null))
    return fail(
      "六个中心需要使用六种不同的颜色。",
      faces.map((_, i) => i * 9 + 4),
    );
  for (const color of colors) {
    const count = s.filter((x) => x === color).length;
    if (count > 9)
      return fail(color + "色多了 " + (count - 9) + " 格，请检查同色贴片。");
  }
  const missing = s.filter((x) => !x).length;
  if (missing) return fail("还有 " + missing + " 格未填写。");
  if (
    s.length !== 54 ||
    colors.some((color) => s.filter((x) => x === color).length !== 9)
  )
    return fail("每种颜色需要正好 9 格。");
  const facelets = s.map((x) => faces[c.indexOf(x)]).join("");
  const permutations: number[][] = [];
  for (const pieces of [edges, corners]) {
    const type = pieces === edges ? "棱" : "角",
      k = pieces[0].length;
    const canonical = pieces.map((piece) =>
      piece.map((i) => faces[Math.floor(i / 9)]).join(""),
    );
    const perm: number[] = [];
    let twist = 0;
    for (const indices of pieces) {
      const word = indices.map((i) => facelets[i]).join("");
      const index = canonical.findIndex((x) => (x + x).includes(word));
      if (index < 0)
        return fail(
          "标出的" + type + "块配色或顺序不正确，请对照实物检查。",
          indices,
        );
      if (perm.includes(index))
        return fail("有两块相同的" + type + "块，请核对标出的颜色。", [
          ...indices,
          ...pieces[perm.indexOf(index)],
        ]);
      perm.push(index);
      twist += (word + word).indexOf(canonical[index]);
    }
    if (twist % k)
      return fail(
        type +
          "块方向异常，无法通过正常旋转还原。请检查是否有" +
          type +
          "块翻转。",
      );
    permutations.push(perm);
  }
  if (parity(permutations[0]) !== parity(permutations[1]))
    return fail("棱块和角块的排列奇偶性不同，请检查是否有两块互换。");
  return { facelets, error: "", indices: [] as number[] };
}
