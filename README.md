# Cube Atlas

[打开三阶魔方课堂](https://liuearthonline.github.io/cube-atlas/)

在浏览器里录入三阶魔方，检查可解性，跟随 3D 动画还原。无需账号、数据库、远程求解 API 或外部字体。采用 React 19、TypeScript strict、Vite、Three.js、Web Worker、Vitest 和 ESLint。

## 使用

- **3D 魔方**　拖动观察，用滚轮或双指缩放。按钮支持六面的顺转、逆转和半转，键盘按 U R F D L B，配合 Shift 反向。支持 22 步打乱、撤销、重做、重置和带入求解。
- **智能还原**　先选颜色，再点展开图。六个中心可编辑，默认上白前绿。侧面依次按前、右、后、左正视录入。上面第一排靠后，下面第一排靠前。可用示例快速体验。每色 9 格后检查棱角组合、朝向和置换奇偶性。
- **逐步播放**　点击符号定位到该步之前。蓝色边框提示目标层，面向该层判断方向。暂停先完成在途动作，避免停在半步。支持首尾跳转、反向单步、重播和 0.5 至 2 倍速。
- **公式教学与训练**　20 个案例含基础动作、七个层先法阶段、部分 OLL 和 PLL。按名称或转动序列搜索，加入本次页面会话的清单。先看局面再揭晓答案。示例通过逆公式构造，实物可能需要调整顶层、换面或重复。未收录完整 57 OLL 和 21 PLL。
- 支持浅色、深色和减少动态效果。仅主题写入可选本地存储，页面刷新会清除练习和录入内容。

## 开发

推荐 Node.js 24 和 npm 11。在仓库根目录执行以下命令。

```sh
npm install
npm run dev
```

按终端打印的本地地址打开。生产包需要 HTTP 静态服务，直接双击 HTML 无法正常加载模块和 Worker。

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run preview -- --base /cube-atlas/
```

## 代码结构与求解原理

| 目录 | 职责 |
| --- | --- |
| src/core | URFDLB 顺序的 54 格不可变快照、坐标置换、公式解析与反演、合法性检查 |
| src/components | 共享几何映射、Three.js 场景、教学播放器与动画锁 |
| src/solver | Worker 入口、两阶段算法适配与独立回放校验 |
| src/algorithms | 公式数据、局面构造与阶段测试 |
| src/pages | 自由转动、展开图、求解、教学、训练及符号说明 |
| src/main.tsx 和 src/style.css | Hash 导航、首页、主题和响应式界面 |
| vendor | Cube.js 计算核心与 TypeScript 接口 |

每个贴片由位置和法向确定，旋转时两者同时绕坐标轴变换。渲染层以同样的轴、层和角度播放动画，结束后切换到逻辑快照。颜色按中心归一化，角块只接受合法循环顺序，检查角扭转和模 3、棱翻转和模 2，以及两种排列的奇偶一致性。

[Cube.js 1.3.2](https://github.com/ldez/cubejs) 实现 Kociemba 两阶段搜索。第一阶段调整棱角朝向及中层棱的集合，第二阶段用受限转动归位。成熟的纯 JS 实现可以从任意合法贴片状态开始计算，无需保留打乱历史，不承诺最短解。仅从 npm 发布包提取 lib/cube.js 和 lib/solve.js，改为 ES 模块封装，避免引入旧 npm 运行依赖。首次使用在 Worker 内初始化查找表，后续复用。结果必须在独立转动引擎回放通过后才展示。页面和所需资源加载后，计算无需网络。没有为离线首次打开配置缓存。

## GitHub Pages

仓库 Settings → Pages → Build and deployment → Source 选 GitHub Actions。推送 main 或在 Actions 手动运行 Verify and deploy Cube Atlas。工作流通过 npm ci、lint、类型检查、测试和构建后发布 dist。PR 只运行构建检查。Vite 使用相对路径，Hash 路由可在项目子路径下直接刷新，例如 /cube-atlas/#solve。

## 许可

项目原创部分保留所有权利。第三方库沿用各自许可证。Cube.js 的 MIT 声明见 [public/cubejs-LICENSE.txt](public/cubejs-LICENSE.txt)，构建时随网站发布。
