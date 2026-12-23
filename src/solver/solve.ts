import Engine from "../../vendor/engine";
import { parseAlgorithm, apply, isSolved, type CubeState } from "../core/cube";
import { validate } from "../core/validation";
let ready = false;
export function solve(state: CubeState) {
  const { facelets, error } = validate(state);
  if (error) throw Error(error);
  if (isSolved(state)) return [];
  if (!ready) {
    Engine.initSolver();
    ready = true;
  }
  const moves = parseAlgorithm(Engine.fromString(facelets).solve(24));
  if (!isSolved(apply(state, moves))) throw Error("还原路径校验失败");
  return moves;
}
