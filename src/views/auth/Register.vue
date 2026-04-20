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

        <div class="tokyo-auth-switch">
          <router-link to="/auth/login" class="tokyo-auth-switch-item">
            {{ t('auth.login.title') }}
          </router-link>
          <span class="tokyo-auth-switch-item is-active">{{ t('auth.register.title') }}</span>
        </div>

        <header class="tokyo-auth-header">
          <h1 class="tokyo-auth-title">{{ t('auth.register.title') }}</h1>
        </header>

        <div v-if="!registrationEnabled" class="tokyo-auth-disabled">
          <p class="tokyo-auth-disabled-title">{{ t('auth.register.registrationDisabled') }}</p>
          <router-link to="/auth/login" class="tokyo-auth-text-link">
            {{ t('auth.login.title') }}
          </router-link>
        </div>

        <form v-else class="tokyo-auth-form" @submit.prevent="handleRegister">
          <div class="tokyo-auth-field">
            <label class="tokyo-auth-label">{{ t('auth.register.emailLabel') }}</label>
            <input
              v-model="email"
              type="email"
              required
              class="w-full form-input-lg"
              :class="{ 'ring-2 ring-red-400/50': formValidation.hasError('email') }"
              :placeholder="t('auth.register.emailPlaceholder')"
              @blur="formValidation.touchField('email', email)"
            />
            <p v-if="formValidation.hasError('email')" class="tokyo-auth-error">
              {{ formValidation.getError('email') }}
            </p>
          </div>

          <div class="tokyo-auth-field">
            <label class="tokyo-auth-label">{{ t('auth.register.passwordLabel') }}</label>
            <div class="relative">
              <input
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                required
                class="w-full form-input-lg pr-12"
                :class="{ 'ring-2 ring-red-400/50': formValidation.hasError('password') }"
                :placeholder="t('auth.register.passwordPlaceholder')"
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

            <div v-if="password && !formValidation.hasError('password')" class="tokyo-password-strength">
              <div class="flex flex-1 gap-1">
                <div class="h-1 flex-1 rounded-full transition-colors" :class="passwordStrength === 'weak' ? 'bg-red-400' : passwordStrength === 'medium' ? 'bg-yellow-400' : 'bg-green-400'" />
                <div class="h-1 flex-1 rounded-full transition-colors" :class="passwordStrength === 'medium' ? 'bg-yellow-400' : passwordStrength === 'strong' ? 'bg-green-400' : 'bg-gray-200 dark:bg-gray-700'" />
                <div class="h-1 flex-1 rounded-full transition-colors" :class="passwordStrength === 'strong' ? 'bg-green-400' : 'bg-gray-200 dark:bg-gray-700'" />
              </div>
              <span
                class="text-[11px] font-medium"
                :class="passwordStrength === 'weak' ? 'text-red-500' : passwordStrength === 'medium' ? 'text-yellow-500' : 'text-green-500'"
              >
                {{ t(`formValidation.passwordStrength.${passwordStrength}`) }}
              </span>
            </div>
          </div>

          <div v-if="emailVerificationEnabled && sendCodeCaptchaEnabled" class="tokyo-auth-field">
            <label class="tokyo-auth-label">{{ t('auth.common.captchaLabel') }}</label>
            <ImageCaptcha
              v-if="captchaProvider === 'image'"
              ref="imageCaptchaRef"
              v-model="captchaPayload"
              :disabled="sending || countdown > 0"
              @config-stale="handleCaptchaConfigStale"
            />
            <TurnstileCaptcha
              v-else-if="captchaProvider === 'turnstile'"
              ref="turnstileRef"
              v-model="turnstileToken"
              :site-key="turnstileSiteKey"
            />
          </div>

          <div v-if="emailVerificationEnabled" class="tokyo-auth-field">
            <label class="tokyo-auth-label">{{ t('auth.register.codeLabel') }}</label>
            <div class="tokyo-code-row">
              <input
                v-model="code"
                type="text"
                required
                class="min-w-0 flex-1 form-input-lg"
                :placeholder="t('auth.register.codePlaceholder')"
              />
              <button
                type="button"
                @click="handleSendCode"
                :disabled="sending || countdown > 0"
                class="tokyo-code-button"
              >
                {{ countdown > 0 ? t('auth.common.countdown', { seconds: countdown }) : t('auth.common.sendCode') }}
              </button>
            </div>
          </div>

          <label class="tokyo-agreement">
            <input
              v-model="agreed"
              type="checkbox"
              class="mt-0.5 h-4 w-4 rounded border-gray-300 theme-accent-checkbox dark:border-white/20 dark:bg-black/20"
            />
            <span class="leading-6">
              {{ t('auth.register.agreementPrefix') }}
              <router-link to="/privacy" target="_blank" rel="noopener noreferrer" class="tokyo-auth-text-link">
                {{ t('footer.privacy') }}
              </router-link>
              {{ t('auth.register.agreementAnd') }}
              <router-link to="/terms" target="_blank" rel="noopener noreferrer" class="tokyo-auth-text-link">
                {{ t('footer.terms') }}
              </router-link>
            </span>
          </label>

          <div v-if="error" class="rounded-2xl border theme-alert-danger px-4 py-3 text-sm">
            {{ error }}
          </div>

          <button
            type="submit"
            :disabled="userAuthStore.loading || !agreed"
            class="tokyo-submit-button"
          >
            {{ userAuthStore.loading ? t('auth.register.creating') : t('auth.register.create') }}
          </button>

          <div class="tokyo-auth-footer">
            <span class="tokyo-auth-footer-text">{{ t('auth.login.title') }}</span>
            <router-link to="/auth/login" class="tokyo-auth-text-link">
              {{ t('auth.login.submit') }}
            </router-link>
          </div>
        </form>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserAuthStore } from '../../stores/userAuth'
import { useI18n } from 'vue-i18n'
import { debounceAsync } from '../../utils/debounce'
import { useAppStore } from '../../stores/app'
import type { CaptchaPayload } from '../../api'
import ImageCaptcha from '../../components/captcha/ImageCaptcha.vue'
import TurnstileCaptcha from '../../components/captcha/TurnstileCaptcha.vue'
import { useFormValidation, getPasswordStrength } from '../../composables/useFormValidation'

const router = useRouter()
const userAuthStore = useUserAuthStore()
const appStore = useAppStore()
const { t } = useI18n()

const brandSiteName = computed(() => {
  const siteName = String(appStore.config?.brand?.site_name || '').trim()
  return siteName !== '' ? siteName : '86'
})

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const code = ref('')
const agreed = ref(false)

const formValidation = useFormValidation(['email', 'password'])
formValidation.addRule('email', formValidation.requiredRule())
formValidation.addRule('email', formValidation.emailRule())
formValidation.addRule('password', formValidation.requiredRule())
formValidation.addRule('password', formValidation.minLengthRule(6))

const passwordStrength = computed(() => getPasswordStrength(password.value))
const error = ref('')
const sending = ref(false)
const countdown = ref(0)
const captchaPayload = ref<CaptchaPayload>({})
const turnstileToken = ref('')
const imageCaptchaRef = ref<InstanceType<typeof ImageCaptcha> | null>(null)
const turnstileRef = ref<InstanceType<typeof TurnstileCaptcha> | null>(null)
let timer: number | undefined

const captchaConfig = computed(() => appStore.config?.captcha || null)
const captchaProvider = computed(() => String(captchaConfig.value?.provider || 'none'))
const sendCodeCaptchaEnabled = computed(() => !!captchaConfig.value?.scenes?.register_send_code && captchaProvider.value !== 'none')
const turnstileSiteKey = computed(() => String(captchaConfig.value?.turnstile?.site_key || ''))
const registrationEnabled = computed(() => appStore.config?.registration_enabled !== false)
const emailVerificationEnabled = computed(() => appStore.config?.email_verification_enabled !== false)

const startCountdown = () => {
  countdown.value = 60
  timer = window.setInterval(() => {
    countdown.value -= 1
    if (countdown.value <= 0 && timer) {
      clearInterval(timer)
      timer = undefined
    }
  }, 1000)
}

const getCaptchaPayload = (): CaptchaPayload | undefined => {
  if (!sendCodeCaptchaEnabled.value) return undefined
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

const performSendCode = async () => {
  error.value = ''
  if (!email.value) {
    error.value = t('auth.register.errors.emailRequired')
    return
  }
  if (countdown.value > 0) return

  if (sendCodeCaptchaEnabled.value && captchaProvider.value === 'image') {
    if (!captchaPayload.value.captcha_id || !captchaPayload.value.captcha_code) {
      error.value = t('auth.common.captchaRequired')
      return
    }
  }
  if (sendCodeCaptchaEnabled.value && captchaProvider.value === 'turnstile') {
    if (!turnstileToken.value) {
      error.value = t('auth.common.captchaRequired')
      return
    }
  }

  sending.value = true
  try {
    await userAuthStore.sendVerifyCode({
      email: email.value,
      purpose: 'register',
      captcha_payload: getCaptchaPayload(),
    })
    startCountdown()
  } catch (err: any) {
    error.value = err.message || t('auth.register.errors.sendCodeFailed')
    if (captchaProvider.value === 'image') imageCaptchaRef.value?.refresh()
    if (captchaProvider.value === 'turnstile') {
      turnstileRef.value?.reset()
      turnstileToken.value = ''
    }
  } finally {
    sending.value = false
  }
}

const performRegister = async () => {
  error.value = ''
  if (!email.value || !password.value) return
  if (emailVerificationEnabled.value && !code.value) return
  if (!agreed.value) {
    error.value = t('auth.register.errors.agreementRequired')
    return
  }

  try {
    await userAuthStore.register({
      email: email.value,
      password: password.value,
      code: emailVerificationEnabled.value ? code.value : '',
      agreement_accepted: agreed.value,
    })
    router.push('/me/orders')
  } catch (err: any) {
    error.value = err.message || t('auth.register.errors.registerFailed')
  }
}

const handleSendCode = debounceAsync(performSendCode, 200)
const handleRegister = debounceAsync(performRegister, 200)

onMounted(async () => {
  await appStore.loadConfig(true)
})

onBeforeUnmount(() => {
  if (timer) {
    clearInterval(timer)
    timer = undefined
  }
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

.tokyo-password-strength {
  display: flex;
  align-items: center;
  gap: 10px;
}

.tokyo-code-row {
  display: flex;
  gap: 10px;
}

.tokyo-code-button {
  flex-shrink: 0;
  min-width: 132px;
}

.tokyo-agreement {
  display: flex;
  gap: 12px;
  font-size: 0.88rem;
  color: var(--theme-text-secondary);
}

.tokyo-auth-disabled {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 20px;
  border-radius: 22px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(15, 23, 42, 0.03);
}

.tokyo-auth-disabled-title {
  margin: 0;
  font-weight: 700;
  color: var(--theme-text-primary);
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

.tokyo-auth-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 0.88rem;
  padding-top: 4px;
}

.tokyo-auth-footer-text {
  color: var(--theme-text-secondary);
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
  .tokyo-auth-footer {
    flex-direction: column;
    align-items: stretch;
  }

  .tokyo-auth-home-link,
  .tokyo-code-button {
    width: 100%;
  }

  .tokyo-code-row,
  .tokyo-agreement {
    flex-direction: column;
  }
}
</style>
