# 3D 迷宫探索游戏

基于 React + TypeScript + Vite + Three.js 的第一人称 3D 迷宫探索游戏。

## 启动方式

```bash
npm install
npm run dev
```

然后在浏览器中打开显示的地址（默认 http://localhost:5173）。

## 操作说明

- W 前进、S 后退、A 左平移、D 右平移
- 鼠标移动控制视角朝向
- 点击渲染区锁定鼠标指针（Pointer Lock API）
- 按 ESC 解锁鼠标
- 左侧小地图下方可选择迷宫尺寸（小/中/大）
- 自动寻路开关：开启后沿 BFS 最短路径自动走向出口

## 技术栈

- React + TypeScript + Vite
- Tailwind CSS（全部样式，无 style 属性/CSS 文件）
- Three.js 原生 API（无 @react-three/fiber）
- 迷宫生成：递归回溯法
- 寻路：BFS 最短路径
