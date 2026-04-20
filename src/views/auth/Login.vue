<template>
  <div class="tokyo-auth-page theme-page">
    <main class="tokyo-auth-shell container mx-auto px-4">
      <section class="tokyo-auth-card theme-panel">
        <div class="tokyo-auth-brand-row">
          <router-link to="/" class="tokyo-auth-brand">
            <span class="tokyo-auth-brand-mark">
              <img
                v-if="appStore.config?.brand?.site_logo"
                :src="appStore.config?.brand?.site_logo"
                :alt="brandSiteName"
                class="tokyo-auth-brand-icon"
              />
              <span v-else class="tokyo-auth-brand-fallback">{{ brandSiteName.slice(0, 1).toUpperCase() }}</span>
            </span>
            <span class="tokyo-auth-brand-name">{{ brandSiteName }}</span>
          </router-link>

          <router-link to="/" class="tokyo-auth-home-link">
            {{ t('nav.home') }}
          </router-link>
        </div>

        <div class="tokyo-auth-switch" :class="{ 'tokyo-auth-switch-single': !registrationEnabled }">
          <span class="tokyo-auth-switch-item is-active">{{ t('auth.login.title') }}</span>
          <router-link
            v-if="registrationEnabled"
            to="/auth/register"
            class="tokyo-auth-switch-item"
          >
            {{ t('auth.register.title') }}
          </router-link>
        </div>

        <header class="tokyo-auth-header">
          <h1 class="tokyo-auth-title">{{ t('auth.login.title') }}</h1>
        </header>

        <form class="tokyo-auth-form" @submit.prevent="handleLogin">
          <div class="tokyo-auth-field">
            <label class="tokyo-auth-label">{{ t('auth.login.emailLabel') }}</label>
            <input
              v-model="email"
              type="email"
              required
              class="w-full form-input-lg"
              :class="{ 'ring-2 ring-red-400/50': formValidation.hasError('email') }"
              :placeholder="t('auth.login.emailPlaceholder')"
              @blur="formValidation.touchField('email', email)"
            />
            <p v-if="formValidation.hasError('email')" class="tokyo-auth-error">
              {{ formValidation.getError('email') }}
            </p>
          </div>

          <div class="tokyo-auth-field">
            <div class="tokyo-auth-label-row">
              <label class="tokyo-auth-label">{{ t('auth.login.passwordLabel') }}</label>
              <router-link
                v-if="emailVerificationEnabled"
                to="/auth/forgot"
                class="tokyo-auth-text-link"
              >
                {{ t('auth.login.forgot') }}
              </router-link>
            </div>

            <div class="relative">
              <input
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                required
                class="w-full form-input-lg pr-12"
                :class="{ 'ring-2 ring-red-400/50': formValidation.hasError('password') }"
                :placeholder="t('auth.login.passwordPlaceholder')"
                @blur="formValidation.touchField('password', password)"
              />
              <button
                type="button"
                class="tokyo-eye-button"
                @click="showPassword = !showPassword"
              >
                <svg v-if="showPassword" class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
                <svg v-else class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </button>
            </div>

            <p v-if="formValidation.hasError('password')" class="tokyo-auth-error">
              {{ formValidation.getError('password') }}
            </p>
          </div>

          <div v-if="loginCaptchaEnabled" class="tokyo-auth-field">
            <label class="tokyo-auth-label">{{ t('auth.common.captchaLabel') }}</label>
            <ImageCaptcha
              v-if="captchaProvider === 'image'"
              ref="imageCaptchaRef"
              v-model="captchaPayload"
              :disabled="userAuthStore.loading"
              @config-stale="handleCaptchaConfigStale"
            />
            <TurnstileCaptcha
              v-else-if="captchaProvider === 'turnstile'"
              ref="turnstileRef"
              v-model="turnstileToken"
              :site-key="turnstileSiteKey"
            />
          </div>

          <div class="tokyo-auth-meta">
            <label class="tokyo-auth-check">
              <input v-model="rememberMe" type="checkbox" class="h-4 w-4 theme-accent-checkbox" />
              <span>{{ t('auth.login.rememberMe') }}</span>
            </label>
          </div>

          <div v-if="info" class="rounded-2xl border theme-alert-success px-4 py-3 text-sm">
            {{ info }}
          </div>

          <div v-if="error" class="rounded-2xl border theme-alert-danger px-4 py-3 text-sm">
            {{ error }}
          </div>

          <button
            type="submit"
            :disabled="userAuthStore.loading"
            class="tokyo-submit-button"
          >
            {{ userAuthStore.loading ? t('auth.login.submitting') : t('auth.login.submit') }}
          </button>

          <div v-if="showTelegramWidget || showMiniAppLoginHint" class="tokyo-auth-extra">
            <div class="tokyo-auth-divider">
              <span>{{ t('auth.login.telegramOr') }}</span>
            </div>

            <div v-if="showTelegramWidget">
              <div class="tokyo-telegram-auth-action">
                <button
                  type="button"
                  class="tokyo-telegram-icon-button"
                  :aria-label="t('auth.login.telegramOr')"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="currentColor"
                      d="M21.2 4.4c.3-.1.7 0 .9.2.2.2.3.6.2.9l-3.1 14.7c-.1.6-.8.9-1.4.6l-4.7-2.8-2.4 2.3c-.4.4-1 .2-1.1-.4l-.3-4.2 8.6-7.8c.3-.3-.1-.8-.5-.5l-10.5 6.6-4.6-1.4c-.7-.2-.7-1.1 0-1.4l18.9-7.2z"
                    />
                  </svg>
                </button>
                <div ref="telegramWidgetRef" class="tokyo-telegram-widget" aria-hidden="true"></div>
              </div>
              <div v-if="showTelegramMiniAppEntry" class="mt-3">
                <button
                  type="button"
                  class="tokyo-secondary-button"
                  @click="openTelegramMiniAppEntry"
                >
                  {{ t('auth.login.telegramMiniAppEntryAction') }}
                </button>
              </div>
            </div>

            <p v-else class="tokyo-auth-help">
              {{ attemptingMiniAppLogin ? t('auth.login.telegramMiniAppLoggingIn') : t('auth.login.telegramMiniAppHint') }}
            </p>
          </div>

        </form>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserAuthStore } from '../../stores/userAuth'
import { useI18n } from 'vue-i18n'
import { debounceAsync } from '../../utils/debounce'
import { useAppStore } from '../../stores/app'
import { useTelegramMiniAppStore } from '../../stores/telegramMiniApp'
import { buildTelegramMiniAppEntryLink, isTelegramUrlEnvironment, openTelegramCompatibleLink } from '../../utils/telegramMiniApp'
import type { CaptchaPayload, TelegramAuthPayload } from '../../api'
import ImageCaptcha from '../../components/captcha/ImageCaptcha.vue'
import TurnstileCaptcha from '../../components/captcha/TurnstileCaptcha.vue'
import { useFormValidation } from '../../composables/useFormValidation'

const router = useRouter()
const route = useRoute()
const userAuthStore = useUserAuthStore()
const appStore = useAppStore()
const telegramMiniAppStore = useTelegramMiniAppStore()
const { t } = useI18n()

const brandSiteName = computed(() => {
  const siteName = String(appStore.config?.brand?.site_name || '').trim()
  return siteName !== '' ? siteName : '86'
})

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const rememberMe = ref(true)

const formValidation = useFormValidation(['email', 'password'])
formValidation.addRule('email', formValidation.requiredRule())
formValidation.addRule('email', formValidation.emailRule())
formValidation.addRule('password', formValidation.requiredRule())

const error = ref('')
const info = ref('')
const captchaPayload = ref<CaptchaPayload>({})
const turnstileToken = ref('')
const imageCaptchaRef = ref<InstanceType<typeof ImageCaptcha> | null>(null)
const turnstileRef = ref<InstanceType<typeof TurnstileCaptcha> | null>(null)
const telegramWidgetRef = ref<HTMLDivElement | null>(null)

const captchaConfig = computed(() => appStore.config?.captcha || null)
const captchaProvider = computed(() => String(captchaConfig.value?.provider || 'none'))
const loginCaptchaEnabled = computed(() => !!captchaConfig.value?.scenes?.login && captchaProvider.value !== 'none')
const turnstileSiteKey = computed(() => String(captchaConfig.value?.turnstile?.site_key || ''))
const telegramConfig = computed(() => appStore.config?.telegram_auth || null)
const telegramBotUsername = computed(() => String(telegramConfig.value?.bot_username || '').trim())
const telegramMiniAppURL = computed(() => String(telegramConfig.value?.mini_app_url || '').trim())
const telegramEnabled = computed(() => !!telegramConfig.value?.enabled && telegramBotUsername.value !== '')
const registrationEnabled = computed(() => appStore.config?.registration_enabled !== false)
const emailVerificationEnabled = computed(() => appStore.config?.email_verification_enabled !== false)
const isTelegramMiniApp = computed(() => telegramMiniAppStore.isMiniApp && telegramMiniAppStore.isReady)
const miniAppInitData = computed(() => String(telegramMiniAppStore.initData || '').trim())
const showTelegramWidget = computed(() => telegramEnabled.value && !isTelegramMiniApp.value)
const showMiniAppLoginHint = computed(() => isTelegramMiniApp.value)
const telegramMiniAppEntryLink = computed(() => buildTelegramMiniAppEntryLink(telegramBotUsername.value, telegramMiniAppURL.value))
const isTelegramUrlEnv = isTelegramUrlEnvironment()
const showTelegramMiniAppEntry = computed(() => !isTelegramMiniApp.value && isTelegramUrlEnv && telegramMiniAppEntryLink.value !== '')
const telegramCallbackName = '__dujiaoUserTelegramLogin'
const miniAppLoginAttempted = ref(false)
const attemptingMiniAppLogin = ref(false)

const getCaptchaPayload = (): CaptchaPayload | undefined => {
  if (!loginCaptchaEnabled.value) return undefined
  if (captchaProvider.value === 'image') {
    return {
      captcha_id: captchaPayload.value.captcha_id || '',
      captcha_code: captchaPayload.value.captcha_code || '',
    }
  }
  if (captchaProvider.value === 'turnstile') {
    return {
      turnstile_token: turnstileToken.value,
    }
  }
  return undefined
}

const handleCaptchaConfigStale = async () => {
  await appStore.loadConfig(true)
  captchaPayload.value = {}
  turnstileToken.value = ''
}

const redirectAfterLogin = () => {
  const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/me/orders'
  return router.push(redirect)
}

const openTelegramMiniAppEntry = () => {
  if (telegramMiniAppEntryLink.value === '') return
  openTelegramCompatibleLink(telegramMiniAppEntryLink.value)
}

const performLogin = async () => {
  error.value = ''
  if (!email.value || !password.value) return

  if (loginCaptchaEnabled.value && captchaProvider.value === 'image') {
    if (!captchaPayload.value.captcha_id || !captchaPayload.value.captcha_code) {
      error.value = t('auth.common.captchaRequired')
      return
    }
  }

  if (loginCaptchaEnabled.value && captchaProvider.value === 'turnstile') {
    if (!turnstileToken.value) {
      error.value = t('auth.common.captchaRequired')
      return
    }
  }

  try {
    await userAuthStore.login({
      email: email.value,
      password: password.value,
      remember_me: rememberMe.value,
      captcha_payload: getCaptchaPayload(),
    })
    await redirectAfterLogin()
  } catch (err: any) {
    error.value = err.message || t('auth.login.error')
    if (captchaProvider.value === 'image') imageCaptchaRef.value?.refresh()
    if (captchaProvider.value === 'turnstile') {
      turnstileRef.value?.reset()
      turnstileToken.value = ''
    }
  }
}

const handleLogin = debounceAsync(performLogin, 200)

const buildTelegramPayload = (raw: any): TelegramAuthPayload | null => {
  const id = Number(raw?.id)
  const authDate = Number(raw?.auth_date)
  const hash = String(raw?.hash || '').trim()
  if (!Number.isFinite(id) || id <= 0 || !Number.isFinite(authDate) || authDate <= 0 || hash === '') {
    return null
  }
  return {
    id,
    first_name: String(raw?.first_name || '').trim(),
    last_name: String(raw?.last_name || '').trim(),
    username: String(raw?.username || '').trim(),
    photo_url: String(raw?.photo_url || '').trim(),
    auth_date: authDate,
    hash,
  }
}

const handleTelegramAuth = async (raw: any) => {
  error.value = ''
  const payload = buildTelegramPayload(raw)
  if (!payload) {
    error.value = t('auth.login.telegramInvalidPayload')
    return
  }
  try {
    await userAuthStore.telegramLogin(payload)
    await redirectAfterLogin()
  } catch (err: any) {
    error.value = err.message || t('auth.login.telegramLoginFailed')
  }
}

const tryTelegramMiniAppLogin = async () => {
  if (!isTelegramMiniApp.value || miniAppInitData.value === '' || miniAppLoginAttempted.value || attemptingMiniAppLogin.value) {
    return
  }

  miniAppLoginAttempted.value = true
  attemptingMiniAppLogin.value = true
  error.value = ''

  try {
    await userAuthStore.telegramMiniAppLogin(miniAppInitData.value)
    await redirectAfterLogin()
  } catch (err: any) {
    error.value = err.message || t('auth.login.telegramLoginFailed')
  } finally {
    attemptingMiniAppLogin.value = false
  }
}

const clearTelegramWidget = () => {
  if (telegramWidgetRef.value) telegramWidgetRef.value.innerHTML = ''
}

const renderTelegramWidget = () => {
  if (!showTelegramWidget.value || !telegramWidgetRef.value) {
    clearTelegramWidget()
    return
  }
  clearTelegramWidget()
  const script = document.createElement('script')
  script.async = true
  script.src = 'https://telegram.org/js/telegram-widget.js?22'
  script.setAttribute('data-telegram-login', telegramBotUsername.value)
  script.setAttribute('data-size', 'large')
  script.setAttribute('data-userpic', 'false')
  script.setAttribute('data-request-access', 'write')
  script.setAttribute('data-onauth', `${telegramCallbackName}(user)`)
  script.onerror = () => {
    error.value = t('auth.login.telegramWidgetLoadFailed')
  }
  telegramWidgetRef.value.appendChild(script)
}

onMounted(async () => {
  await appStore.loadConfig(true)
  const win = window as Window & Record<string, any>
  win[telegramCallbackName] = handleTelegramAuth
  renderTelegramWidget()

  const reason = typeof route.query.reason === 'string' ? route.query.reason : ''
  if (reason === 'password_changed') {
    info.value = t('auth.login.passwordChangedTip')
    const nextQuery = { ...route.query }
    delete nextQuery.reason
    router.replace({ path: route.path, query: nextQuery })
  }

  await tryTelegramMiniAppLogin()
})

watch([showTelegramWidget, telegramBotUsername], () => {
  renderTelegramWidget()
})

watch([isTelegramMiniApp, miniAppInitData], () => {
  void tryTelegramMiniAppLogin()
})

onUnmounted(() => {
  const win = window as Window & Record<string, any>
  delete win[telegramCallbackName]
  clearTelegramWidget()
})
</script>

<style scoped>
.tokyo-auth-page {
  min-height: 100vh;
  padding: 28px 0 40px;
}

.tokyo-auth-shell {
  min-height: calc(100vh - 68px);
  max-width: 640px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tokyo-auth-card {
  width: 100%;
  max-width: 520px;
  padding: 30px;
  border-radius: 30px;
}

.tokyo-auth-brand-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}

.tokyo-auth-brand {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  color: inherit;
  text-decoration: none;
}

.tokyo-auth-brand-mark {
  width: 44px;
  height: 44px;
  border-radius: 999px;
  border: 1px solid rgba(15, 23, 42, 0.1);
  background: rgba(255, 255, 255, 0.92);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.tokyo-auth-brand-icon {
  width: 24px;
  height: 24px;
  object-fit: contain;
}

.tokyo-auth-brand-fallback {
  font-size: 1rem;
  font-weight: 800;
}

.tokyo-auth-brand-name {
  font-size: 1.125rem;
  font-weight: 800;
  color: var(--theme-text-primary);
}

.tokyo-auth-home-link,
.tokyo-auth-switch-item,
.tokyo-secondary-button,
.tokyo-code-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0 16px;
  border-radius: 999px;
  border: 1px solid rgba(15, 23, 42, 0.1);
  background: rgba(255, 255, 255, 0.96);
  color: var(--theme-text-primary);
  font-size: 0.9rem;
  font-weight: 700;
  text-decoration: none;
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
}

.tokyo-auth-home-link:hover,
.tokyo-auth-switch-item:hover,
.tokyo-secondary-button:hover,
.tokyo-code-button:hover:not(:disabled) {
  border-color: rgba(15, 23, 42, 0.18);
  transform: translateY(-1px);
}

.tokyo-auth-switch {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  padding: 7px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.04);
  margin-bottom: 24px;
}

.tokyo-auth-switch-single {
  grid-template-columns: 1fr;
}

.tokyo-auth-switch-item {
  min-height: 46px;
  background: transparent;
  border-color: transparent;
}

.tokyo-auth-switch-item.is-active {
  background: #111;
  color: #fff;
  border-color: #111;
}

.tokyo-auth-header {
  margin-bottom: 22px;
}

.tokyo-auth-title {
  margin: 0;
  font-size: clamp(2rem, 4vw, 2.8rem);
  line-height: 1;
  font-weight: 900;
  color: var(--theme-text-primary);
}

.tokyo-auth-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.tokyo-auth-field {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.tokyo-auth-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.tokyo-auth-label {
  font-size: 0.86rem;
  font-weight: 700;
  color: var(--theme-text-primary);
}

.tokyo-auth-text-link {
  color: #111;
  font-size: 0.86rem;
  font-weight: 700;
  text-decoration: none;
}

.tokyo-auth-text-link:hover {
  text-decoration: underline;
}

.tokyo-eye-button {
  position: absolute;
  top: 50%;
  right: 14px;
  transform: translateY(-50%);
  width: 30px;
  height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--theme-text-muted);
}

.tokyo-auth-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 0.88rem;
}

.tokyo-auth-check {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: var(--theme-text-secondary);
}

.tokyo-submit-button {
  width: 100%;
  min-height: 54px;
  border-radius: 18px;
  border: 1px solid #111;
  background: #111;
  color: #fff;
  font-size: 0.98rem;
  font-weight: 800;
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.tokyo-submit-button:hover:not(:disabled) {
  transform: translateY(-1px);
}

.tokyo-submit-button:disabled,
.tokyo-code-button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.tokyo-auth-extra {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 4px;
}

.tokyo-auth-divider {
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--theme-text-muted);
  font-size: 0.78rem;
  font-weight: 700;
}

.tokyo-auth-divider::before,
.tokyo-auth-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: rgba(15, 23, 42, 0.08);
}

.tokyo-auth-help {
  font-size: 0.82rem;
  line-height: 1.6;
  color: var(--theme-text-secondary);
  text-align: center;
}

.tokyo-telegram-widget {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.tokyo-telegram-widget :deep(iframe) {
  width: 236px;
  height: 50px;
  border-radius: 999px;
  overflow: hidden;
  opacity: 0.01;
  transform: translateX(92px);
  cursor: pointer;
}

.tokyo-telegram-auth-action {
  position: relative;
  width: 56px;
  height: 56px;
  margin: 0 auto;
}

.tokyo-telegram-icon-button {
  width: 56px;
  height: 56px;
  border-radius: 999px;
  border: 1px solid #111;
  background: #111;
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 12px 24px rgba(15, 23, 42, 0.14);
  transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;
}

.tokyo-telegram-icon-button svg {
  width: 20px;
  height: 20px;
}

.tokyo-telegram-auth-action:hover .tokyo-telegram-icon-button {
  transform: translateY(-1px);
  box-shadow: 0 16px 28px rgba(15, 23, 42, 0.18);
}

.tokyo-auth-error {
  font-size: 0.8rem;
  color: #dc2626;
}

@media (max-width: 767px) {
  .tokyo-auth-page {
    padding: 20px 0 28px;
  }

  .tokyo-auth-shell {
    min-height: auto;
    align-items: flex-start;
  }

  .tokyo-auth-card {
    padding: 22px;
    border-radius: 24px;
  }

  .tokyo-auth-brand-row,
  .tokyo-auth-label-row,
  .tokyo-auth-meta {
    flex-direction: column;
    align-items: stretch;
  }

  .tokyo-auth-home-link,
  .tokyo-secondary-button {
    width: 100%;
  }
}
</style>
