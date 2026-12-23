import { lazy, Suspense, type ComponentProps } from "react";
const Scene = lazy(() => import("./Scene"));
export function Stage(props: ComponentProps<typeof Scene>) {
  return (
    <div className="stage">
      <Suspense fallback={<div className="loading">正在准备魔方…</div>}>
        <Scene {...props} />
      </Suspense>
    </div>
  );
}
