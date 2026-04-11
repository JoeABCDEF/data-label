# 3D 魔方

一个基于 React + TypeScript + Three.js 构建的交互式 3D 魔方应用。

## 功能特性

- **3D 渲染**: 使用 Three.js 渲染标准 3×3×3 魔方，26 个独立小方块
- **六面颜色**: 上白、下黄、前红、后橙、左绿、右蓝
- **视角控制**: 使用 OrbitControls 实现鼠标拖拽旋转整个魔方视角
- **层旋转**: 点击魔方任意面旋转对应层（90 度）
- **打乱功能**: 随机执行 20 次合法层旋转
- **还原功能**: 一键恢复到初始状态
- **暂停功能**: 暂停/继续点击层旋转响应

## 技术栈

- React 19
- TypeScript
- Vite
- Three.js
- Tailwind CSS

## 安装

```bash
npm install
```

## 启动开发服务器

```bash
npm run dev
```

然后在浏览器中打开显示的地址（通常是 http://localhost:5173）。

## 构建生产版本

```bash
npm run build
```

构建产物将输出到 `dist` 目录。

## 使用说明

1. **旋转视角**: 鼠标拖拽画布空白区域
2. **旋转层**: 点击魔方上的任意方块，会旋转该方块所在的层
3. **打乱**: 点击底部「打乱」按钮，会随机执行 20 次层旋转
4. **还原**: 点击底部「还原」按钮，魔方会恢复到初始状态
5. **暂停/继续**: 点击「暂停旋转」按钮会禁用点击层旋转功能，再次点击恢复

## 项目结构

```
src/
├── components/
│   ├── CubeCanvas.tsx    # Canvas 组件，负责初始化渲染器和处理点击
│   └── Controls.tsx      # 底部控制按钮
├── utils/
│   ├── cubeState.ts      # 魔方颜色状态管理和旋转逻辑
│   └── cubeRenderer.ts   # Three.js 渲染器类
├── App.tsx                # 主应用组件
├── main.tsx               # 应用入口
└── index.css              # Tailwind CSS 指令
```

## 关键 API

### cubeState.ts

- `createInitialState()`: 创建初始魔方状态
- `rotateFaceColors(state, axis, layer, direction)`: 旋转某一层的颜色数据

### cubeRenderer.ts

- `CubeRenderer` 类:
  - `init(state)`: 初始化场景和魔方
  - `rotateFace(axis, layer, direction)`: 执行层旋转动画
  - `resetCube(state)`: 重置魔方到初始状态
  - `getClickedLayer(clientX, clientY)`: 获取点击位置对应的层信息
  - `dispose()`: 清理资源
