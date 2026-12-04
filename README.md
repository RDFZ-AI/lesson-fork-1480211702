# ArgCore
A high‑school argumentative‑essay research project, providing material collection and practical writing guidance, not merely a simple material library. 123456

## 子项目

- [`argument-workshop/`](./argument-workshop/) — 构思台：把零散想法整理成一条可检查、可导出的议论文论证链。

## 构建与部署

需要 Node.js 20.19+ 或 22.12+，以及 pnpm 11.13.1。在仓库根目录运行：

```bash
pnpm install --frozen-lockfile
pnpm run build
```

产物位于根目录 `dist/`，将整个目录发布到静态服务器即可；资源使用相对路径，支持部署在子目录。构思与检查在浏览器本地完成。
