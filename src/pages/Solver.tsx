import { useEffect, useState, useRef } from "react";
import {
  Undo2,
  Redo2,
  Eraser,
  RotateCcw,
  Shuffle,
  ArrowRight,
  Check,
} from "lucide-react";
import {
  faces,
  names,
  colors,
  centers,
  solved,
  apply,
  scramble,
  paint,
  isSolved,
  type CubeState,
  type Move,
  type Color,
} from "../core/cube";
import { validate } from "../core/validation";
import { Stage } from "../components/Stage";
import { Player } from "../components/Player";
const slots = [
  [2, 1],
  [3, 2],
  [2, 2],
  [2, 3],
  [1, 2],
  [4, 2],
];
export const blank = (s: CubeState) =>
  s.map((x, i) => (i % 9 === 4 ? x : null));
export function Solver({
  state,
  change,
}: {
  state: CubeState;
  change: (s: CubeState) => void;
}) {
  const [past, save] = useState<CubeState[]>([]),
    [future, redo] = useState<CubeState[]>([]);
  const [choice, choose] = useState<Color>("白"),
    [message, tell] = useState(""),
    [answer, set] = useState<Move[]>();
  const [busy, wait] = useState(false);
  const worker = useRef<Worker | null>(null);
  useEffect(
    () => () => {
      worker.current?.terminate();
    },
    [],
  );
  const { error, indices } = validate(state),
    scheme = centers(state);
  const base = () =>
    new Set(scheme).size === 6 && !scheme.includes(null)
      ? solved(scheme)
      : solved();
  function edit(next: CubeState) {
    if (!busy) {
      save([...past, state]);
      redo([]);
      change(next);
      tell("");
    }
  }
  function submit() {
    if (error || busy || isSolved(state)) return;
    wait(true);
    tell("正在本地计算还原步骤…");
    const fail = () => {
      tell("暂时无法计算，请重新检查颜色后再试。");
      wait(false);
      worker.current?.terminate();
      worker.current = null;
    };
    try {
      const w =
        worker.current ??
        new Worker(new URL("../solver/worker.ts", import.meta.url), {
          type: "module",
        });
      worker.current = w;
      w.onmessage = ({ data }: MessageEvent<Move[] | null>) => {
        if (!data) return fail();
        set(data);
        wait(false);
        tell("");
      };
      w.onerror = fail;
      w.postMessage(state);
    } catch {
      fail();
    }
  }
  if (answer)
    return (
      <>
        <div className="row under">
          <button onClick={() => set(undefined)}>← 返回录入</button>
          <b>还原方案 · 共 {answer.length} 步</b>
        </div>
        <Player start={state} moves={answer} />
      </>
    );
  return (
    <div className="split editor">
      <div>
        <Stage state={state} />
        <details open>
          <summary>怎么拿魔方？</summary>
          <p>
            让 {scheme[0]}色中心朝上，{scheme[2]}
            色中心朝向自己。保持上面不变，依次记录前 F、右 R、后 B、左
            L，每面都正对自己。
          </p>
          <p>
            回到正面。向自己翻出上面 U，第一排靠近后面 B。再回正，向外翻出下面
            D，第一排靠近前面 F。配色不同可直接改中心格。
          </p>
        </details>
      </div>
      <section className="panel">
        <div className="row">
          <h2>录入颜色</h2>
          <button
            disabled={busy}
            onClick={() => edit(apply(base(), scramble()))}
          >
            <Shuffle />
            试用示例
          </button>
        </div>
        <div className="palette">
          {colors.map((c) => {
            const n = state.filter((x) => x === c).length;
            return (
              <button
                key={c}
                aria-label={c + "色 " + n + " / 9"}
                aria-pressed={choice === c}
                className={n > 9 ? "bad" : ""}
                onClick={() => choose(c)}
              >
                <i style={{ background: paint(c) }}>
                  {choice === c && <Check size={16} />}
                </i>
                {c} {n}/9
              </button>
            );
          })}
        </div>
        <div className="net">
          {faces.map((f, j) => (
            <div
              key={f}
              style={{ gridColumn: slots[j][0], gridRow: slots[j][1] }}
            >
              {state.slice(9 * j, 9 * j + 9).map((c, k) => {
                const i = j * 9 + k;
                return (
                  <button
                    key={k}
                    aria-label={
                      names[f] + "面第" + (k + 1) + "格 " + (c || "未填写")
                    }
                    disabled={busy}
                    className={indices.includes(i) ? "invalid" : ""}
                    style={{ background: c ? paint(c) : undefined }}
                    onClick={() => {
                      if (choice !== c)
                        edit(state.map((x, ind) => (ind === i ? choice : x)));
                    }}
                  >
                    {k === 4 && f}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <div className="actions">
          <button
            disabled={busy || !past.length}
            onClick={() => {
              redo([state, ...future]);
              change(past[past.length - 1]);
              save(past.slice(0, -1));
              tell("");
            }}
          >
            <Undo2 />
            撤销
          </button>
          <button
            disabled={busy || !future.length}
            onClick={() => {
              save([...past, state]);
              change(future[0]);
              redo(future.slice(1));
              tell("");
            }}
          >
            <Redo2 />
            重做
          </button>
          <button disabled={busy} onClick={() => edit(blank(base()))}>
            <Eraser />
            清空
          </button>
          <button
            disabled={busy}
            onClick={() => {
              if (
                isSolved(state) ||
                confirm("将每一面恢复为中心颜色？可撤销。")
              )
                edit(base());
            }}
          >
            <RotateCcw />
            复原
          </button>
        </div>
        <p
          role="status"
          className={error && !error.includes("未填写") ? "bad" : ""}
        >
          {message ||
            error ||
            (isSolved(state)
              ? "六面已还原，无需转动。"
              : "颜色与块的位置校验通过。")}
        </p>
        <button
          className="primary wide"
          onClick={submit}
          disabled={busy || !!error || isSolved(state)}
        >
          开始还原
          <ArrowRight />
        </button>
      </section>
    </div>
  );
}
