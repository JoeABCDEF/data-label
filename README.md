# 3D 物理弹球模拟器

一个基于 Three.js 的 3D 物理弹球模拟器，使用 Vue 3 + TypeScript + Vite 构建。

## 安装依赖

```bash
npm install
```

## 启动开发服务器

```bash
npm run dev
```

然后在浏览器中访问 http://localhost:3000

## 构建生产版本

```bash
npm run build
```

## 功能说明

- 点击容器内任意位置，在点击位置上方生成一个新球
- 球会受到重力影响下落
- 球与地板、墙壁、其他球会发生碰撞
- 最多同时存在 30 个球
- 控制栏可以查看球的数量、重置、暂停/继续
