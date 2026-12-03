# ArgCore · 构思台

构思台帮助学生将“善行银行”作文题的零散想法整理成论证链，支持聊天、本地归类、卡片拖拽、结构检查和 Markdown 提纲导出。教学内容和使用说明见 [构思台说明](argument-workshop/README.md)。

## 构建和启动

需要 Node.js 20.19+ 或 22.12+ 和 pnpm。在仓库根目录执行：

```sh
pnpm install --frozen-lockfile
pnpm run build
```

将生成的 `dist/` 整个目录部署到静态服务器的站点根路径，通过服务器访问其 `index.html`。例如本地预览：

```sh
python3 -m http.server 8000 --directory dist
# 打开 http://localhost:8000/
```

部署到子路径时，构建时设置以 `/` 开头和结尾的基址，然后将 `dist/` 的内容放在该路径下：

```sh
VITE_BASE_PATH=/argcore/ pnpm run build
# 将 dist/ 的内容部署至 /argcore/，访问 /argcore/
```

页面内导航使用哈希路由，静态服务器无需配置路由重写。当前使用浏览器内的规则引擎，没有 API 请求；将来接入 API 时应以 `import.meta.env.BASE_URL` 构造部署路径。草稿保存在浏览器本地，同源的旧版草稿会自动读取；更换域名或清除站点数据不会自动迁移草稿。
