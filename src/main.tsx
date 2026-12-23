import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Box,
  Scan,
  GraduationCap,
  Sun,
  Moon,
  Menu,
  X,
} from "lucide-react";
import { solved, apply, parseAlgorithm, type CubeState } from "./core/cube";
import { Stage } from "./components/Stage";
import { blank, Solver } from "./pages/Solver";
import { Studio } from "./pages/Studio";
import { Education } from "./pages/Education";
import "./style.css";
const routes = {
  home: "首页",
  cube: "3D 魔方",
  solve: "智能还原",
  learn: "公式教学",
  train: "公式训练",
  notation: "魔方符号",
  about: "关于",
};
type Page = keyof typeof routes;
function current(): Page {
  const p = location.hash.slice(1);
  return Object.hasOwn(routes, p) ? (p as Page) : "home";
}
const sample = apply(
  solved(["白", "橙", "蓝", "黄", "红", "绿"]),
  parseAlgorithm("R U F' L2 D B R' U2 F2"),
);
function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap heroInner">
          <div className="heroCopy">
            <div className="eyebrow">
              <span />3 × 3 × 3 <em /> 三阶魔方
            </div>
            <h1>
              看见每一步。
              <br />
              理解每一转<span>。</span>
            </h1>
            <p>输入魔方的六面颜色，跟随 3D 动画逐步还原。</p>
            <div className="ctas">
              <a className="primary" href="#solve">
                开始还原
                <ArrowRight />
              </a>
              <a className="secondary" href="#learn">
                <BookOpen />
                学习公式
              </a>
            </div>
          </div>
          <Stage hero state={sample} />
        </div>
      </section>
      <div className="wrap cards">
        {(
          [
            [Box, "cube", "3D 魔方", "自由转动、打乱，探索六面的变化。"],
            [Scan, "solve", "智能还原", "录入真实配色，逐步查看还原路径。"],
            [
              GraduationCap,
              "train",
              "公式训练",
              "观察局面，挑战自己的公式记忆。",
            ],
          ] as const
        ).map(([Icon, key, title, copy]) => (
          <a className="card" key={key} href={"#" + key}>
            <div className="row">
              <Icon size={30} strokeWidth={1.65} />
              <ArrowUpRight size={19} />
            </div>
            <h2>{title}</h2>
            <p>{copy}</p>
          </a>
        ))}
      </div>
    </>
  );
}
function About() {
  return (
    <article className="panel prose">
      <h2>Cube Atlas</h2>
      <p>
        一个可以跟着练习的三阶魔方课堂。第一次还原时，先读一遍
        <a href="#notation">魔方符号</a>，再到<a href="#solve">智能还原</a>
        录入实物颜色。
      </p>
      <h2>还原路径怎么计算？</h2>
      <p>
        网站按六个中心识别面向，检查角块、棱块和整体排列，再用 Cube.js 的
        Kociemba
        两阶段算法寻找解法。路径经过回放验证，不保证步数最短。所有计算在当前浏览器内完成。
      </p>
      <p>
        颜色与训练选择保存在本次页面会话中，刷新会清除。仅主题偏好会尝试保留在此设备上。
      </p>
      <a href="./cubejs-LICENSE.txt">Cube.js 许可声明 ↗</a>
    </article>
  );
}
function App() {
  const [page, go] = useState(current),
    [menu, open] = useState(false);
  const [draft, save] = useState<CubeState>(() => blank(solved()));
  const [dark, toggle] = useState(() => {
    try {
      const value = localStorage.getItem("atlas-theme-v1");
      if (value) return value === "dark";
    } catch {
      /* optional storage */
    }
    return matchMedia("(prefers-color-scheme:dark)").matches;
  });
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);
  useEffect(() => {
    function change() {
      go(current());
      open(false);
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  return (
    <>
      <header>
        <div className="wrap bar">
          <a href="#home" className="brand" onClick={() => open(false)}>
            <img src="./mark.svg" alt="" />
            Cube Atlas
          </a>
          <nav className={menu ? "open" : ""}>
            {(Object.keys(routes) as Page[])
              .filter((p) => p !== "about")
              .map((p) => (
                <a
                  key={p}
                  aria-current={page === p ? "page" : undefined}
                  onClick={() => open(false)}
                  href={"#" + p}
                >
                  {routes[p]}
                </a>
              ))}
          </nav>
          <div className="tools">
            <button
              aria-label={dark ? "浅色模式" : "深色模式"}
              onClick={() => {
                toggle(!dark);
                try {
                  localStorage.setItem(
                    "atlas-theme-v1",
                    dark ? "light" : "dark",
                  );
                } catch {
                  /* optional storage */
                }
              }}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <button
              className="mobile"
              aria-label="导航菜单"
              aria-expanded={menu}
              onClick={() => open(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main key={page} className={page === "home" ? "" : "wrap inner"}>
        {page !== "home" && <h1>{routes[page]}</h1>}
        {page === "home" ? (
          <Home />
        ) : page === "cube" ? (
          <Studio
            send={(s) => {
              save(s);
              location.hash = "solve";
            }}
          />
        ) : page === "solve" ? (
          <Solver state={draft} change={save} />
        ) : page === "about" ? (
          <About />
        ) : (
          <Education page={page} />
        )}
      </main>
      <footer className="wrap row">
        <span>© Cube Atlas</span>
        <a href="#about">关于 Cube Atlas</a>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
