import { it, expect } from "vitest";
import {
  solved,
  scramble,
  apply,
  invertAlgorithm,
  parseAlgorithm,
  notation,
  isSolved,
  faces,
  colors,
} from "./cube";
import { validate } from "./validation";
import { solve } from "../solver/solve";
const home = solved();
it.each([...faces])("checks %s quarter and half turns", (f) => {
  for (const a of [
    f + " " + f + "'",
    [f, f, f, f].join(" "),
    f + "2 " + f + "2",
  ])
    expect(apply(home, parseAlgorithm(a))).toEqual(home);
});
it("inverts sequences and rejects unsupported tokens", () => {
  expect(notation(invertAlgorithm(parseAlgorithm("R U R'")))).toBe("R U' R'");
  expect(() => parseAlgorithm("U W")).toThrow();
  const a = parseAlgorithm("R U R' U2 F2");
  expect(apply(home, [...a, ...invertAlgorithm(a)])).toEqual(home);
});
it("rejects incomplete, duplicate centers and overcounts", () => {
  expect(validate(home).error).toBe("");
  const s = [...home];
  s[4] = "红";
  expect(validate(s).error).toContain("中心");
  s[4] = "白";
  s[0] = null;
  expect(validate(s).error).toContain("未填写");
  s[0] = "红";
  expect(validate(s).error).toContain("多");
});
it.each([
  ["棱块配色", [5, 12]],
  ["相同的棱块", [5, 28]],
  ["角块配色", [9, 20]],
  ["棱块方向", [5, 10]],
  ["角块方向", [8, 9, 20]],
  ["奇偶性", [10, 19]],
] as const)("detects %s", (msg, ids) => {
  const s = [...home];
  ids.forEach((x, i) => (s[x] = home[ids[(i + 1) % ids.length]]));
  expect(validate(s).error).toContain(msg);
});
it("solves random states without access to move history, including changed center schemes", () => {
  for (let i = 0; i < 12; i++) {
    const a = scramble(),
      start = i % 2 ? home : solved([...colors].reverse());
    expect(a).toHaveLength(22);
    const s = apply(start, a);
    expect(isSolved(s)).toBe(false);
    expect(validate(s).error).toBe("");
    expect(apply(s, solve(s))).toEqual(start);
  }
}, 30000);
