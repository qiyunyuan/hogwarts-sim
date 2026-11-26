// 在 StoryFeed.vue 的 startTypewriter 函数中修改这一行即可：
typingTimer = setInterval(() => {
  typedLength.value += 6
  scrollToBottom()
  if (typedLength.value >= fullText.length) {
    typedLength.value = fullText.length
    clearTypingTimer()
    emit('typing-done')
  }
}, 20)
