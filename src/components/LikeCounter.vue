<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { requestLikeCount } from '../likeApi'
import LikeDigit from './LikeDigit.vue'
import { Heart } from 'lucide-vue-next'

const props = defineProps<{
  messages: { like: string; likeTooltip: string }
  language?: 'zh' | 'en'
}>()

const confirmedCount = ref<number | null>(null)
const pendingLikes = ref(0)
const MAX_PENDING_LIKES = 50
const count = computed(() => confirmedCount.value === null ? null : confirmedCount.value + pendingLikes.value)
const controller = new AbortController()
let sending = false
let stopped = false
const available = ref(true)
const clickId = ref(0)
const colors = ['#ff648a', '#ff9855', '#e8bd38', '#70c764', '#37bbb3', '#609cf3', '#9e79ef', '#e770cb']

const formattedCount = computed(() => count.value?.toLocaleString(props.language === 'en' ? 'en' : 'zh-CN') ?? '…')
const characters = computed(() => Array.from(formattedCount.value))

/** 纯静态部署或接口不可用时隐藏计数器。 */
async function loadCount() {
  try {
    const value = await requestLikeCount('GET', controller.signal)
    if (!stopped) confirmedCount.value = value
  } catch {
    if (!stopped) available.value = false
  }
}

/** 只维护已确认总数和待提交数量；失败移除一次乐观增量，随后继续队列。 */
async function sendPending() {
  if (sending) return
  sending = true
  try {
    while (!stopped && pendingLikes.value > 0) {
      try {
        const value = await requestLikeCount('POST', controller.signal)
        if (!stopped) confirmedCount.value = value
      } catch { /* 失败不重试 POST；下一次成功响应会重新同步共享计数。 */ }
      if (!stopped) pendingLikes.value--
    }
  } finally { sending = false }
}
function like() {
  if (count.value === null || pendingLikes.value >= MAX_PENDING_LIKES || stopped) return
  pendingLikes.value++
  clickId.value++
  void sendPending()
}
onBeforeUnmount(() => { stopped = true; controller.abort(); pendingLikes.value = 0 })

onMounted(loadCount)
</script>

<template>
  <button
    v-if="available"
    class="like-counter"
    :class="{ liked: clickId > 0 }"
    type="button"
    :disabled="count === null || pendingLikes >= MAX_PENDING_LIKES"
    :title="props.messages.likeTooltip"
    :aria-label="`${props.messages.like} ${formattedCount}`"
    @click="like"
  >
    <span :key="`heart-${clickId}`" class="like-heart" aria-hidden="true">
      <Heart :size="16" />
      <i v-for="(color, index) in clickId ? colors : []" :key="color" class="like-dot"
        :style="{ background: color, rotate: `${index * 45}deg` }" />
    </span>
    <span class="like-counter-number" aria-hidden="true">
      <template v-for="(char, index) in characters" :key="characters.length - index">
        <LikeDigit v-if="/[0-9]/.test(char)" :digit="Number(char)" :animate-leading="clickId > 0" />
        <span v-else>{{ char }}</span>
      </template>
    </span>
  </button>
</template>
