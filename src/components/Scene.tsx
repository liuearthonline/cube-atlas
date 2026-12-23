import { useLayoutEffect, useRef, useState } from "react";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RotateCcw, Move3D } from "lucide-react";
import {
  geometry,
  paint,
  rotation,
  type CubeState,
  type Move,
} from "../core/cube";
export type Turn = { move: Move; ms: number };
type Props = {
  state: CubeState;
  turn?: Turn;
  onDone?: () => void;
  hero?: boolean;
  highlight?: Move;
};
function createScene(canvas: HTMLCanvasElement, hero: boolean) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, innerWidth < 650 ? 1.6 : 2),
  );
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(30, 1, 0.1, 60);
  camera.position.set(5.7, 5.1, 8.3).setLength(hero ? 10.3 : 11.8);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.minDistance = 8;
  controls.maxDistance = 17;
  controls.enableZoom = !hero;
  controls.saveState();
  const model = new T.Group();
  scene.add(model);
  const black = new T.MeshStandardMaterial({
    color: 0x101218,
    roughness: 0.36,
    metalness: 0.09,
  });
  const accent = new T.MeshStandardMaterial({
    color: 0x357eff,
    emissive: 0x185dbb,
  });
  const body = new RoundedBoxGeometry(0.995, 0.995, 0.995, 4, 0.085);
  // Thick rounded caps catch the key light along the edge of each sticker.
  const shape = new T.Shape();
  const a = 0.426,
    b = 0.314;
  shape.moveTo(-b, -a);
  shape.lineTo(b, -a);
  shape.quadraticCurveTo(a, -a, a, -b);
  shape.lineTo(a, b);
  shape.quadraticCurveTo(a, a, b, a);
  shape.lineTo(-b, a);
  shape.quadraticCurveTo(-a, a, -a, b);
  shape.lineTo(-a, -b);
  shape.quadraticCurveTo(-a, -a, -b, -a);
  const cap = new T.ExtrudeGeometry(shape, {
    depth: 0.009,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 4,
    curveSegments: 6,
  });
  const blocks: Array<{ pivot: T.Group; base: T.Mesh; p: number[] }> = [];
  const stickers = geometry.map(
    () => new T.MeshStandardMaterial({ roughness: 0.31 }),
  );
  for (let x = -1; x <= 1; x++)
    for (let y = -1; y <= 1; y++)
      for (let z = -1; z <= 1; z++) {
        const pivot = new T.Group(),
          base = new T.Mesh(body, black);
        base.position.set(x, y, z);
        pivot.add(base);
        model.add(pivot);
        blocks.push({ pivot, base, p: [x, y, z] });
        geometry
          .filter((g) => g.p.join() === base.position.toArray().join())
          .forEach(({ n, i }) => {
            const m = new T.Mesh(cap, stickers[i]),
              normal = new T.Vector3(...n);
            m.position.copy(normal).multiplyScalar(0.497);
            m.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), normal);
            base.add(m);
          });
      }
  scene.add(new T.HemisphereLight(0xffffff, 0xc2d1ed, 1.86));
  function light(pos: number[], strength: number) {
    const key = new T.DirectionalLight(0xffffff, strength);
    key.position.fromArray(pos);
    scene.add(key);
  }
  light([-4, 7, 4], 1.87);
  light([5, 3, -4], 1.22);
  light([2, -3, 5], 0.36);
  let frame = 0,
    visible = true,
    touched = false;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let current: Turn | undefined,
    start = 0,
    done: (() => void) | undefined;
  function tick(now: number) {
    frame = 0;
    let run = false;
    if (hero) {
      model.rotation.z = -0.14;
      model.rotation.y =
        touched || reduced ? 0 : Math.sin(now * 0.00034) * 0.105;
      model.position.y = touched || reduced ? 0 : Math.sin(now * 0.001) * 0.048;
      run = visible && !touched && !reduced;
    }
    if (current) {
      const { axis, layer, angle } = rotation(current.move);
      const t = Math.min(1, Math.max(0, (now - start) / current.ms));
      const q = Math.max(0, (t - 0.15) / 0.85);
      for (const block of blocks)
        if (block.p[axis] === layer)
          block.pivot.rotation[(["x", "y", "z"] as const)[axis]] =
            angle * q * q * (3 - 2 * q);
      if (t === 1) {
        current = undefined;
        done?.();
      } else run = true;
    }
    renderer.render(scene, camera);
    if (run) request();
  }
  function request() {
    if (!frame) frame = requestAnimationFrame(tick);
  }
  controls.addEventListener("change", request);
  controls.addEventListener("start", () => {
    touched = true;
  });
  const observer = new ResizeObserver(() => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.zoom = Math.min(1, w / h);
    camera.updateProjectionMatrix();
    request();
  });
  observer.observe(canvas);
  const visibility = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) request();
  });
  visibility.observe(canvas);
  return {
    reset() {
      controls.reset();
      touched = false;
      request();
    },
    update(
      s: CubeState,
      turn: Turn | undefined,
      highlight: Move | undefined,
      finish: () => void,
    ) {
      stickers.forEach((mat, i) => mat.color.set(paint(s[i])));
      const focus = turn?.move ?? highlight,
        rot = focus && rotation(focus);
      for (const { pivot, base, p } of blocks) {
        pivot.rotation.set(0, hero && p[1] === 1 ? -0.31 : 0, 0);
        base.material = rot && p[rot.axis] === rot.layer ? accent : black;
      }
      if (current !== turn) start = performance.now();
      current = turn;
      done = finish;
      request();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
      controls.dispose();
      body.dispose();
      cap.dispose();
      black.dispose();
      accent.dispose();
      stickers.forEach((m) => m.dispose());
      renderer.dispose();
    },
  };
}
export default function Scene({
  state,
  hero = false,
  turn,
  onDone,
  highlight,
}: Props) {
  const el = useRef<HTMLCanvasElement>(null),
    instance = useRef<ReturnType<typeof createScene> | null>(null);
  const finish = useRef(onDone);
  const [fallback, setFallback] = useState(false);
  useLayoutEffect(() => {
    finish.current = onDone;
  });
  useLayoutEffect(() => {
    try {
      instance.current = createScene(el.current!, hero);
    } catch {
      setFallback(true);
    }
    return () => {
      instance.current?.dispose();
      instance.current = null;
    };
  }, [hero]);
  useLayoutEffect(() => {
    if (fallback && turn) {
      const t = setTimeout(() => finish.current?.(), turn.ms);
      return () => clearTimeout(t);
    }
    instance.current?.update(state, turn, highlight, () => finish.current?.());
  }, [state, turn, highlight, fallback]);
  return (
    <div className="scene">
      {fallback ? (
        <>
          <div className="flat">
            {state.map((c, i) => (
              <i key={i} style={{ background: paint(c) }} />
            ))}
          </div>
          <small>当前设备无法显示 3D，按 U、R、F、D、L、B 展示六面</small>
        </>
      ) : (
        <>
          <canvas ref={el} aria-label="交互式三阶魔方，拖动旋转视角" />
          <div className="hint">
            <Move3D size={17} />
            拖动旋转{!hero ? " · 滚轮或双指缩放" : "魔方"}
            <button
              aria-label="视角复位"
              title="视角复位"
              onClick={() => instance.current?.reset()}
            >
              <RotateCcw size={15} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
