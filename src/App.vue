<template>
  <div
    id="app"
    class="min-h-screen theme-page flex flex-col"
    :class="{ 'tokyo-mode': isTokyoMode }"
  >
    <Navbar />
    <main class="flex-1" :class="mainClass">
      <ErrorBoundary>
        <RouterView v-slot="{ Component }">
          <component v-if="isTokyoMode" :is="Component" />
          <Transition v-else name="page-fade" mode="out-in">
            <component :is="Component" />
          </Transition>
        </RouterView>
      </ErrorBoundary>
    </main>
    <Footer v-if="showDefaultTemplateChrome" />
    <Loading :loading="appStore.loading" />
    <Toast />
    <ConfirmDialog />
    <TokyoNoticePopup />
    <BackToTop />
    <MobileBottomNav v-if="appStore.configLoaded" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from './stores/app'
import Navbar from './components/Navbar.vue'
import Footer from './components/Footer.vue'
import Loading from './components/Loading.vue'
import Toast from './components/Toast.vue'
import ConfirmDialog from './components/ConfirmDialog.vue'
import TokyoNoticePopup from './components/TokyoNoticePopup.vue'
import ErrorBoundary from './components/ErrorBoundary.vue'
import BackToTop from './components/BackToTop.vue'
import MobileBottomNav from './components/MobileBottomNav.vue'

// config 由 router.beforeEach 统一加载，无需在此重复调用
const appStore = useAppStore()
const isTokyoMode = computed(() => String(appStore.config?.template_mode || 'card') === 'tokyo')
const showDefaultTemplateChrome = computed(() => appStore.configLoaded && !isTokyoMode.value)
const mainClass = computed(() => (
  isTokyoMode.value
    ? 'pb-24 md:pb-0'
    : 'pb-14 lg:pb-0'
))
</script>

<style>
.page-fade-enter-active,
.page-fade-leave-active {
  transition: opacity 200ms ease;
}

.page-fade-enter-from,
.page-fade-leave-to {
  opacity: 0;
}
</style>
