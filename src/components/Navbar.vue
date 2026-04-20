<template>
  <header v-if="isTokyoMode && !isAuthRoute" class="tokyo-header" :class="tokyoHeaderClass">
    <div class="tokyo-nav-wrap">
      <nav class="tokyo-nav">
        <div class="tokyo-brand-wrap">
          <router-link to="/" class="tokyo-brand" :title="brandSiteName">
            <img
              v-if="brandLogo"
              :src="brandLogo"
              :alt="brandSiteName"
              class="tokyo-brand-mark"
            />
            <img
              v-else
              src="https://api.iconify.design/simple-icons/openai.svg?color=%23000000"
              :alt="brandSiteName"
              class="tokyo-brand-mark tokyo-brand-fallback"
            />
            <span class="tokyo-brand-chip">
              <span class="tokyo-brand-name">{{ brandSiteName }}</span>
            </span>
          </router-link>

          <button
            type="button"
            class="tokyo-nav-toggle lg:hidden"
            :aria-expanded="showMobileMenu"
            @click.stop.prevent="toggleTokyoMobileMenu"
            :aria-label="t('navbar.more')"
          >
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>

        <Transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="opacity-0 -translate-y-1"
          enter-to-class="opacity-100 translate-y-0"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="opacity-100 translate-y-0"
          leave-to-class="opacity-0 -translate-y-1"
        >
          <div v-if="showMobileMenu" class="tokyo-mobile-inline-menu lg:hidden">
            <div class="tokyo-mobile-inline-links">
              <router-link
                v-for="item in tokyoMenuItems"
                :key="`tokyo-mobile-${item.key}`"
                :to="item.path"
                class="tokyo-mobile-inline-link"
                :class="{ 'is-active': item.key === 'home' && isTokyoShopRoute }"
                active-class="is-active"
                @click="showMobileMenu = false"
              >
                <svg class="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" :d="item.icon" />
                </svg>
                <span>{{ resolveLabel(item.label) }}</span>
              </router-link>

              <router-link
                to="/cart"
                class="tokyo-mobile-inline-link"
                active-class="is-active"
                @click="showMobileMenu = false"
              >
                <svg class="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13l-1.3 2.6a1 1 0 00.9 1.4H19M7 13l.4 2M10 21a1 1 0 100-2 1 1 0 000 2zm8 1a1 1 0 100-2 1 1 0 000 2z" />
                </svg>
                <span>{{ t('navbar.cart') }}</span>
                <span v-if="cartCount > 0" class="tokyo-mobile-cart-badge">
                  {{ cartCount > 99 ? '99+' : cartCount }}
                </span>
              </router-link>
            </div>

            <div class="tokyo-mobile-inline-actions">
              <div class="tokyo-mobile-inline-locale">
                <button
                  v-for="lang in languages"
                  :key="`tokyo-inline-${lang.code}`"
                  type="button"
                  class="tokyo-mobile-inline-locale-item"
                  :class="{ 'is-active': appStore.locale === lang.code }"
                  @click="changeLanguage(lang.code)"
                >
                  {{ lang.code === 'zh-CN' ? '简' : (lang.code === 'zh-TW' ? '繁' : 'EN') }}
                </button>
              </div>
              <template v-if="userAuthStore.isAuthenticated">
                <router-link to="/me/orders" class="tokyo-button tokyo-button-light" @click="showMobileMenu = false">
                  {{ t('navbar.personalCenter') }}
                </router-link>
                <button type="button" class="tokyo-button tokyo-button-dark" @click="showMobileMenu = false; handleTokyoLogout()">
                  {{ t('navbar.logout') }}
                </button>
              </template>
              <template v-else>
                <router-link to="/auth/login" class="tokyo-button tokyo-button-light" @click="showMobileMenu = false">
                  {{ t('navbar.login') }}
                </router-link>
                <router-link to="/auth/register" class="tokyo-button tokyo-button-dark" @click="showMobileMenu = false">
                  {{ t('auth.register.title') }}
                </router-link>
              </template>
            </div>
          </div>
        </Transition>

        <div class="tokyo-nav-main hidden lg:flex">
          <div class="tokyo-nav-links">
            <router-link
              v-for="item in tokyoMenuItems"
              :key="item.key"
              :to="item.path"
              class="tokyo-nav-link"
              :class="{ 'is-active': item.key === 'home' && isTokyoShopRoute }"
              active-class="is-active"
            >
              <svg class="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" :d="item.icon" />
              </svg>
              <span>{{ resolveLabel(item.label) }}</span>
            </router-link>
          </div>

          <div class="tokyo-nav-tools">
            <router-link to="/cart" class="tokyo-cart-link" :aria-label="t('navbar.cart')">
              <svg class="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13l-1.3 2.6a1 1 0 00.9 1.4H19M7 13l.4 2M10 21a1 1 0 100-2 1 1 0 000 2zm8 1a1 1 0 100-2 1 1 0 000 2z" />
              </svg>
              <span v-if="cartCount > 0" class="tokyo-cart-badge">{{ cartCount > 99 ? '99+' : cartCount }}</span>
            </router-link>

            <div ref="tokyoLangMenuRef" class="tokyo-lang-menu">
              <button
                type="button"
                class="tokyo-lang-trigger"
                :aria-expanded="showTokyoLangMenu"
                :aria-label="t('navbar.selectLanguage')"
                @click.stop="toggleTokyoLangMenu"
              >
                <svg class="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85" d="M3 5h12M9 3v2m1.048 9A18.022 18.022 0 016.412 9m6.088 5h7m-3.5-3v6m-7.902-2A18.077 18.077 0 0112 21" />
                </svg>
              </button>

              <Transition
                enter-active-class="transition duration-150 ease-out"
                enter-from-class="opacity-0 translate-y-1"
                enter-to-class="opacity-100 translate-y-0"
                leave-active-class="transition duration-120 ease-in"
                leave-from-class="opacity-100 translate-y-0"
                leave-to-class="opacity-0 translate-y-1"
              >
                <div v-if="showTokyoLangMenu" class="tokyo-lang-dropdown">
                  <button
                    v-for="lang in languages"
                    :key="`tokyo-desktop-${lang.code}`"
                    type="button"
                    class="tokyo-lang-dropdown-item"
                    :class="{ 'is-active': appStore.locale === lang.code }"
                    @click="changeLanguage(lang.code)"
                  >
                    <span>{{ getLocaleOptionLabel(lang.code) }}</span>
                    <span class="tokyo-lang-dropdown-code">{{ getLocaleShortLabel(lang.code) }}</span>
                  </button>
                </div>
              </Transition>
            </div>

            <template v-if="userAuthStore.isAuthenticated">
              <div ref="tokyoUserMenuRef" class="tokyo-user-menu">
                <button
                  type="button"
                  class="tokyo-user-trigger"
                  :aria-expanded="showTokyoUserMenu"
                  @click.stop="showTokyoUserMenu = !showTokyoUserMenu"
                >
                  <span class="tokyo-user-avatar">
                    <img
                      src="https://api.iconify.design/simple-icons/openai.svg?color=%23000000"
                      alt=""
                    />
                  </span>
                  <span class="tokyo-user-summary">
                    <strong>{{ tokyoUserDisplayName }}</strong>
                    <small>{{ tokyoUserBalanceText }}</small>
                  </span>
                  <svg class="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                <Transition
                  enter-active-class="transition duration-150 ease-out"
                  enter-from-class="opacity-0 translate-y-1"
                  enter-to-class="opacity-100 translate-y-0"
                  leave-active-class="transition duration-120 ease-in"
                  leave-from-class="opacity-100 translate-y-0"
                  leave-to-class="opacity-0 translate-y-1"
                >
                  <div v-if="showTokyoUserMenu" class="tokyo-user-dropdown">
                    <div class="tokyo-user-dropdown-head">
                      <span>{{ tokyoUserDisplayName }}</span>
                      <strong>{{ tokyoUserBalanceText }}</strong>
                    </div>
                    <router-link to="/me" class="tokyo-user-dropdown-item" @click="showTokyoUserMenu = false">
                      个人中心
                    </router-link>
                    <router-link to="/me/wallet" class="tokyo-user-dropdown-item" @click="showTokyoUserMenu = false">
                      钱包充值
                    </router-link>
                    <router-link to="/me/orders" class="tokyo-user-dropdown-item" @click="showTokyoUserMenu = false">
                      我的订单
                    </router-link>
                    <router-link to="/me/profile" class="tokyo-user-dropdown-item" @click="showTokyoUserMenu = false">
                      账号设置
                    </router-link>
                    <button type="button" class="tokyo-user-dropdown-item is-danger" @click="handleTokyoLogout">
                      退出登录
                    </button>
                  </div>
                </Transition>
              </div>
            </template>
            <template v-else>
              <router-link to="/auth/login" class="tokyo-button tokyo-button-light">
                <svg class="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                </svg>
                <span>{{ t('navbar.login') }}</span>
              </router-link>
              <router-link to="/auth/register" class="tokyo-button tokyo-button-dark">
                <svg class="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-6 8a6 6 0 1112 0v1H6v-1zm6-10a4 4 0 100-8 4 4 0 000 8z" />
                </svg>
                <span>{{ t('auth.register.title') }}</span>
              </router-link>
            </template>
          </div>
        </div>
      </nav>
    </div>
  </header>

  <header v-else-if="!isAuthRoute" class="classic-header fixed inset-x-0 top-0 z-50">
    <div class="container mx-auto px-4 pt-3">
      <nav class="classic-nav flex items-center gap-3 rounded-2xl border px-4 py-3 shadow-lg backdrop-blur-md">
        <router-link to="/" class="theme-wordmark" :title="brandSiteName">
          <span class="theme-wordmark-text">{{ brandSiteName }}</span>
        </router-link>

        <div class="hidden min-w-0 flex-1 items-center justify-center xl:flex">
          <div class="flex min-w-0 items-center gap-2 overflow-x-auto">
            <router-link
              v-for="item in defaultMenuItems"
              :key="item.key"
              :to="item.path"
              class="theme-nav-link text-sm"
              active-class="theme-nav-link-active"
            >
              <svg class="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" :d="item.icon" />
              </svg>
              <span>{{ resolveLabel(item.label) }}</span>
            </router-link>
          </div>
        </div>

        <div class="ml-auto flex items-center gap-2">
          <router-link to="/cart" class="hidden min-h-[40px] items-center justify-center gap-2 xl:inline-flex theme-nav-link px-3">
            <svg class="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13l-1.3 2.6a1 1 0 00.9 1.4H19M7 13l.4 2M10 21a1 1 0 100-2 1 1 0 000 2zm8 1a1 1 0 100-2 1 1 0 000 2z" />
            </svg>
            <span class="text-sm">{{ t('navbar.cart') }}</span>
            <span v-if="cartCount > 0" class="theme-nav-badge">{{ cartCount > 99 ? '99+' : cartCount }}</span>
          </router-link>

          <template v-if="!userAuthStore.isAuthenticated">
            <router-link to="/auth/login" class="hidden min-h-[40px] items-center justify-center xl:inline-flex theme-nav-link px-3">
              {{ t('navbar.login') }}
            </router-link>
            <router-link to="/auth/register" class="hidden min-h-[40px] items-center justify-center xl:inline-flex theme-btn-primary rounded-xl px-4 py-2 text-sm font-semibold">
              {{ t('auth.register.title') }}
            </router-link>
          </template>
          <template v-else>
            <router-link to="/me/orders" class="hidden min-h-[40px] items-center justify-center xl:inline-flex theme-nav-link px-3">
              {{ t('navbar.personalCenter') }}
            </router-link>
            <button type="button" @click="userAuthStore.logout()" class="hidden min-h-[40px] items-center justify-center xl:inline-flex theme-nav-link px-3 text-red-500">
              {{ t('navbar.logout') }}
            </button>
          </template>

          <button type="button" @click="toggleTheme" class="hidden min-h-[40px] min-w-[40px] items-center justify-center xl:inline-flex theme-nav-link p-2">
            <SunIcon v-if="theme === 'dark'" class="h-4 w-4" />
            <MoonIcon v-else class="h-4 w-4" />
          </button>

          <button
            type="button"
            @click="showLangMenu = !showLangMenu"
            class="hidden min-h-[40px] items-center justify-center gap-2 whitespace-nowrap xl:inline-flex theme-nav-link px-3"
          >
            <span class="text-xs font-semibold uppercase">{{ currentLocale }}</span>
          </button>

          <button type="button" @click="showMobileMenu = true" class="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full theme-nav-link p-2 lg:hidden">
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </nav>

      <div
        v-if="showLangMenu"
        class="absolute right-4 top-[calc(100%+0.5rem)] z-[70] w-40 overflow-hidden rounded-2xl border theme-panel-strong theme-border shadow-2xl"
      >
        <button
          v-for="lang in languages"
          :key="lang.code"
          type="button"
          class="flex w-full items-center justify-between px-4 py-3 text-left text-sm transition-colors"
          :class="appStore.locale === lang.code ? 'theme-text-accent' : 'theme-text-secondary hover:bg-gray-50'"
          @click="changeLanguage(lang.code)"
        >
          <span>{{ lang.name }}</span>
          <span v-if="appStore.locale === lang.code" class="h-1.5 w-1.5 rounded-full bg-current"></span>
        </button>
      </div>
    </div>
  </header>

  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div v-if="showMobileMenu && !isTokyoMode" class="fixed inset-0 z-[60] bg-black/40" @click="showMobileMenu = false"></div>
    </Transition>

    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="translate-x-full"
      enter-to-class="translate-x-0"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="translate-x-0"
      leave-to-class="translate-x-full"
    >
      <aside
        v-if="showMobileMenu && !isTokyoMode"
        class="fixed inset-y-0 right-0 z-[70] w-80 max-w-[88vw] overflow-y-auto border-l p-5"
        :class="isTokyoMode ? 'tokyo-mobile-drawer' : 'theme-panel-strong theme-border backdrop-blur-xl'"
      >
        <div class="mb-6 flex items-center justify-between">
          <span class="text-xs font-semibold uppercase tracking-[0.2em]" :class="isTokyoMode ? 'tokyo-mobile-kicker' : 'theme-text-muted'">
            {{ t('navbar.more') }}
          </span>
          <button
            type="button"
            @click="showMobileMenu = false"
            class="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full"
            :class="isTokyoMode ? 'tokyo-nav-toggle' : 'theme-nav-link p-2'"
          >
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div class="space-y-2">
          <router-link
            v-for="item in mobileMenuItems"
            :key="item.key"
            :to="item.path"
            class="flex min-h-[44px] items-center gap-3 rounded-2xl px-4 py-3"
            :class="isTokyoMode ? 'tokyo-mobile-link' : 'theme-nav-link text-sm'"
            @click="showMobileMenu = false"
          >
            <svg class="h-5 w-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" :d="item.icon" />
            </svg>
            <span>{{ resolveLabel(item.label) }}</span>
            <span
              v-if="item.key === 'cart' && cartCount > 0"
              class="ml-auto"
              :class="isTokyoMode ? 'tokyo-mobile-cart-badge' : 'theme-nav-badge'"
            >
              {{ cartCount > 99 ? '99+' : cartCount }}
            </span>
          </router-link>
        </div>

        <div v-if="!isTokyoMode" class="mt-6 border-t pt-6 theme-border">
          <div class="mb-3 text-xs font-semibold uppercase tracking-[0.18em] theme-text-muted">
            {{ t('navbar.selectLanguage') }}
          </div>
          <div class="space-y-2">
            <button
              v-for="lang in languages"
              :key="lang.code"
              type="button"
              class="flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm theme-nav-link"
              :class="appStore.locale === lang.code ? 'theme-nav-link-active' : ''"
              @click="changeLanguage(lang.code); showMobileMenu = false"
            >
              <span>{{ lang.name }}</span>
              <span v-if="appStore.locale === lang.code" class="h-1.5 w-1.5 rounded-full bg-current"></span>
            </button>
          </div>
        </div>
      </aside>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAppStore } from '../stores/app'
import { useCartStore } from '../stores/cart'
import { useUserAuthStore } from '../stores/userAuth'
import { walletAPI } from '../api'
import { useTheme } from '../utils/theme'
import { SunIcon, MoonIcon } from '@heroicons/vue/24/outline'

interface NavItem {
  key: string
  path: string
  label: string
  icon: string
}

const { t, locale, te } = useI18n()
const appStore = useAppStore()
const cartStore = useCartStore()
const userAuthStore = useUserAuthStore()
const { theme, toggleTheme } = useTheme()
const route = useRoute()

const showMobileMenu = ref(false)
const showLangMenu = ref(false)
const showTokyoLangMenu = ref(false)
const showTokyoUserMenu = ref(false)
const tokyoLangMenuRef = ref<HTMLElement | null>(null)
const tokyoUserMenuRef = ref<HTMLElement | null>(null)
const walletBalance = ref('0.00')
const walletLoading = ref(false)

const isTokyoMode = computed(() => String(appStore.config?.template_mode || 'card') === 'tokyo')
const tokyoHeaderClass = computed(() => ({
  'tokyo-header-transaction': ['product-detail', 'payment', 'checkout'].includes(String(route.name || '')),
}))
const isAuthRoute = computed(() => route.path.startsWith('/auth/'))
const cartCount = computed(() => cartStore.totalItems)
const isTokyoShopRoute = computed(() => {
  const name = String(route.name || '')
  return ['home', 'products', 'category-products', 'product-detail'].includes(name)
})

const tokyoUserDisplayName = computed(() => {
  const user = userAuthStore.user || {}
  const nickname = String(user.nickname || user.display_name || '').trim()
  if (nickname) return nickname
  const email = String(user.email || '').trim()
  if (email) return email.split('@')[0]
  return '会员'
})

const tokyoUserBalanceText = computed(() => {
  if (walletLoading.value && !walletBalance.value) return '余额加载中'
  const amount = String(walletBalance.value || '0.00').trim() || '0.00'
  return `余额 ${amount}`
})

const loadTokyoWalletBalance = async () => {
  if (!userAuthStore.isAuthenticated) {
    walletBalance.value = '0.00'
    return
  }
  walletLoading.value = true
  try {
    const response = await walletAPI.account()
    const amount = response.data?.data?.balance
    walletBalance.value = amount === null || amount === undefined ? '0.00' : String(amount)
  } catch (_error) {
    walletBalance.value = '0.00'
  } finally {
    walletLoading.value = false
  }
}

const handleTokyoLogout = () => {
  showTokyoUserMenu.value = false
  userAuthStore.logout()
}

const toggleTokyoLangMenu = () => {
  showTokyoUserMenu.value = false
  showTokyoLangMenu.value = !showTokyoLangMenu.value
}

const toggleTokyoMobileMenu = () => {
  showMobileMenu.value = !showMobileMenu.value
}

const handleDocumentClick = (event: MouseEvent) => {
  const target = event.target as Node | null
  if (!target) return

  if (showTokyoLangMenu.value && !tokyoLangMenuRef.value?.contains(target)) {
    showTokyoLangMenu.value = false
  }

  if (showTokyoUserMenu.value && !tokyoUserMenuRef.value?.contains(target)) {
    showTokyoUserMenu.value = false
  }
}

const navConfig = computed(() => appStore.config?.nav_config as { builtin?: Record<string, boolean> } | undefined)
const orderLookupPath = computed(() => (userAuthStore.isAuthenticated ? '/me/orders' : '/guest/orders'))

const defaultMenuItems = computed<NavItem[]>(() => {
  const items: NavItem[] = [
    { key: 'home', path: '/', label: 'nav.home', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0a1 1 0 01-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 01-1 1' },
    { key: 'guest-orders', path: orderLookupPath.value, label: 'navbar.guestOrders', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4' },
  ]
  if (navConfig.value?.builtin?.blog !== false) {
    items.push({ key: 'blog', path: '/blog', label: 'nav.blog', icon: 'M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2' })
  }
  if (navConfig.value?.builtin?.notice !== false) {
    items.push({ key: 'notice', path: '/notice', label: 'nav.notice', icon: 'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9' })
  }
  if (navConfig.value?.builtin?.about !== false) {
    items.push({ key: 'about', path: '/about', label: 'nav.about', icon: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z' })
  }
  return items
})

const tokyoMenuItems = computed<NavItem[]>(() => {
  const items: NavItem[] = [
    { key: 'home', path: '/', label: '首页', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0a1 1 0 01-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 01-1 1' },
    { key: 'guest-orders', path: orderLookupPath.value, label: '订单查询', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4' },
  ]
  if (navConfig.value?.builtin?.notice !== false) {
    items.push({ key: 'notice', path: '/notice', label: '公告', icon: 'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9' })
  }
  return items
})

const mobileMenuItems = computed<NavItem[]>(() => {
  const base = isTokyoMode.value ? [...tokyoMenuItems.value] : [...defaultMenuItems.value]
  base.push({ key: 'cart', path: '/cart', label: 'navbar.cart', icon: 'M3 3h2l.4 2M7 13h10l4-8H5.4M7 13l-1.3 2.6a1 1 0 00.9 1.4H19M7 13l.4 2M10 21a1 1 0 100-2 1 1 0 000 2zm8 1a1 1 0 100-2 1 1 0 000 2z' })
  if (userAuthStore.isAuthenticated) {
    base.push({ key: 'me', path: '/me/orders', label: 'navbar.personalCenter', icon: 'M5.121 17.804A13.937 13.937 0 0112 16c2.507 0 4.86.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zM21 12a9 9 0 11-18 0 9 9 0 0118 0z' })
  } else {
    base.push({ key: 'login', path: '/auth/login', label: 'navbar.login', icon: 'M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1' })
    base.push({ key: 'register', path: '/auth/register', label: 'auth.register.title', icon: 'M18 9v3m0 0v3m0-3h3m-3 0h-3m-6 8a6 6 0 1112 0v1H6v-1zm6-10a4 4 0 100-8 4 4 0 000 8z' })
  }
  return base
})

const languages = [
  { code: 'zh-CN', name: '简体中文' },
  { code: 'zh-TW', name: '繁體中文' },
  { code: 'en-US', name: 'English' },
]

const currentLocale = computed(() => {
  const lang = languages.find((item) => item.code === appStore.locale)
  if (!lang) return 'CN'
  return lang.code === 'en-US' ? 'EN' : (lang.code === 'zh-CN' ? '简' : '繁')
})

const brandSiteName = computed(() => {
  const text = String(appStore.config?.brand?.site_name || '').trim()
  if (text !== '') return text
  return isTokyoMode.value ? 'woAI' : 'woAI'
})

const brandLogo = computed(() => {
  const logo = String(appStore.config?.brand?.site_logo || '').trim()
  return logo || ''
})

const resolveLabel = (label: string) => (te(label) ? t(label) : label)

const getLocaleShortLabel = (langCode: string) => {
  if (langCode === 'zh-CN') return '简'
  if (langCode === 'zh-TW') return '繁'
  return 'EN'
}

const getLocaleOptionLabel = (langCode: string) => {
  if (langCode === 'zh-CN') return '简体中文'
  if (langCode === 'zh-TW') return '繁體中文'
  return 'English'
}

const changeLanguage = (langCode: string) => {
  appStore.setLocale(langCode)
  locale.value = langCode
  showLangMenu.value = false
  showTokyoLangMenu.value = false
}

watch(showMobileMenu, (value) => {
  if (value) showLangMenu.value = false
})

watch(
  () => userAuthStore.token,
  () => {
    showTokyoLangMenu.value = false
    showTokyoUserMenu.value = false
    void loadTokyoWalletBalance()
  },
  { immediate: true }
)

watch(
  () => route.fullPath,
  () => {
    showTokyoLangMenu.value = false
    showTokyoUserMenu.value = false
  }
)

onMounted(() => {
  document.addEventListener('click', handleDocumentClick)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleDocumentClick)
})
</script>

<style scoped>
.classic-nav {
  background-color: color-mix(in oklab, var(--ui-bg-overlay) 94%, transparent);
  border-color: var(--ui-border);
}

.tokyo-header {
  position: sticky;
  top: 0;
  z-index: 50;
  padding: 14px 0 0;
}

.tokyo-nav-wrap {
  width: min(1360px, calc(100% - 32px));
  margin: 0 auto;
}

.tokyo-header-transaction .tokyo-nav-wrap {
  width: min(1360px, calc(100% - 32px));
}

.tokyo-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  border: 1px solid rgba(224, 225, 230, 0.95);
  border-radius: 999px;
  background: rgba(240, 240, 243, 0.88);
  backdrop-filter: blur(18px);
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.07);
  padding: 10px 16px;
}

.tokyo-brand-wrap {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex: 0 0 auto;
  min-width: 0;
}

.tokyo-brand {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  color: #000;
}

.tokyo-brand-mark {
  width: 42px;
  height: 42px;
  border-radius: 999px;
  object-fit: cover;
  border: 1px solid #d9d9e0;
  background: #fff;
  flex: 0 0 42px;
}

.tokyo-brand-fallback {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  object-fit: contain;
  font-size: 0.95rem;
  font-weight: 800;
  letter-spacing: -0.04em;
}

.tokyo-brand-chip {
  display: inline-flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 5px;
  max-width: 100%;
}

.tokyo-brand-chip::after {
  content: "";
  display: block;
  width: 100%;
  min-width: 54px;
  height: 3px;
  border-radius: 999px;
  background: linear-gradient(90deg, rgba(28, 32, 36, 0.9) 0%, rgba(28, 32, 36, 0.58) 38%, rgba(28, 32, 36, 0.18) 74%, rgba(28, 32, 36, 0) 100%);
}

.tokyo-brand-name {
  display: block;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #000;
  font-size: 1rem;
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: -0.04em;
}

.tokyo-nav-toggle {
  display: none;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border: 1px solid #d9d9e0;
  border-radius: 999px;
  background: #fff;
  color: #1c2024;
}

@media (max-width: 1023px) {
  .tokyo-nav-toggle {
    display: inline-flex;
  }

  .tokyo-nav-main {
    display: none;
  }
}

.tokyo-nav-main {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  width: 100%;
  min-width: 0;
}

.tokyo-mobile-inline-menu {
  display: none;
}

.tokyo-mobile-inline-links {
  display: grid;
  gap: 10px;
}

.tokyo-mobile-inline-link {
  display: flex;
  min-height: 42px;
  align-items: center;
  gap: 10px;
  padding: 0 14px;
  border: 1px solid #d9d9e0;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.72);
  color: #444950;
  font-size: 0.9rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.7);
  transition: background-color 0.18s ease, color 0.18s ease, box-shadow 0.18s ease;
}

.tokyo-mobile-inline-link:hover,
.tokyo-mobile-inline-link.is-active,
.tokyo-mobile-inline-link.router-link-active {
  background: #fff;
  color: #000;
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.07);
}

.tokyo-mobile-inline-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  padding-top: 12px;
}

.tokyo-mobile-inline-locale {
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.tokyo-mobile-inline-locale-item {
  display: inline-flex;
  min-height: 36px;
  align-items: center;
  justify-content: center;
  border: 1px solid #d9d9e0;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.72);
  color: #5f636b;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  transition: background-color 0.18s ease, color 0.18s ease, box-shadow 0.18s ease;
}

.tokyo-mobile-inline-locale-item.is-active {
  background: #fff;
  color: #111318;
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.07);
}

@media (max-width: 1023px) {
  .tokyo-nav-main {
    display: none !important;
  }
}

.tokyo-nav-links {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.tokyo-nav-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  padding: 0 14px;
  border-radius: 999px;
  color: #60646c;
  font-size: 0.88rem;
  font-weight: 500;
  letter-spacing: -0.02em;
  transition: background-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
}

.tokyo-nav-link:hover,
.tokyo-nav-link.is-active,
.tokyo-nav-link.router-link-active {
  color: #1c2024;
  background: #fff;
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.07);
}

.tokyo-nav-tools {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: auto;
}

.tokyo-cart-link {
  position: relative;
  display: inline-flex;
  width: 40px;
  height: 40px;
  align-items: center;
  justify-content: center;
  border: 1px solid #d9d9e0;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.76);
  color: #1c2024;
  transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease, color 0.2s ease;
}

.tokyo-cart-link:hover,
.tokyo-cart-link.router-link-active {
  background: #fff;
  color: #000;
  transform: translateY(-1px);
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.07);
}

.tokyo-cart-badge {
  position: absolute;
  top: -6px;
  right: -5px;
  display: inline-flex;
  min-width: 18px;
  height: 18px;
  align-items: center;
  justify-content: center;
  padding: 0 5px;
  border: 2px solid #fff;
  border-radius: 999px;
  background: #000;
  color: #fff;
  font-size: 0.62rem;
  font-weight: 900;
  line-height: 1;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.16);
}

.tokyo-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 40px;
  padding: 0 16px;
  border: 1px solid #d9d9e0;
  border-radius: 999px;
  font-size: 0.86rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease, color 0.2s ease;
}

.tokyo-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.07);
}

.tokyo-button-light {
  background: #fff;
  color: #1c2024;
}

.tokyo-button-dark {
  border-color: #000;
  background: #000;
  color: #fff;
}

.tokyo-user-menu {
  position: relative;
}

.tokyo-lang-menu {
  position: relative;
}

.tokyo-lang-trigger {
  display: inline-flex;
  width: 46px;
  height: 40px;
  align-items: center;
  justify-content: center;
  border: 1px solid #d9d9e0;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.76);
  color: #1c2024;
  transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease, color 0.2s ease;
}

.tokyo-lang-trigger:hover {
  background: #fff;
  color: #000;
  transform: translateY(-1px);
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.07);
}

.tokyo-lang-dropdown {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  z-index: 80;
  width: 188px;
  overflow: hidden;
  border: 1px solid #e0e1e6;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 18px 34px rgba(20, 24, 31, 0.16);
  backdrop-filter: blur(18px);
}

.tokyo-lang-dropdown-item {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  color: #343842;
  font-size: 0.88rem;
  font-weight: 700;
  text-align: left;
  transition: background-color 0.16s ease, color 0.16s ease;
}

.tokyo-lang-dropdown-item:hover,
.tokyo-lang-dropdown-item.is-active {
  background: #f4f5f7;
  color: #000;
}

.tokyo-lang-dropdown-code {
  display: inline-flex;
  min-width: 28px;
  justify-content: center;
  padding: 3px 8px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.06);
  font-size: 0.7rem;
  font-weight: 800;
  line-height: 1;
  text-transform: uppercase;
}

.tokyo-user-trigger {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  min-height: 42px;
  max-width: 220px;
  padding: 4px 11px 4px 5px;
  border: 1px solid #d9d9e0;
  border-radius: 999px;
  background: #fff;
  color: #111318;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.06);
}

.tokyo-user-trigger:hover {
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}

.tokyo-user-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 1px solid #d9d9e0;
  border-radius: 999px;
  background: #fff;
  overflow: hidden;
}

.tokyo-user-avatar img {
  width: 20px;
  height: 20px;
}

.tokyo-user-summary {
  display: flex;
  min-width: 0;
  flex-direction: column;
  align-items: flex-start;
  line-height: 1.05;
}

.tokyo-user-summary strong {
  max-width: 118px;
  overflow: hidden;
  color: #000;
  font-size: 0.9rem;
  font-weight: 800;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tokyo-user-summary small {
  margin-top: 3px;
  color: #6f747c;
  font-size: 0.68rem;
  font-weight: 700;
}

.tokyo-user-dropdown {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  z-index: 80;
  width: 210px;
  overflow: hidden;
  border: 1px solid #e0e1e6;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 18px 34px rgba(20, 24, 31, 0.16);
  backdrop-filter: blur(18px);
}

.tokyo-user-dropdown-head {
  display: grid;
  gap: 5px;
  padding: 14px 16px 12px;
  border-bottom: 1px solid #eef0f3;
}

.tokyo-user-dropdown-head span {
  overflow: hidden;
  color: #1c2024;
  font-size: 0.86rem;
  font-weight: 800;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tokyo-user-dropdown-head strong {
  color: #000;
  font-size: 1rem;
  font-weight: 900;
}

.tokyo-user-dropdown-item {
  display: flex;
  width: 100%;
  align-items: center;
  padding: 12px 16px;
  color: #343842;
  font-size: 0.88rem;
  font-weight: 700;
  text-align: left;
  transition: background-color 0.16s ease, color 0.16s ease;
}

.tokyo-user-dropdown-item:hover {
  background: #f4f5f7;
  color: #000;
}

.tokyo-user-dropdown-item.is-danger {
  border-top: 1px solid #eef0f3;
  color: #c03434;
}

.tokyo-mobile-drawer {
  background: rgba(255, 255, 255, 0.94);
  border-color: #e0e1e6;
  box-shadow: 0 12px 30px rgba(20, 24, 31, 0.12);
  backdrop-filter: blur(18px);
}

.tokyo-mobile-kicker {
  color: #6f747c;
}

.tokyo-mobile-link {
  color: #444950;
  transition: background-color 0.18s ease, color 0.18s ease;
}

.tokyo-mobile-link:hover,
.tokyo-mobile-link.router-link-active {
  background: #f5f5f7;
  color: #1c2024;
}

.tokyo-mobile-cart-badge {
  display: inline-flex;
  min-width: 20px;
  height: 20px;
  align-items: center;
  justify-content: center;
  padding: 0 6px;
  border-radius: 999px;
  background: #000;
  color: #fff;
  font-size: 0.66rem;
  font-weight: 900;
}

@media (max-width: 767px) {
  .tokyo-header {
    position: static;
    padding-top: 10px;
  }

  .tokyo-nav-wrap {
    width: calc(100% - 20px);
  }

  .tokyo-nav {
    flex-direction: column;
    align-items: stretch;
    gap: 0;
    border-radius: 28px;
    padding: 12px;
  }

  .tokyo-brand-wrap {
    width: 100%;
    gap: 10px;
  }

  .tokyo-brand {
    flex: 1 1 auto;
  }

  .tokyo-brand-mark {
    width: 42px;
    height: 42px;
    flex-basis: 42px;
  }

  .tokyo-nav-toggle {
    width: 52px;
    height: 52px;
    flex: 0 0 52px;
  }

  .tokyo-mobile-inline-menu {
    display: grid;
    gap: 12px;
    margin-top: 14px;
    padding-top: 14px;
    border-top: 1px solid #d9d9e0;
  }
}
</style>
