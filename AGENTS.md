<!-- RDFZ lesson integration -->
# 本仓库的实际接入方式

保留 shared 模式，使用现有 Vite 静态构建。真实教学入口为 index.html，经 argument-workshop/assets/main.jsx 启动 React，再调用 app.js 的 startWorkshop。现有 package.json 的 build 调用 vite build，产物为 dist。没有提交可免构建浏览的成品，因为入口依赖 JSX。构建基址优先读取 NEXT_PUBLIC_BASE_PATH，兼容原 VITE_BASE_PATH，并规范末尾斜杠。

平台发布 dist，schoolData=true、bridge=false、useRuntime=false。无需业务服务和服务端启动入口。配置不额外写入仓库配方文件。

## 教学、导航与本机存储

继续允许匿名聊天、拖拽、修改卡片、检查结构、复制和下载提纲。workshop.js 的助手是本地规则引擎，没有供应商 API、密钥或真实模型请求。管理员总览为公开只读说明，不是具有教师数据权限的后台，不新增权限或教师界面。

首页、构思台与管理员总览使用 #/、#/workshop、#/admin。导航仅更改 hash，返回首页不替换 pathname，所以从无尾斜杠入口、实际 index.html 文件入口和宿主教师前缀进入时均保留原挂载路径。没有其他教学 HTML 子页。CSS、课程数据和规则模块均经 main.jsx 纳入 Vite 产物，不发布说明与截图目录。

保留 commentator-workshop-v2 和旧 commentator-academy-v1 的读取逻辑。这些记录属于原有浏览器本机草稿，不是按平台学生隔离的业务记录，也没有同步给平台、班级或教师。身份快照不删除或迁移这些匿名本机记录，不自动认领为某名学生的数据。

## 预留的主动登录入口

argument-workshop/assets/platform-identity.js 已由真实入口 main.jsx 导入并随构建发布，同时导出函数并提供 window.RDFZIdentity。当前教学流程没有需要身份的业务，因此不新增登录按钮，也不调用 requestLogin。

未来在用户主动点击登录、切换身份或提交受保护业务时，可调用一次：

```js
window.RDFZIdentity.requestLogin();
```

该函数只在当前 frameElement 派发 rdfz:lesson-identity，不负责等待登录，不自动重试，不在加载、草稿保存、取消登录或收到快照时打开登录框。身份未确认的受保护操作应停止本次操作；用户完成身份确认后可再次主动执行。

读取当前确认状态：

```js
const { confirmed, student } = window.RDFZIdentity.getIdentity();
```

需要重新确认时：

```js
const student = await window.RDFZIdentity.refreshIdentity();
```

模块先注册 message 监听，再异步 GET 当前课件挂载根下的 _identity。地址计算支持无尾斜杠入口及 index.html，并保留教师挂载前缀。它核验消息来源和同源 origin，按快照字段值去重；首次快照或身份字段变化会取消旧请求、清空模块身份并重新读取。代次检查丢弃旧身份迟到响应。读取失败只使身份保持未确认，不阻塞原页面启动与匿名交互；重复快照不刷新 iframe。

未来新增按身份提交、附件或教师查看功能时，必须增加服务端桥接，在每个请求中使用宿主 context.student、context.teacher 校验身份、所有者与权限，并在身份确认后使用 context.dataScope.dataRoot。浏览器确认状态及消息快照不能代替服务端授权，匿名请求不得读写受保护数据。新增身份业务还须取消旧用户请求并清理其业务视图；当前没有这样的远程数据视图。

## 预留的服务端模型函数

integration/platform-model.mjs 导出 completeWithPlatform(runtimeServices, messages, options)，当前没有调用点，也未被浏览器入口引用，不进入静态产物。

未来启用真实模型时，应改为具有服务端桥接的实际服务配方，使用官方 rdfz-runtime/server.cjs 的 startLessonApplication，并由构建脚本把 SDK 和业务入口打包。身份授权通过后，在有效业务请求内传入该请求自己的 runtimeServices，例如：

```js
const content = await completeWithPlatform(
  runtimeServices,
  [{ role: 'user', content: '请帮助检查这条论证链。' }],
  { maxTokens: 1024, timeoutMs: 30000, signal: request.signal }
);
```

函数按契约调用 chatCompletion 并返回结果的 content，不指定供应商、模型名或 temperature。图片内容使用 {type:'image',image:{data,mimeType}}。不得保存 runtimeServices 给请求结束后的任务使用；当前静态流程不新增模型请求、后台或界面。

## 检查范围

已静态检查入口、模块引用、现有构建脚本、Vite 配置、哈希导航、本机存储及本地规则调用。没有执行仓库脚本、安装依赖、运行构建或浏览器测试；上述交互处理基于源码分析，需由候选环境完成实际构建和交互验收。
