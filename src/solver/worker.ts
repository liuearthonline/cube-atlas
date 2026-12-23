import { solve } from "./solve";
import type { CubeState } from "../core/cube";
self.onmessage = ({ data }: MessageEvent<CubeState>) => {
  try {
    self.postMessage(solve(data));
  } catch {
    self.postMessage(null);
  }
};
