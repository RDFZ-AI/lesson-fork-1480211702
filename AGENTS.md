<!-- RDFZ lesson integration -->
# 构思台平台接入

保留 shared 模式，采用 Vite 构建后的静态托管，schoolData=true、bridge=false、useRuntime=false。实际入口为 argument-workshop/index.html，经 src/main.jsx 加载样式、题目、本地规则和页面脚本。现有 build 脚本输出 dist；vite.config.js 从平台提供的 NEXT_PUBLIC_BASE_PATH 设置资源基址，无平台变量时保留相对资源模式。不新增业务服务。

## 教学与存储

当前所谓 AI 为 assets/workshop.js 中的本地规则，没有供应商请求、密钥或模型业务。聊天、卡片、检查结果继续使用原 localStorage 键 commentator-workshop-v2，并保留旧键 commentator-academy-v1 的读取。记录仅在本机，不表示已同步平台，也不按平台身份自动认领或上传。

管理员总览是原有公开的只读设计说明，不是教师权限后台。首页、构思台和总览通过 #/、#/workshop、#/admin 在同一文档切换，不更改挂载路径；保留普通入口及教师前缀。下载继续使用本机 Blob。

## 预留主动登录入口

argument-workshop/src/lesson-identity.js 已由真实 React 入口导入并随构建发布。当前教学没有需要身份的业务，因此不增加登录按钮，不拦截本机记录、聊天、拖拽、检查和导出。

未来业务在自己的用户点击处理器中显式使用：

```js
import { getIdentity, reconfirmIdentity, requestLogin } from './lesson-identity.js';

async function onSubmitToTeacher() {
  const identity = await reconfirmIdentity();
  if (!identity.confirmed || !identity.student) {
    requestLogin();
    return;
  }
  // 由用户继续操作；提交到经平台接入的业务服务端。
}

const snapshot = getIdentity();
```

requestLogin 只在当前 frameElement 派发 rdfz:lesson-identity。每次用户操作只调用一次；页面启动、身份读取失败、关闭登录框及身份快照都不调用。当前没有自动续提交流程。

模块先注册 message 监听，再读取当前挂载根下的 _identity。监听同时检查父窗口来源与同源 origin，按身份字段值去重；首次快照重新确认身份，切换学生、班级、分组或退出时立即清除内存身份、取消旧请求并重新读取。版本号阻止旧响应覆盖新身份。不刷新 iframe，不重置原页面或本机草稿。身份加载独立于教学启动，读取失败不影响原页面使用。

身份请求从实际页面 URL 提取课件挂载根，保留 _teacher 的班级或共享前缀，兼容入口无尾斜杠及 index.html。getIdentity 返回 confirmed 和 student；confirmed=false 时不能将其用于受保护操作。浏览器快照只供界面提示，未来按身份提交必须由服务端逐请求校验 context.student、context.teacher 与所有者权限，身份确认后使用 context.dataScope.dataRoot，不能信任浏览器用户 ID。当前不建立平台个人数据存储。

## 预留服务端模型函数

integration/model-example.js 的 completeLessonModel(runtimeServices, messages, options) 是独立服务端示例，不导入前端、不进入静态发布目录，当前流程不会调用。

未来启用真实模型时须增加服务端桥接并重新确认 service 构建及发布布局，在实际请求内使用官方 rdfz-runtime/server.cjs 的 startLessonApplication，向业务函数传入该请求的 runtimeServices：

```js
import { completeLessonModel } from './integration/model-example.js';

// 在已鉴权的业务请求处理函数内：
const text = await completeLessonModel(runtimeServices, [
  { role: 'user', content: '请检查这条论证的结构。' }
], { maxTokens: 800, timeoutMs: 30000, signal: request.signal });
// text 来自 chatCompletion 返回结果的 content。
```

消息支持图像块 {type:'image',image:{data,mimeType}}。不提供供应商模型名、temperature 或浏览器密钥；不得缓存请求服务供后台任务借用。未来服务构建必须打包官方 SDK，或将其复制到服务入口所在发布目录并使用实际可解析的相对引用。当前静态配方无需 SDK。

## 核对范围

已只读核对入口引用、现有构建命令、页面 hash 往返、资源引用、本机读写和离线规则调用。没有执行仓库脚本、安装依赖、构建、启动或浏览器测试；产物布局依据 Vite 命令与配置推演。
