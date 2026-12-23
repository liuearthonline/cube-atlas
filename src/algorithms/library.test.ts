import { it, expect } from "vitest";
import { apply } from "../core/cube";
import { validate } from "../core/validation";
import { library, yellowUp } from "./library";
it.each(library)("checks the case for $name", (item) => {
  expect(validate(item.start).error).toBe("");
  expect(apply(item.start, item.moves)).toEqual(yellowUp);
  if (item.category === "PLL")
    expect(item.start.slice(0, 9)).toEqual(yellowUp.slice(0, 9));
  if (["OLL", "PLL"].includes(item.category))
    item.start.forEach((c, i) => {
      if (i >= 9 && (i % 9 >= 3 || Math.floor(i / 9) === 3))
        expect(c).toBe(yellowUp[i]);
    });
});
it("matches the advertised front edge destinations and headlights", () => {
  const start = (name: string) => library.find((l) => l.name === name)!.start;
  expect(start("Ua Perm")[19]).toBe(yellowUp[13]);
  expect(start("Ub Perm")[19]).toBe(yellowUp[40]);
  expect([9, 11, 36, 38].map((i) => start("双鱼 · H")[i])).toEqual(
    Array(4).fill("黄"),
  );
});
