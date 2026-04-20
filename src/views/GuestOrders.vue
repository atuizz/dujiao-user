<template>
  <div class="guest-orders-page min-h-screen theme-page pt-24 pb-16">
    <div class="tokyo-page-shell container mx-auto px-4">
      <div class="guest-orders-head mb-8">
        <h1 class="mb-2 flex items-center gap-3 text-3xl font-black theme-text-primary">
          <svg class="h-8 w-8 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
          </svg>
          {{ t('guestOrders.title') }}
        </h1>
        <p class="text-sm theme-text-muted">{{ lookupSubtitle }}</p>
      </div>

      <div class="guest-orders-search mb-8 rounded-2xl p-6 theme-panel">
        <div
          v-if="hasSavedLookup"
          class="mb-4 flex flex-col gap-3 rounded-xl border px-4 py-3 text-xs theme-surface-soft theme-text-muted md:flex-row md:items-center md:justify-between"
        >
          <span>{{ t('guestOrders.savedHint', { query: savedLookup.query || '-' }) }}</span>
          <button
            type="button"
            class="text-xs underline decoration-gray-300 theme-link-muted dark:decoration-white/20"
            @click="clearSaved"
          >
            {{ t('guestOrders.clearSaved') }}
          </button>
        </div>

        <div class="grid grid-cols-1 gap-4 md:grid-cols-[1fr_auto]">
          <input
            v-model="queryText"
            type="text"
            class="form-input-lg"
            :placeholder="queryPlaceholder"
          />
          <button
            class="inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 font-bold transition-colors theme-btn-primary disabled:opacity-50"
            :disabled="loading"
            @click="handleSearch"
          >
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            {{ loading ? t('guestOrders.searching') : t('guestOrders.search') }}
          </button>
        </div>

        <p class="mt-3 text-xs theme-text-muted">{{ lookupTip }}</p>

        <div v-if="error" class="mt-4 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
          {{ error }}
        </div>
      </div>

      <div
        v-if="orders.length === 0 && !loading"
        class="rounded-2xl p-12 text-center theme-panel"
      >
        <svg class="mx-auto mb-4 h-16 w-16 opacity-40 theme-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        <p class="theme-text-muted">{{ emptyMessage }}</p>
      </div>

      <div v-else class="guest-orders-list space-y-4">
        <div
          v-for="order in orders"
          :key="order.order_no"
          class="guest-orders-row flex flex-col gap-4 rounded-2xl p-6 theme-panel md:flex-row md:items-center md:justify-between"
        >
          <div>
            <div class="text-xs uppercase tracking-wider theme-text-muted">{{ t('orders.orderNo') }}：{{ order.order_no }}</div>
            <div class="mt-1 text-lg font-bold theme-text-primary">{{ formatMoney(order.total_amount, order.currency) }}</div>
            <div v-if="hasDiscount(order)" class="mt-1 text-xs theme-text-muted">
              <span v-if="hasDiscountAmount(order.discount_amount)">
                {{ t('orderDetail.couponDiscountLabel') }}：{{ formatMoney(order.discount_amount, order.currency) }}
              </span>
              <span v-if="hasDiscountAmount(order.promotion_discount_amount)" class="ml-2">
                {{ t('orderDetail.promotionDiscountLabel') }}：{{ formatMoney(order.promotion_discount_amount, order.currency) }}
              </span>
            </div>
            <div class="mt-1 text-xs theme-text-muted">{{ formatDate(order.created_at) }}</div>
          </div>
          <div class="guest-orders-actions flex items-center gap-3">
            <span class="theme-badge px-3 py-1 text-xs font-medium" :class="statusClass(order.status)">
              {{ statusLabel(order.status) }}
            </span>
            <router-link
              :to="{ path: `/guest/orders/${order.order_no}`, query: queryEmail ? { email: queryEmail } : {} }"
              class="inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm theme-btn-secondary"
            >
              <svg class="h-4 w-4 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              {{ t('guestOrders.viewDetails') }}
            </router-link>
            <router-link
              v-if="order.status === 'pending_payment'"
              :to="`/pay?guest=1&order_no=${order.order_no}`"
              class="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold theme-btn-primary"
            >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
              {{ t('guestOrders.payNow') }}
            </router-link>
          </div>
        </div>
      </div>

      <div v-if="pagination.total_page > 1" class="mt-10 flex items-center justify-center gap-4">
        <button
          class="inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm theme-btn-secondary disabled:opacity-40"
          :disabled="pagination.page <= 1"
          @click="changePage(pagination.page - 1)"
        >
          <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
          {{ t('guestOrders.prevPage') }}
        </button>
        <span class="text-sm theme-text-muted">{{ t('guestOrders.pageInfo', { page: pagination.page, total: pagination.total_page }) }}</span>
        <button
          class="inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm theme-btn-secondary disabled:opacity-40"
          :disabled="pagination.page >= pagination.total_page"
          @click="changePage(pagination.page + 1)"
        >
          {{ t('guestOrders.nextPage') }}
          <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { guestOrderAPI } from '../api'
import { useAppStore } from '../stores/app'
import { debounceAsync } from '../utils/debounce'
import { amountToCents } from '../utils/money'
import { orderStatusClass, orderStatusLabel } from '../utils/status'

type GuestOrderLookupMode = 'order_no' | 'email_or_order_no'

const savedLookup = ref<{ query: string }>({ query: '' })
const queryText = ref('')
const loading = ref(false)
const error = ref('')
const orders = ref<any[]>([])
const pagination = ref({
  page: 1,
  page_size: 20,
  total: 0,
  total_page: 1,
})

const { t } = useI18n()
const appStore = useAppStore()

const normalizeGuestOrderLookupMode = (raw: unknown): GuestOrderLookupMode => {
  return raw === 'order_no' ? 'order_no' : 'email_or_order_no'
}

const parseStoredPayload = (key: string): Record<string, any> => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

const isEmailQuery = (query: string) => query.includes('@')

const guestOrderLookupMode = computed<GuestOrderLookupMode>(() => {
  return normalizeGuestOrderLookupMode(appStore.config?.guest_order_lookup_mode)
})

const emailLookupEnabled = computed(() => guestOrderLookupMode.value === 'email_or_order_no')
const lookupSubtitle = computed(() => t(emailLookupEnabled.value ? 'guestOrders.subtitleOrderNoOrEmail' : 'guestOrders.subtitleOrderNoOnly'))
const queryPlaceholder = computed(() => t(emailLookupEnabled.value ? 'guestOrders.queryPlaceholderOrderNoOrEmail' : 'guestOrders.queryPlaceholderOrderNo'))
const lookupTip = computed(() => t(emailLookupEnabled.value ? 'guestOrders.tipOrderNoOrEmail' : 'guestOrders.tipOrderNoOnly'))
const missingQueryMessage = computed(() => t(emailLookupEnabled.value ? 'guestOrders.errors.missingOrderNoOrEmail' : 'guestOrders.errors.missingOrderNo'))

const hasSavedLookup = computed(() => Boolean(savedLookup.value.query))
const queryEmail = computed(() => {
  const query = queryText.value.trim()
  return emailLookupEnabled.value && isEmailQuery(query) ? query : ''
})

const persistLookup = () => {
  const payload = { query: queryText.value.trim() }
  localStorage.setItem('guest_order_lookup', JSON.stringify(payload))
  savedLookup.value = payload
}

const resetResults = () => {
  orders.value = []
  pagination.value = {
    page: 1,
    page_size: 20,
    total: 0,
    total_page: 1,
  }
}

const clearSaved = () => {
  localStorage.removeItem('guest_order_lookup')
  savedLookup.value = { query: '' }
  queryText.value = ''
  resetResults()
  error.value = ''
}

const loadSavedAuth = () => {
  const lookup = parseStoredPayload('guest_order_lookup')
  const legacyAuth = parseStoredPayload('guest_order_auth')
  const query = String(lookup.query || legacyAuth.email || '').trim()

  if (!emailLookupEnabled.value && isEmailQuery(query)) {
    localStorage.removeItem('guest_order_lookup')
    savedLookup.value = { query: '' }
    queryText.value = ''
    return
  }

  savedLookup.value = { query }
  queryText.value = query
}

const getValidatedQuery = () => {
  const query = queryText.value.trim()
  if (!query) {
    error.value = missingQueryMessage.value
    return ''
  }
  if (isEmailQuery(query) && !emailLookupEnabled.value) {
    error.value = t('guestOrders.errors.emailLookupDisabled')
    return ''
  }
  return query
}

const handleSearch = async () => {
  error.value = ''
  if (!getValidatedQuery()) {
    return
  }
  persistLookup()
  await debouncedLoadOrders(1)
}

const loadOrders = async (page: number) => {
  error.value = ''
  const query = getValidatedQuery()
  if (!query) {
    resetResults()
    return
  }

  loading.value = true
  try {
    const params: Record<string, any> = {
      page,
      page_size: pagination.value.page_size,
    }
    if (isEmailQuery(query)) {
      params.email = query
    } else {
      params.order_no = query
    }
    const response = await guestOrderAPI.list(params)
    orders.value = response.data.data || []
    pagination.value = response.data.pagination || pagination.value
    if (orders.value.length === 0) {
      error.value = t('guestOrders.errors.notFound')
    }
  } catch (err: any) {
    resetResults()
    error.value = err.message || t('guestOrders.errors.searchFailed')
  } finally {
    loading.value = false
  }
}

const debouncedLoadOrders = debounceAsync(loadOrders, 300)

const emptyMessage = computed(() => {
  if (queryText.value.trim()) {
    return t('guestOrders.emptyOrderNo')
  }
  return t(emailLookupEnabled.value ? 'guestOrders.emptyHintOrderNoOrEmail' : 'guestOrders.emptyHintOrderNo')
})

const changePage = (page: number) => {
  if (page < 1 || page > pagination.value.total_page) return
  debouncedLoadOrders(page)
}

const statusLabel = (status: string) => orderStatusLabel(t, status)
const statusClass = (status: string) => orderStatusClass(status)

const formatMoney = (amount?: string, currency?: string) => {
  if (amount === null || amount === undefined || amount === '') return '-'
  if (currency === null || currency === undefined || currency === '') {
    return String(amount)
  }
  return `${amount} ${currency}`
}

const hasDiscountAmount = (amount?: string) => {
  if (amount === null || amount === undefined || amount === '') return false
  const valueCents = amountToCents(amount)
  return valueCents !== null && valueCents > 0
}

const hasDiscount = (order: any) => {
  if (!order) return false
  return hasDiscountAmount(order.discount_amount) || hasDiscountAmount(order.promotion_discount_amount)
}

const formatDate = (raw?: string) => {
  if (!raw) return ''
  const date = new Date(raw)
  if (Number.isNaN(date.getTime())) return raw
  return date.toLocaleString()
}

onMounted(() => {
  loadSavedAuth()
  if (hasSavedLookup.value) {
    debouncedLoadOrders(1)
  }
})

onUnmounted(() => {
  debouncedLoadOrders.cancel()
})
</script>
