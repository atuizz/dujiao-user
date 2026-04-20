import { defineStore } from 'pinia'
import { ref } from 'vue'
import { configAPI } from '../api'
import { applyCustomScripts } from '../utils/customScripts'
import { useHead } from '@unhead/vue'

const TEMPLATE_MODE_STORAGE_KEY = 'dujiao_template_mode'
const VALID_TEMPLATE_MODES = new Set(['card', 'list', 'tokyo'])

const readCachedTemplateMode = () => {
    const cached = localStorage.getItem(TEMPLATE_MODE_STORAGE_KEY)
    return cached && VALID_TEMPLATE_MODES.has(cached) ? cached : null
}

const cacheTemplateMode = (templateMode: unknown) => {
    if (typeof templateMode !== 'string' || !VALID_TEMPLATE_MODES.has(templateMode)) {
        return
    }
    localStorage.setItem(TEMPLATE_MODE_STORAGE_KEY, templateMode)
}

export const useAppStore = defineStore('app', () => {
    const locale = ref(localStorage.getItem('locale') || 'zh-CN')
    const cachedTemplateMode = readCachedTemplateMode()
    const config = ref<any>(cachedTemplateMode ? { template_mode: cachedTemplateMode } : null)
    const configLoaded = ref(false)
    const loading = ref(false)
    const pageTitle = ref<string | null>(null)
    // 服务器与客户端的时间偏移量（毫秒），serverTime = clientTime + offset
    const serverTimeOffset = ref(0)

    // 设置语言
    const setLocale = (newLocale: string) => {
        locale.value = newLocale
        localStorage.setItem('locale', newLocale)
    }

    // 全局响应式 SEO 配置
    const getSiteName = () => {
        const siteName = config.value?.brand?.site_name
        return typeof siteName === 'string' && siteName.trim() ? siteName.trim() : 'woAI'
    }

    const getCurrentTitle = () => {
        const siteName = getSiteName()
        if (pageTitle.value) {
            return pageTitle.value === siteName ? siteName : `${pageTitle.value} - ${siteName}`
        }
        const seo = config.value?.seo
        const lang = locale.value
        return seo?.title?.[lang] || siteName
    }

    const setPageTitle = (title: string | null) => {
        const normalizedTitle = typeof title === 'string' ? title.trim() : ''
        pageTitle.value = normalizedTitle || null
    }

    useHead({
        title: () => {
            const siteName = getSiteName()
            if (pageTitle.value) {
                return pageTitle.value === siteName ? siteName : `${pageTitle.value} - ${siteName}`
            }
            const seo = config.value?.seo
            if (!seo) return siteName
            const lang = locale.value
            return seo.title && seo.title[lang] ? seo.title[lang] : siteName
        },
        meta: () => {
            const seo = config.value?.seo
            const title = getCurrentTitle()
            if (!seo) {
                return title ? [
                    { property: 'og:title', content: title },
                    { name: 'twitter:title', content: title },
                ] : []
            }
            const lang = locale.value
            const tags = []

            // 基础 SEO 标签
            if (seo.keywords && seo.keywords[lang]) {
                tags.push({ name: 'keywords', content: seo.keywords[lang] })
            }
            if (seo.description && seo.description[lang]) {
                tags.push({ name: 'description', content: seo.description[lang] })
            }

            // Open Graph 标签
            tags.push({ property: 'og:type', content: 'website' })
            if (title) {
                tags.push({ property: 'og:title', content: title })
            }
            if (seo.description && seo.description[lang]) {
                tags.push({ property: 'og:description', content: seo.description[lang] })
            }
            tags.push({ property: 'og:url', content: window.location.href })
            // 注意：全局设置通常可以设置一个通用的 default_og_image

            // Twitter Card 标签
            tags.push({ name: 'twitter:card', content: 'summary_large_image' })
            if (title) {
                tags.push({ name: 'twitter:title', content: title })
            }
            if (seo.description && seo.description[lang]) {
                tags.push({ name: 'twitter:description', content: seo.description[lang] })
            }

            return tags
        }
    })

    // 更新SEO信息 (向后兼容的方法)
    const applySEO = () => {
        // 由于 useHead 已经是响应式的，这里不再需要显式调用
        // 留空函数以防其他组件出错
    }

    // 加载全局配置
    const loadConfig = async (force = false) => {
        if (configLoaded.value && !force) {
            applySEO()
            applyCustomScripts(config.value?.scripts)
            return
        }
        if (!force) loading.value = true
        try {
            const requestTime = Date.now()
            const response = await configAPI.get()
            config.value = response.data.data
            configLoaded.value = true
            cacheTemplateMode(config.value?.template_mode)
            // 计算服务器与客户端的时间偏移量
            if (config.value?.server_time) {
                const responseTime = Date.now()
                const roundTripTime = responseTime - requestTime
                const estimatedServerNow = config.value.server_time + roundTripTime / 2
                serverTimeOffset.value = estimatedServerNow - responseTime
            }
            applySEO()
            applyCustomScripts(config.value?.scripts)
            // Print version to console
            if (config.value?.app_version) {
                console.log(
                    '%c Version %c ' + config.value.app_version + ' %c',
                    'background:#34c759;color:#fff;padding:2px 6px;border-radius:4px 0 0 4px;font-weight:bold;',
                    'background:#1d1d1f;color:#f5f5f7;padding:2px 6px;border-radius:0 4px 4px 0;',
                    'background:transparent;',
                )
            }
        } catch (error) {
            console.error('Failed to load config:', error)
        } finally {
            if (!force) loading.value = false
        }
    }

    // 获取校正后的服务器当前时间（毫秒时间戳）
    const getServerTime = () => Date.now() + serverTimeOffset.value

    // 获取校正后的服务器当前 Date 对象
    const getServerDate = () => new Date(getServerTime())

    return {
        locale,
        config,
        configLoaded,
        loading,
        serverTimeOffset,
        pageTitle,
        setLocale,
        loadConfig,
        applySEO,
        setPageTitle,
        getServerTime,
        getServerDate,
    }
})
