import { useState, useEffect, useCallback } from "react";
import { Shuffle, RotateCcw, Undo2, Redo2, ArrowRight } from "lucide-react";
import {
  faces,
  format,
  applyMove,
  invert,
  solved,
  scramble,
  notation,
  describe,
  type Move,
  type CubeState,
} from "../core/cube";
import { Stage } from "../components/Stage";
import { Speed } from "../components/Player";
import type { Turn } from "../components/Scene";
export function Studio({ send }: { send: (s: CubeState) => void }) {
  const [moves, save] = useState<Move[]>([]),
    [index, setIndex] = useState(0),
    [speed, setSpeed] = useState(1);
  const [cube, setCube] = useState(solved()),
    [batch, queue] = useState<Move[]>([]);
  const [turn, setTurn] = useState<Turn & { op: "add" | "undo" | "redo" }>();
  const busy = !!turn || !!batch.length;
  const rotate = useCallback(
    (move: Move, op: "add" | "undo" | "redo" = "add") => {
      if (!busy) setTurn({ move, op, ms: 320 / speed });
    },
    [busy, speed],
  );
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.repeat ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        (e.target as HTMLElement).closest(
          "input,textarea,select,[contenteditable]",
        )
      )
        return;
      const face = faces.find((f) => f === e.key.toUpperCase());
      if (face) rotate({ face, amount: e.shiftKey ? -1 : 1 });
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [rotate]);
  function finish() {
    if (!turn) return;
    setCube(applyMove(cube, turn.move));
    if (turn.op === "add") save([...moves.slice(0, index), turn.move]);
    setIndex(index + (turn.op === "undo" ? -1 : 1));
    if (batch.length) {
      setTurn({ move: batch[0], op: "add", ms: 170 / speed });
      queue(batch.slice(1));
    } else setTurn(undefined);
  }
  return (
    <div className="split">
      <Stage state={cube} turn={turn} onDone={finish} />
      <section className="panel">
        <div className="row">
          <h2>自由转动</h2>
          <Speed value={speed} set={setSpeed} />
        </div>
        <div className="moves">
          {([1, -1, 2] as const).map((amount) =>
            faces.map((face) => {
              const move = { face, amount };
              return (
                <button
                  disabled={busy}
                  key={format(move)}
                  onClick={() => rotate(move)}
                  title={describe(move)}
                >
                  {format(move)}
                </button>
              );
            }),
          )}
        </div>
        <small>
          键盘按 U R F D L B 转动，按住 Shift 反向。双转用带 2 的按钮。
        </small>
        <div className="actions">
          <button
            disabled={busy}
            onClick={() => {
              const [move, ...rest] = scramble();
              queue(rest);
              setTurn({ move, op: "add", ms: 170 / speed });
            }}
          >
            <Shuffle />
            随机打乱
          </button>
          <button
            disabled={busy || !index}
            onClick={() => rotate(invert(moves[index - 1]), "undo")}
          >
            <Undo2 />
            撤销
          </button>
          <button
            disabled={busy || index === moves.length}
            onClick={() => rotate(moves[index], "redo")}
          >
            <Redo2 />
            重做
          </button>
          <button
            disabled={busy || !moves.length}
            onClick={() => {
              if (confirm("恢复六面同色并清除操作历史？")) {
                save([]);
                setIndex(0);
                setCube(solved());
              }
            }}
          >
            <RotateCcw />
            重置
          </button>
        </div>
        <p className="record">
          {notation(moves.slice(0, index)) || "尚未转动"}{" "}
          <strong>{turn && format(turn.move)}</strong>
        </p>
        <button
          className="primary wide"
          disabled={busy}
          onClick={() => send(cube)}
        >
          带入智能还原
          <ArrowRight />
        </button>
      </section>
    </div>
  );
}
