# 3D 魔方

一个使用 React + TypeScript + Three.js 构建的可交互 3D 魔方。

## 启动项目

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## 功能说明

- **整体旋转**：鼠标拖拽空白区域旋转整个魔方视角
- **层旋转**：点击某个小方块触发该方块所在层的旋转
- **打乱**：随机执行 20 次合法层旋转
- **还原**：将魔方恢复到初始状态
- **暂停/继续**：切换是否响应点击层旋转

## 技术栈

- React 18 + TypeScript
- Vite
- Three.js
- Tailwind CSS
