# 3D 魔方

一个使用 React + TypeScript + Vite + Three.js 构建的可交互 3D 魔方。

## 安装依赖

```bash
npm install
```

## 启动开发服务器

```bash
npm run dev
```

## 构建生产版本

```bash
npm run build
```

## 使用说明

- **整体旋转**：鼠标拖拽空白区域可以旋转整个魔方视角
- **层旋转**：点击任意小方块可以触发该方块所在层的旋转
- **打乱**：点击底部的"打乱"按钮，随机执行 20 次合法层旋转
- **还原**：点击底部的"还原"按钮，将魔方恢复到初始状态
- **暂停/继续**：点击底部的"暂停旋转"或"继续旋转"按钮，切换是否响应点击层旋转

## 技术栈

- React 18
- TypeScript
- Vite
- Three.js
- Tailwind CSS
