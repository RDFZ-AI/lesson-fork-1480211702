# ArgCore
A high‑school argumentative‑essay research project, providing material collection and practical writing guidance, not merely a simple material library. 123456

## 子项目

- [`argument-workshop/`](./argument-workshop/) — 构思台：把零散想法整理成一条可检查、可导出的议论文论证链。

## 构建与部署

使用 Node.js 22.13+ 和项目指定的 pnpm 版本，在仓库根目录执行：

```bash
pnpm install --frozen-lockfile
pnpm run build
```

将 `workshop-dist/` 的全部内容部署到静态服务器；其中 `index.html` 是入口。资源使用相对路径，支持部署在子目录，管理员页面通过 `#/admin` 访问。
