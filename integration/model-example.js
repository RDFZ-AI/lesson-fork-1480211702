// Server-only example. Not imported by the browser or used by current lessons.
export async function completeLessonModel(runtimeServices, messages, options = {}) {
  const result = await runtimeServices.chatCompletion({
    messages,
    maxTokens: options.maxTokens,
    timeoutMs: options.timeoutMs,
    signal: options.signal
  });
  return result.content;
}
