<script setup>
// 生成 25 个随机分布的魔法光点
const particles = Array.from({ length: 25 }, (_, i) => ({
  id: i,
  left: `${Math.random() * 100}%`,
  top: `${Math.random() * 100}%`,
  size: `${Math.random() * 3 + 1}px`,
  duration: `${Math.random() * 6 + 4}s`,
  delay: `${Math.random() * 5}s`
}))
</script>

<template>
  <div class="pointer-events-none fixed inset-0 overflow-hidden">
    <div
      v-for="p in particles"
      :key="p.id"
      class="magic-dust absolute rounded-full bg-amber-300/60 shadow-[0_0_8px_rgba(251,191,36,0.8)]"
      :style="{
        left: p.left,
        top: p.top,
        width: p.size,
        height: p.size,
        animationDuration: p.duration,
        animationDelay: p.delay
      }"
    />
  </div>
</template>

<style scoped>
@keyframes floatUp {
  0%, 100% {
    transform: translateY(0) scale(1);
    opacity: 0.2;
  }
  50% {
    transform: translateY(-30px) scale(1.4);
    opacity: 0.9;
  }
}
.magic-dust {
  animation: floatUp infinite ease-in-out;
}
</style>
