<!-- RDFZ lesson integration -->
# 课件接入说明

本仓库使用 standalone 静态托管。教学入口为 argument-workshop/index.html，附属资源仅为同目录 assets 下的 data.js、workshop.js、app.js 和 style.css。保留现有相对引用，不需要安装依赖、构建或 Node 服务，不接入 runtime SDK。

页面通过哈希切换构思台和 #/admin 只读总览。管理员模式没有账号或权限校验，不是平台教师后台。standalone 保留该行为，不新增登录或教师界面。

聊天、卡片和检查结果通过浏览器 localStorage 保存，当前键为 commentator-workshop-v2，并兼容读取 commentator-academy-v1；没有服务端文件、附件或班级数据。数据不按平台身份隔离，同一浏览器可能继续显示上次构思。

assets/workshop.js 的 classify、synthesize、check、exportOutline 均为本地规则函数，没有供应商或平台模型调用，因此本次保留离线行为。

后续如需平台模型，应先增加服务端请求入口，导入 rdfz-runtime/server.cjs，并确保实际构建将 SDK 打包或复制到服务产物。通过 startLessonApplication 为当前请求提供的 runtimeServices 调用，例如：

```js
const result = await runtimeServices.chatCompletion({
  messages: [{ role: 'user', content: text }],
  maxTokens: 1024,
  timeoutMs: 30000,
  signal: request.signal
});
const content = result.content;
```

上述示例仅为未来服务端接入说明，当前静态页面不调用该接口。迁移时需保留作文材料、原话、卡片结构、返回格式和错误处理，并处理现有同步规则接口转为异步请求后的交互。不得在浏览器暴露供应商密钥，也不得缓存请求的 runtimeServices 供后台任务使用。standalone 使用平台模型时必须启用 bridge 和 useRuntime。

本次仅依据提供的完整入口、脚本及样式核对依赖和启动行为，未执行浏览器交互测试。
