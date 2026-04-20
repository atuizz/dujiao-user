<template>
  <Teleport to="body">
    <Transition name="tokyo-notice-fade">
      <div v-if="visible" class="tokyo-notice-overlay" @click.self="dismissPopup()">
        <div class="tokyo-notice-dialog theme-panel">
          <button type="button" class="tokyo-notice-close" @click="dismissPopup()" aria-label="关闭公告">
            ×
          </button>

          <div class="tokyo-notice-meta">
            <span class="tokyo-notice-kicker">NOTICE</span>
            <span v-if="publishedAtText" class="tokyo-notice-date">{{ publishedAtText }}</span>
          </div>

          <h2 class="tokyo-notice-title">{{ popupTitle }}</h2>
          <p v-if="popupSummary" class="tokyo-notice-summary">{{ popupSummary }}</p>

          <div class="tokyo-notice-actions">
            <button type="button" class="tokyo-notice-secondary" @click="dismissPopup()">
              稍后再看
            </button>
            <button type="button" class="tokyo-notice-primary" @click="openNotice">
              查看公告
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '../stores/app'

const appStore = useAppStore()
const route = useRoute()
const router = useRouter()

const visible = ref(false)

const isTokyoMode = computed(() => String(appStore.config?.template_mode || 'card') === 'tokyo')
const popupConfig = computed(() => appStore.config?.notice_popup || null)
const popupPost = computed(() => appStore.config?.notice_popup_post || null)
const popupSlug = computed(() => String(popupConfig.value?.post_slug || popupPost.value?.slug || '').trim())
const popupEnabled = computed(() => Boolean(popupConfig.value?.enabled) && !!popupPost.value && popupSlug.value !== '')
const popupStorageKey = computed(() => popupSlug.value ? `tokyo_notice_popup:${popupSlug.value}` : '')
const isHomeRoute = computed(() => route.name === 'home')

const getLocalizedText = (jsonData: any) => {
  if (!jsonData) return ''
  const locale = appStore.locale
  return String(jsonData?.[locale] || jsonData?.['zh-CN'] || jsonData?.['en-US'] || '').trim()
}

const stripHtml = (value: string) => value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()

const popupTitle = computed(() => getLocalizedText(popupPost.value?.title) || '站点公告')
const popupSummary = computed(() => {
  const summary = getLocalizedText(popupPost.value?.summary)
  if (summary) return summary
  const content = stripHtml(getLocalizedText(popupPost.value?.content))
  if (!content) return ''
  return content.length > 120 ? `${content.slice(0, 120)}...` : content
})
const publishedAtText = computed(() => {
  const value = popupPost.value?.published_at
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString(appStore.locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
})

const shouldShowPopup = () => {
  if (!appStore.configLoaded || !isTokyoMode.value || !isHomeRoute.value || !popupEnabled.value) {
    return false
  }

  const storageKey = popupStorageKey.value
  if (!storageKey) return false

  const stored = localStorage.getItem(storageKey)
  if (!stored) return true

  if (popupConfig.value?.show_once !== false) {
    return false
  }

  const expireAt = Number(stored)
  if (!Number.isFinite(expireAt)) {
    return false
  }

  if (Date.now() >= expireAt) {
    localStorage.removeItem(storageKey)
    return true
  }

  return false
}

const persistDismissState = () => {
  const storageKey = popupStorageKey.value
  if (!storageKey) return

  if (popupConfig.value?.show_once !== false) {
    localStorage.setItem(storageKey, 'dismissed')
    return
  }

  const hours = Math.max(Number(popupConfig.value?.dismiss_hours || 24), 1)
  localStorage.setItem(storageKey, String(Date.now() + hours * 60 * 60 * 1000))
}

const dismissPopup = () => {
  visible.value = false
  persistDismissState()
}

const openNotice = async () => {
  persistDismissState()
  visible.value = false
  if (!popupSlug.value) return
  await router.push(`/blog/${popupSlug.value}`)
}

watch(
  [() => appStore.configLoaded, isTokyoMode, popupEnabled, popupSlug, () => route.fullPath],
  () => {
    visible.value = shouldShowPopup()
  },
  { immediate: true },
)
</script>

<style scoped>
.tokyo-notice-overlay {
  position: fixed;
  inset: 0;
  z-index: 1200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(12, 12, 12, 0.42);
  backdrop-filter: blur(12px);
}

.tokyo-notice-dialog {
  position: relative;
  width: min(520px, 100%);
  border-radius: 28px;
  border: 1px solid rgba(18, 18, 18, 0.08);
  background: rgba(255, 255, 255, 0.98);
  padding: 28px;
  box-shadow: 0 28px 80px rgba(0, 0, 0, 0.14);
}

.tokyo-notice-close {
  position: absolute;
  right: 18px;
  top: 18px;
  display: inline-flex;
  height: 34px;
  width: 34px;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  border: 1px solid rgba(18, 18, 18, 0.1);
  background: #fff;
  color: #0f172a;
  font-size: 20px;
  line-height: 1;
  transition: background-color 160ms ease, border-color 160ms ease;
}

.tokyo-notice-close:hover {
  background: #f5f5f5;
  border-color: rgba(18, 18, 18, 0.16);
}

.tokyo-notice-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
}

.tokyo-notice-kicker {
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  background: #111;
  color: #fff;
  padding: 7px 12px;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.18em;
}

.tokyo-notice-date {
  font-size: 12px;
  color: #6b7280;
}

.tokyo-notice-title {
  margin: 0;
  font-size: clamp(28px, 4vw, 40px);
  font-weight: 900;
  line-height: 1.08;
  color: #111827;
}

.tokyo-notice-summary {
  margin: 16px 0 0;
  color: #4b5563;
  font-size: 15px;
  line-height: 1.75;
}

.tokyo-notice-actions {
  margin-top: 24px;
  display: flex;
  gap: 12px;
}

.tokyo-notice-secondary,
.tokyo-notice-primary {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 800;
  transition: transform 160ms ease, background-color 160ms ease, border-color 160ms ease;
}

.tokyo-notice-secondary {
  border: 1px solid rgba(18, 18, 18, 0.1);
  background: #fff;
  color: #111827;
}

.tokyo-notice-primary {
  border: 1px solid #111;
  background: #111;
  color: #fff;
}

.tokyo-notice-secondary:hover,
.tokyo-notice-primary:hover {
  transform: translateY(-1px);
}

.tokyo-notice-fade-enter-active,
.tokyo-notice-fade-leave-active {
  transition: opacity 180ms ease, transform 180ms ease;
}

.tokyo-notice-fade-enter-from,
.tokyo-notice-fade-leave-to {
  opacity: 0;
}

@media (max-width: 640px) {
  .tokyo-notice-overlay {
    padding: 16px;
  }

  .tokyo-notice-dialog {
    padding: 22px 18px 18px;
    border-radius: 22px;
  }

  .tokyo-notice-actions {
    flex-direction: column;
  }
}
</style>
