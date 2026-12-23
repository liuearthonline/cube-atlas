export const faces = ["U", "R", "F", "D", "L", "B"] as const;
export type Face = (typeof faces)[number];
export const colors = ["白", "红", "绿", "黄", "橙", "蓝"] as const;
export type Color = (typeof colors)[number] | null;
export type CubeState = readonly Color[];
export const hex = {
  白: "#f8f9fc",
  红: "#ed3038",
  绿: "#00b978",
  黄: "#ffd337",
  橙: "#ff781c",
  蓝: "#146af6",
};
export const paint = (c: Color) => (c ? hex[c] : "#adb5c2");
export const names = { U: "上", R: "右", F: "前", D: "下", L: "左", B: "后" };
export type Move = { face: Face; amount: 1 | -1 | 2 };
export const solved = (scheme: readonly Color[] = colors): CubeState =>
  scheme.flatMap((c) => Array<Color>(9).fill(c));
export const centers = (s: CubeState) => faces.map((_, i) => s[i * 9 + 4]);
export const isSolved = (s: CubeState) =>
  s.length === 54 &&
  new Set(centers(s)).size === 6 &&
  s.every((c, i) => c && c === s[Math.floor(i / 9) * 9 + 4]);
export function parseAlgorithm(str: string): Move[] {
  const txt = str.trim().replace(/[’′]/g, "'");
  if (!txt) return [];
  return txt.split(/\s+/).map((token) => {
    if (!/^[URFDLB]['2]?$/.test(token)) throw Error("请用空格隔开标准转动符号");
    return {
      face: token[0] as Face,
      amount: token[1] === "'" ? -1 : token[1] === "2" ? 2 : 1,
    };
  });
}
export const format = ({ face, amount }: Move) =>
  face + (amount === 1 ? "" : amount === 2 ? "2" : "'");
export const notation = (a: Move[]) => a.map(format).join(" ");
export const invert = (m: Move): Move => ({
  ...m,
  amount: m.amount === 2 ? 2 : m.amount === 1 ? -1 : 1,
});
export const invertAlgorithm = (a: Move[]) => a.slice().reverse().map(invert);
export const describe = (m: Move) =>
  names[m.face] +
  "层" +
  (m.amount === 2
    ? "旋转 180°"
    : (m.amount === 1 ? "顺" : "逆") + "时针旋转 90°");
export type Vec = [number, number, number];
const normals: Vec[] = [
  [0, 1, 0],
  [1, 0, 0],
  [0, 0, 1],
  [0, -1, 0],
  [-1, 0, 0],
  [0, 0, -1],
];
export const geometry = Array.from({ length: 54 }, (_, i) => {
  const f = Math.floor(i / 9),
    x = (i % 3) - 1,
    y = 1 - Math.floor((i % 9) / 3);
  const pos: Vec[] = [
    [x, 1, -y],
    [1, y, -x],
    [x, y, 1],
    [x, -1, y],
    [-1, y, x],
    [-x, y, -1],
  ];
  return { p: pos[f], n: normals[f], i };
});
export function rotation(m: Move) {
  const n = normals[faces.indexOf(m.face)],
    axis = n.findIndex(Boolean);
  return { axis, layer: n[axis], angle: (-m.amount * n[axis] * Math.PI) / 2 };
}
// Facelets and the renderer use the same right-handed coordinate frame.
function rotate(v: Vec, axis: number, sign: number): Vec {
  const a = (axis + 1) % 3,
    b = (axis + 2) % 3,
    out: Vec = [...v];
  out[a] = -sign * v[b];
  out[b] = sign * v[a];
  return out;
}
const destinations = Object.fromEntries(
  faces.map((face) => {
    const { axis, layer } = rotation({ face, amount: 1 });
    return [
      face,
      geometry.map(({ p, n, i }) => {
        if (p[axis] !== layer) return i;
        const key = [
          ...rotate(p, axis, -layer),
          ...rotate(n, axis, -layer),
        ].join();
        return geometry.findIndex((g) => [...g.p, ...g.n].join() === key);
      }),
    ];
  }),
);
export function applyMove(s: CubeState, m: Move): CubeState {
  for (let t = 0; t < (m.amount === -1 ? 3 : m.amount); t++) {
    const out: Color[] = [];
    s.forEach((c, i) => (out[destinations[m.face][i]] = c));
    s = out;
  }
  return s;
}
export const apply = (s: CubeState, a: Move[]) => a.reduce(applyMove, s);
export function scramble() {
  const a: Move[] = [];
  while (a.length < 22) {
    const face = faces[Math.floor(Math.random() * 6)];
    if (
      a.length &&
      faces.indexOf(a[a.length - 1].face) % 3 === faces.indexOf(face) % 3
    )
      continue;
    a.push({
      face,
      amount: ([1, -1, 2] as const)[Math.floor(Math.random() * 3)],
    });
  }
  return a;
}
