<template>
  <nav
    v-if="shouldRender"
    class="lg:hidden theme-safe-bottom"
    :class="isTokyoMode ? 'tokyo-mobile-dock' : 'fixed bottom-0 left-0 right-0 z-40 theme-panel-strong backdrop-blur-xl border-t theme-border'"
  >
    <div
      :class="isTokyoMode ? 'tokyo-mobile-dock-inner' : 'flex items-stretch h-14'"
      :style="isTokyoMode ? tokyoDockStyle : undefined"
    >
      <router-link
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        class="transition-colors"
        :class="isTokyoMode
          ? ['tokyo-mobile-dock-link', { 'router-link-active': isActive(item.path) }]
          : ['flex-1 flex flex-col items-center justify-center gap-0.5 text-xs min-h-[44px]', isActive(item.path) ? 'theme-text-accent font-semibold' : 'theme-text-muted']"
      >
        <!-- Home -->
        <svg v-if="item.icon === 'home'" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
        <!-- Products -->
        <svg v-else-if="item.icon === 'products'" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
        <!-- Cart -->
        <div v-else-if="item.icon === 'cart'" class="relative">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13l-1.3 2.6a1 1 0 00.9 1.4H19M7 13l.4 2M10 21a1 1 0 100-2 1 1 0 000 2zm8 1a1 1 0 100-2 1 1 0 000 2z" />
          </svg>
          <span v-if="cartCount > 0"
            class="absolute -top-1.5 -right-2.5 theme-nav-badge text-[10px] min-w-[16px] h-4 flex items-center justify-center rounded-full px-1">
            {{ cartCount > 99 ? '99+' : cartCount }}
          </span>
        </div>
        <!-- Me -->
        <svg v-else-if="item.icon === 'me'" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
        <span :class="isTokyoMode ? 'tokyo-mobile-dock-label' : ''">{{ t(item.label) }}</span>
      </router-link>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useCartStore } from '../stores/cart'
import { useUserAuthStore } from '../stores/userAuth'
import { useAppStore } from '../stores/app'

const route = useRoute()
const { t } = useI18n()
const cartStore = useCartStore()
const userAuthStore = useUserAuthStore()
const appStore = useAppStore()
const isTokyoMode = computed(() => String(appStore.config?.template_mode || 'card') === 'tokyo')
const hiddenTokyoRouteNames = ['checkout', 'payment']

const cartCount = computed(() => cartStore.totalItems)
const isCatalogMode = computed(() => ['list', 'tokyo'].includes(String(appStore.config?.template_mode || 'card')))
const shouldRender = computed(() => {
  if (!appStore.configLoaded) return false
  if (route.path.startsWith('/auth/')) return false
  if (isTokyoMode.value && hiddenTokyoRouteNames.includes(String(route.name || ''))) return false
  return true
})

const navItems = computed(() => {
  const items = [
    { path: '/', icon: 'home', label: 'bottomNav.home' },
    ...(!isCatalogMode.value ? [{ path: '/products', icon: 'products', label: 'bottomNav.products' }] : []),
    { path: '/cart', icon: 'cart', label: 'bottomNav.cart' },
    { path: userAuthStore.isAuthenticated ? '/me' : '/auth/login', icon: 'me', label: 'bottomNav.me' },
  ]
  return items
})

const tokyoDockStyle = computed(() => ({
  gridTemplateColumns: `repeat(${Math.max(navItems.value.length, 1)}, minmax(0, 1fr))`,
}))

const isActive = (path: string) => {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}

</script>

<style scoped>
.tokyo-mobile-dock {
  position: fixed;
  left: 10px;
  right: 10px;
  bottom: 10px;
  z-index: 55;
  pointer-events: none;
}

.tokyo-mobile-dock-inner {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  width: min(100%, 420px);
  margin: 0 auto;
  padding: 8px;
  border: 1px solid rgba(224, 225, 230, 0.95);
  border-radius: 999px;
  background: rgba(240, 240, 243, 0.94);
  backdrop-filter: blur(18px);
  box-shadow: 0 10px 24px rgba(20, 24, 31, 0.14);
  pointer-events: auto;
}

.tokyo-mobile-dock-link {
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 3px;
  min-height: 52px;
  padding: 6px 4px;
  border-radius: 999px;
  color: #6a6f78;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: -0.015em;
}

.tokyo-mobile-dock-link:hover,
.tokyo-mobile-dock-link.router-link-active {
  color: #111318;
  background: #fff;
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.07);
}

.tokyo-mobile-dock-label {
  line-height: 1;
  white-space: nowrap;
}
@media (min-width: 768px) {
  .tokyo-mobile-dock {
    display: none;
  }
}
</style>
