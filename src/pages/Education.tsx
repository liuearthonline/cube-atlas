import { useState } from "react";
import { Play, Search } from "lucide-react";
import { categories, library, type Lesson } from "../algorithms/library";
import {
  applyMove,
  describe,
  faces,
  format,
  names,
  paint,
  solved,
  type Move,
  type CubeState,
} from "../core/cube";
import { Stage } from "../components/Stage";
import { Player } from "../components/Player";
import type { Turn } from "../components/Scene";
const deck = new Set<Lesson>();
function Mini({ s }: { s: CubeState }) {
  return (
    <div className="mini" aria-label="顶面和四侧顶排，前面在下">
      {[
        -1, 47, 46, 45, -1, 36, 0, 1, 2, 11, 37, 3, 4, 5, 10, 38, 6, 7, 8, 9,
        -1, 18, 19, 20, -1,
      ].map((i, k) => (
        <i
          key={k}
          style={{ background: i < 0 ? "transparent" : paint(s[i]) }}
        />
      ))}
    </div>
  );
}
function Demo({
  item,
  speed,
  back,
}: {
  item: Lesson;
  speed: number;
  back: () => void;
}) {
  return (
    <>
      <div className="row under">
        <button onClick={back}>← 返回</button>
        <h2>{item.name}</h2>
      </div>
      <Player start={item.start} moves={item.moves} initialSpeed={speed} auto />
      <article className="panel lesson">
        <h2>识别与操作</h2>
        <p>
          {item.recognition} {item.tip}
        </p>
        <p>
          <strong>目标 </strong>
          {item.result}
        </p>
        <small>
          演示按逆公式构造单次练习局面。实物练习时，请按阶段目标判断是否需要换面或重复。
        </small>
      </article>
    </>
  );
}
function Learn() {
  const [q, search] = useState(""),
    [cat, select] = useState("全部"),
    [demo, show] = useState<Lesson>(),
    [speed, set] = useState(1);
  const [count, update] = useState(deck.size);
  const norm = (s: string) =>
    s.toLowerCase().replace(/[’′]/g, "'").replace(/\s+/g, "");
  const results = library.filter(
    (l) =>
      (cat === "全部" || cat === l.category) &&
      norm([l.category, l.name, l.algorithm].join("|")).includes(norm(q)),
  );
  if (demo)
    return <Demo item={demo} speed={speed} back={() => show(undefined)} />;
  function open(l: Lesson, v: number) {
    show(l);
    set(v);
    window.scrollTo(0, 0);
  }
  return (
    <>
      <div className="row filters">
        <div className="segment">
          {["全部", ...categories].map((c) => (
            <button key={c} aria-pressed={cat === c} onClick={() => select(c)}>
              {c}
            </button>
          ))}
        </div>
        <label>
          <Search size={18} />
          <input
            type="search"
            placeholder="搜索名称或公式"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </label>
      </div>
      <div className="row under">
        <small>黄心朝上，绿心朝前。小图为顶面及四侧顶排，下方是前面。</small>
        <a href="#train">训练清单 ({count}) →</a>
      </div>
      {!results.length && <p>没有匹配的公式，请切换分类或修改关键词。</p>}
      <div className="library">
        {results.map((l) => (
          <article className="panel tile" key={l.name}>
            <div className="row">
              <div>
                <small>
                  {l.category} · {l.moves.length} 步
                </small>
                <h2>{l.name}</h2>
              </div>
              <Mini s={l.start} />
            </div>
            <p>{l.recognition}</p>
            <div className="code">{l.algorithm}</div>
            <div className="actions">
              <button className="primary" onClick={() => open(l, 1)}>
                <Play />
                3D 演示
              </button>
              <button onClick={() => open(l, 0.5)}>慢速播放</button>
              <button
                aria-pressed={deck.has(l)}
                onClick={() => {
                  if (deck.has(l)) deck.delete(l);
                  else deck.add(l);
                  update(deck.size);
                }}
              >
                {deck.has(l) ? "移出训练" : "加入训练"}
              </button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
function pick(cat: string, last?: Lesson) {
  const pool =
    cat === "清单" ? [...deck] : library.filter((l) => l.category === cat);
  const choices = pool.length > 1 ? pool.filter((l) => l !== last) : pool;
  return choices[Math.floor(Math.random() * choices.length)];
}
function Trainer() {
  const [cat, select] = useState(deck.size ? "清单" : "PLL"),
    [card, deal] = useState(() => pick(cat)),
    [visible, show] = useState(false),
    [demo, play] = useState(false);
  function next(c: string) {
    select(c);
    deal(pick(c, card));
    show(false);
  }
  if (demo) return <Demo item={card} speed={1} back={() => play(false)} />;
  return (
    <div className="split">
      <Stage state={card.start} />
      <section className="panel">
        <div className="row">
          <h2>识别局面</h2>
          <select
            aria-label="训练范围"
            value={cat}
            onChange={(e) => next(e.target.value)}
          >
            {[...categories, ...(deck.size ? ["清单"] : [])].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <p>黄心朝上，绿心朝前。观察顶层和四个侧面，试着说出对应的公式。</p>
        {visible && (
          <>
            <h2>{card.name}</h2>
            <div className="code">{card.algorithm}</div>
            <p>{card.tip}</p>
          </>
        )}
        <div className="actions">
          <button
            className="primary"
            onClick={() => (visible ? play(true) : show(true))}
          >
            {visible ? "播放公式" : "显示答案"}
          </button>
          <button onClick={() => next(cat)}>下一题</button>
        </div>
        <small>
          在<a href="#learn">公式教学</a>
          中加入想反复练习的公式，便可选择自己的训练清单。
        </small>
      </section>
    </div>
  );
}
const english = ["Up", "Right", "Front", "Down", "Left", "Back"];
const home = solved();
function Notation() {
  const [move, select] = useState<Move>({ face: "R", amount: 1 }),
    [turn, animate] = useState<Turn>();
  const [after, set] = useState(home);
  return (
    <div className="split">
      <Stage
        state={after}
        highlight={move}
        turn={turn}
        onDone={() => {
          set(applyMove(home, move));
          animate(undefined);
        }}
      />
      <section className="panel">
        <h2>
          {format(move)} · {describe(move)}
        </h2>
        <p>
          正对要旋转的那一面判断顺时针。比如 B 要从背后看。加 ′ 反向转 90°，加 2
          转半圈。每次演示从复原状态开始。
        </p>
        {faces.map((face, i) => (
          <div className="row symbols" key={face}>
            <strong>
              {names[face]}面 · {english[i]}
            </strong>
            <div className="actions">
              {([1, -1, 2] as const).map((amount) => {
                const m = { face, amount };
                return (
                  <button
                    disabled={!!turn}
                    key={amount}
                    aria-pressed={format(move) === format(m)}
                    onClick={() => {
                      set(home);
                      select(m);
                      animate({ move: m, ms: 720 });
                    }}
                  >
                    {format(m)}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
export function Education({ page }: { page: string }) {
  return page === "learn" ? (
    <Learn />
  ) : page === "train" ? (
    <Trainer />
  ) : (
    <Notation />
  );
}
