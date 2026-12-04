<script setup lang="ts">
import { useId } from 'vue'
import { ChevronDown } from 'lucide-vue-next'

defineProps<{ question: string; answer: string; expanded: boolean }>()
const emit = defineEmits<{ toggle: [] }>()
const contentId = useId()
</script>

<template>
  <div class="faq-item">
    <h3 class="faq-question">
      <button type="button" class="faq-toggle" :aria-expanded="expanded" :aria-controls="contentId" @click="emit('toggle')">
        <span>{{ question }}</span><ChevronDown :size="18" aria-hidden="true" />
      </button>
    </h3>
    <div :id="contentId" class="faq-answer" :class="{ expanded }" :inert="!expanded">
      <div><p>{{ answer }}</p></div>
    </div>
  </div>
</template>
