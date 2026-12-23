import { useEffect, useMemo, useState } from "react";
import {
  SkipBack,
  SkipForward,
  Play,
  Pause,
  StepBack,
  StepForward,
  RotateCcw,
} from "lucide-react";
import {
  applyMove,
  describe,
  format,
  invert,
  type CubeState,
  type Move,
} from "../core/cube";
import type { Turn } from "./Scene";
import { Stage } from "./Stage";
export function Speed({
  value,
  set,
}: {
  value: number;
  set: (v: number) => void;
}) {
  return (
    <div className="segment" aria-label="播放速度">
      {[0.5, 1, 1.5, 2].map((v) => (
        <button key={v} aria-pressed={v === value} onClick={() => set(v)}>
          {v}×
        </button>
      ))}
    </div>
  );
}
export function Player({
  start,
  moves,
  auto = false,
  initialSpeed = 1,
}: {
  start: CubeState;
  moves: Move[];
  auto?: boolean;
  initialSpeed?: number;
}) {
  const frames = useMemo(() => {
    const list = [start];
    for (const m of moves) list.push(applyMove(list[list.length - 1], m));
    return list;
  }, [moves, start]);
  const [index, seek] = useState(0),
    [playing, play] = useState(auto),
    [speed, set] = useState(initialSpeed);
  const [turn, animate] = useState<Turn & { to: number }>();
  const end = index === moves.length,
    active = turn ? Math.min(index, turn.to) : index;
  const cue = turn?.move ?? moves[index];
  useEffect(() => {
    if (!playing || turn || end) return;
    const timer = setTimeout(
      () => animate({ move: moves[index], ms: 350 / speed, to: index + 1 }),
      520 / speed,
    );
    return () => clearTimeout(timer);
  }, [playing, index, turn, speed, moves, end]);
  function jump(to: number) {
    if (!turn) {
      play(false);
      seek(to);
    }
  }
  function step(dir: number) {
    if (!turn) {
      play(false);
      animate({
        move: dir === 1 ? moves[index] : invert(moves[index - 1]),
        ms: 350 / speed,
        to: index + dir,
      });
    }
  }
  return (
    <div className="split">
      <Stage
        state={frames[index]}
        turn={turn}
        highlight={cue}
        onDone={() => {
          if (turn) {
            seek(turn.to);
            animate(undefined);
            if (turn.to === moves.length) play(false);
          }
        }}
      />
      <section className="panel">
        <div className="row">
          <strong>
            {end && !turn ? "已完成" : turn ? "转动中" : "下一步"} ·{" "}
            {Math.min(active + 1, moves.length)} / {moves.length}
          </strong>
          <Speed value={speed} set={set} />
        </div>
        <div className="cue" aria-live="polite">
          <b>{cue ? format(cue) : "✓"}</b>
          {cue ? describe(cue) : "完成还原"}
        </div>
        <div className="transport">
          <button
            aria-label="回到开始"
            disabled={!!turn || !index}
            onClick={() => jump(0)}
          >
            <SkipBack />
          </button>
          <button
            aria-label="上一步"
            disabled={!!turn || !index}
            onClick={() => step(-1)}
          >
            <StepBack />
          </button>
          <button
            className="primary"
            aria-label={playing ? "暂停" : end ? "重新播放" : "播放"}
            onClick={() => {
              if (end && !turn) seek(0);
              play(!playing);
            }}
          >
            {playing ? (
              <Pause />
            ) : end ? (
              <RotateCcw />
            ) : (
              <Play fill="currentColor" />
            )}
          </button>
          <button
            aria-label="下一步"
            disabled={!!turn || end}
            onClick={() => step(1)}
          >
            <StepForward />
          </button>
          <button
            aria-label="跳到完成"
            disabled={!!turn || end}
            onClick={() => jump(moves.length)}
          >
            <SkipForward />
          </button>
        </div>
        <small>
          正对要转动的那一面判断顺逆时针。点击符号可跳到该步开始前。
        </small>
        <div className="steps">
          {moves.map((m, i) => (
            <button
              key={i}
              disabled={!!turn}
              className={active === i ? "active" : i < index ? "past" : ""}
              onClick={() => jump(i)}
            >
              <small>{String(i + 1).padStart(2, "0")}</small>
              {format(m)}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
