// 仅供未来服务端业务请求使用；不得导入浏览器入口。
export async function completeWithPlatform(runtimeServices, messages, options = {}) {
  const { maxTokens, timeoutMs, signal } = options;
  const result = await runtimeServices.chatCompletion({
    messages,
    maxTokens,
    timeoutMs,
    signal
  });
  return result.content;
}
