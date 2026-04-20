<template>
  <div
    class="product-detail-page min-h-screen theme-page pt-24 pb-16">
    <div class="tokyo-page-shell container mx-auto px-4">
      <!-- Loading Skeleton -->
      <div v-if="loading" class="space-y-8">
        <div class="h-5 w-48 rounded theme-skeleton"></div>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-0 theme-panel border rounded-3xl overflow-hidden">
          <div class="p-4 md:p-8 theme-surface-soft border-r theme-border">
            <div class="h-[300px] md:h-[500px] rounded-xl theme-skeleton"></div>
            <div class="mt-4 flex gap-3 overflow-hidden">
              <div v-for="i in 4" :key="i" class="w-16 h-16 rounded-lg theme-skeleton shrink-0"></div>
            </div>
          </div>
          <div class="p-6 md:p-12 space-y-6">
            <div class="h-3 w-24 rounded theme-skeleton"></div>
            <div class="h-10 w-3/4 rounded theme-skeleton"></div>
            <div class="flex gap-2">
              <div class="h-6 w-16 rounded-full theme-skeleton"></div>
              <div class="h-6 w-16 rounded-full theme-skeleton"></div>
              <div class="h-6 w-16 rounded-full theme-skeleton"></div>
            </div>
            <div class="h-14 w-48 rounded theme-skeleton"></div>
            <div class="h-4 w-full rounded theme-skeleton"></div>
            <div class="h-4 w-2/3 rounded theme-skeleton"></div>
            <div class="flex gap-4 mt-8">
              <div class="h-14 flex-1 rounded-xl theme-skeleton"></div>
              <div class="h-14 flex-1 rounded-xl theme-skeleton"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Product Content -->
      <div v-else-if="product">
        <!-- Breadcrumb -->
        <nav class="mb-8 flex items-center space-x-2 text-sm theme-text-muted font-medium">
          <router-link to="/" class="theme-link-muted">{{ t('nav.home')
          }}</router-link>
          <span>/</span>
          <router-link to="/products" class="theme-link-muted">{{
            t('nav.products') }}</router-link>
          <span>/</span>
          <span class="theme-text-primary truncate max-w-[200px]">{{ getLocalizedText(product.title)
          }}</span>
        </nav>

        <!-- Main Info Card -->
        <div
          class="theme-panel backdrop-blur-xl border rounded-3xl overflow-hidden mb-8 shadow-2xl"
          :class="{ 'tokyo-product-shell': isTokyoMode }">
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-0">
            <!-- Product Images (Left) -->
            <ProductImageGallery
              v-if="!isTokyoMode"
              :images="images"
              :current-image="currentImage"
              :product-title="getLocalizedText(product.title)"
              @update:current-image="currentImage = $event"
            />
            <div v-else class="tokyo-product-visual">
              <div class="tokyo-product-art">
                <img
                  v-if="currentImage"
                  :src="currentImage"
                  :alt="getLocalizedText(product.title)"
                  class="tokyo-product-art-image"
                />
                <div v-else-if="tokyoUseTerminalCover" class="tokyo-terminal-cover" aria-hidden="true">
                  <svg class="tokyo-terminal-svg" viewBox="0 0 680 560" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <linearGradient id="tokyoTerminalGradient" x1="340" y1="70" x2="340" y2="500" gradientUnits="userSpaceOnUse">
                        <stop stop-color="#A69EFF" />
                        <stop offset="1" stop-color="#3151FF" />
                      </linearGradient>
                    </defs>
                    <path fill="url(#tokyoTerminalGradient)" d="M151 405C85 394 42 345 50 282C57 226 101 187 160 177C184 104 250 69 323 87C367 52 443 64 491 114C555 109 610 152 622 214C660 249 660 326 621 363C590 392 550 401 508 394C489 457 430 491 364 476C330 505 274 493 239 454C204 464 172 446 151 405Z" />
                    <path d="M235 225L283 302L235 379" stroke="white" stroke-width="32" stroke-linecap="round" stroke-linejoin="round" />
                    <path d="M394 332H512" stroke="white" stroke-width="30" stroke-linecap="round" />
                  </svg>
                </div>
                <div v-else class="tokyo-product-art-placeholder">
                  <svg class="h-24 w-24" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fill-rule="evenodd"
                      d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
                      clip-rule="evenodd"
                    />
                  </svg>
                </div>
                <button
                  v-if="currentImage"
                  type="button"
                  class="tokyo-product-origin-link"
                  @click="showTokyoImagePreview = true"
                >
                  查看商品图
                </button>
              </div>
            </div>

            <!-- Product Info (Right) -->
            <div
              class="p-6 md:p-8 lg:p-12 flex flex-col justify-center"
              :class="{ 'tokyo-product-info': isTokyoMode }">
              <template v-if="isTokyoMode">
                <div class="tokyo-purchase-stack">
                  <h1 class="tokyo-product-title">
                    {{ getLocalizedText(product.title) }}
                  </h1>

                  <div class="tokyo-product-badges">
                    <span class="theme-badge theme-badge-success">
                      {{ tokyoFulfillmentText }}
                    </span>
                    <span class="theme-badge theme-badge-info">
                      已售 {{ tokyoSalesText }}
                    </span>
                    <span class="theme-badge theme-badge-success">
                      库存 {{ tokyoStockText }}
                    </span>
                    <button type="button" class="theme-badge tokyo-share-badge" @click="shareProduct">
                      分享
                    </button>
                  </div>

                  <div class="tokyo-price-block" ref="priceSection">
                    <div class="tokyo-field-label">{{ t('products.price') }}</div>
                    <div class="tokyo-price-line">
                      <span class="theme-price-lg">{{ tokyoPriceDisplay }}</span>
                      <span v-if="tokyoOriginalPriceDisplay" class="theme-price-original">
                        {{ tokyoOriginalPriceDisplay }}
                      </span>
                    </div>
                    <div v-if="tokyoUnitPriceDisplay" class="tokyo-unit-price">
                      {{ tokyoUnitPriceDisplay }}
                    </div>
                  </div>

                  <div v-if="activeSkus.length > 1" class="tokyo-field-group">
                    <div class="tokyo-field-label">{{ t('productDetail.skuTitle') }}</div>
                    <div class="tokyo-sku-list">
                      <button
                        v-for="sku in activeSkus"
                        :key="sku.id"
                        type="button"
                        class="tokyo-sku-option"
                        :class="{ 'is-selected': normalizeSkuId(sku.id) === selectedSkuId }"
                        :disabled="!isSkuPurchasable(sku)"
                        @click="selectedSkuId = normalizeSkuId(sku.id)"
                      >
                        <span>{{ skuDisplayText(sku) }}</span>
                        <small>{{ skuStockText(sku) }}</small>
                      </button>
                    </div>
                    <p v-if="requiresSKUSelection" class="mt-2 text-xs text-amber-500">
                      {{ t('productDetail.skuRequired') }}
                    </p>
                  </div>

                  <div class="tokyo-field-group">
                    <div class="tokyo-field-label">{{ t('productDetail.quantity') }}</div>
                    <div class="tokyo-quantity">
                      <button
                        type="button"
                        :disabled="quantity <= 1"
                        aria-label="减少购买数量"
                        @click="decreaseQuantity"
                      >
                        −
                      </button>
                      <input
                        type="text"
                        inputmode="numeric"
                        :value="quantity"
                        @input="handleQuantityInput($event)"
                        @change="handleQuantityInput($event)"
                        @keydown.enter.prevent="($event.target as HTMLInputElement)?.blur()"
                      />
                      <button
                        type="button"
                        :disabled="quantityEffectiveLimit !== null && quantity >= quantityEffectiveLimit"
                        aria-label="增加购买数量"
                        @click="increaseQuantity"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div v-if="tokyoVisiblePrefillFields.length || tokyoSupportsCouponPrefill" class="tokyo-prefill-card">
                    <div class="tokyo-prefill-card-head">
                      <div>
                        <div class="tokyo-field-label">{{ tokyoPrefillTitle }}</div>
                        <p class="tokyo-prefill-card-copy">{{ tokyoPrefillDescription }}</p>
                      </div>
                    </div>

                    <div v-if="tokyoVisiblePrefillFields.length" class="tokyo-prefill-grid">
                      <div
                        v-for="field in tokyoVisiblePrefillFields"
                        :key="field.key"
                        class="tokyo-field-group tokyo-field-group-prefill"
                      >
                        <label class="tokyo-field-label">
                          {{ tokyoManualFieldLabel(field) }}
                          <span v-if="field.required" class="tokyo-required-mark">*</span>
                        </label>

                        <textarea
                          v-if="field.type === 'textarea'"
                          v-model="tokyoPrefillValues[field.key]"
                          rows="3"
                          class="tokyo-input tokyo-textarea"
                          :name="tokyoManualFieldInputName(field)"
                          :autocomplete="tokyoManualFieldAutocomplete(field)"
                          :placeholder="tokyoManualFieldPlaceholder(field)"
                        />

                        <select
                          v-else-if="field.type === 'select'"
                          v-model="tokyoPrefillValues[field.key]"
                          class="tokyo-input"
                        >
                          <option value="">{{ tokyoManualFieldPlaceholder(field) }}</option>
                          <option v-for="option in field.options" :key="option" :value="option">{{ option }}</option>
                        </select>

                        <div v-else-if="field.type === 'radio'" class="tokyo-choice-list">
                          <label
                            v-for="option in field.options"
                            :key="option"
                            class="tokyo-choice-item"
                          >
                            <input
                              v-model="tokyoPrefillValues[field.key]"
                              type="radio"
                              :name="`tokyo-prefill-${field.key}`"
                              :value="option"
                            />
                            <span>{{ option }}</span>
                          </label>
                        </div>

                        <div v-else-if="field.type === 'checkbox'" class="tokyo-choice-list">
                          <label
                            v-for="option in field.options"
                            :key="option"
                            class="tokyo-choice-item"
                          >
                            <input
                              type="checkbox"
                              :checked="tokyoCheckboxChecked(field.key, option)"
                              @change="toggleTokyoCheckboxValue(field.key, option, ($event.target as HTMLInputElement).checked)"
                            />
                            <span>{{ option }}</span>
                          </label>
                        </div>

                        <input
                          v-else
                          v-model="tokyoPrefillValues[field.key]"
                          :type="field.type === 'number' ? 'number' : field.type === 'email' ? 'email' : field.type === 'phone' ? 'tel' : 'text'"
                          class="tokyo-input"
                          :name="tokyoManualFieldInputName(field)"
                          :autocomplete="tokyoManualFieldAutocomplete(field)"
                          :placeholder="tokyoManualFieldPlaceholder(field)"
                        />
                      </div>
                    </div>

                    <div v-if="tokyoSupportsCouponPrefill" class="tokyo-field-group tokyo-field-group-prefill">
                      <label class="tokyo-field-label">优惠码</label>
                      <input
                        v-model="tokyoCouponCode"
                        type="text"
                        class="tokyo-input"
                        placeholder="请输入优惠码，没有可不填"
                      />
                    </div>
                  </div>

                  <div ref="purchaseActionsRef" class="tokyo-payment-box">
                    <div class="tokyo-payment-title">付款</div>
                    <div class="tokyo-payment-inner">
                      <div>
                        <p v-if="requiresLogin" class="tokyo-payment-heading">该商品仅会员购买</p>
                        <p v-else-if="cannotPurchaseReason" class="tokyo-payment-heading">{{ cannotPurchaseReason }}</p>
                        <p v-else class="tokyo-payment-heading">确认订单并继续付款</p>
                        <p class="tokyo-payment-copy">
                          {{ requiresLogin ? '登录后即可查看付款方式并继续下单。' : tokyoPaymentCopy }}
                        </p>
                        <p v-if="purchaseWarning" class="tokyo-payment-warning">
                          {{ purchaseWarning }}
                        </p>
                      </div>
                      <button
                        v-if="requiresLogin"
                        type="button"
                        class="tokyo-payment-action"
                        @click="goLogin"
                      >
                        去登录
                      </button>
                      <div v-else class="tokyo-payment-actions">
                        <button
                          type="button"
                          class="tokyo-payment-action tokyo-payment-action-secondary"
                          :disabled="!canPurchase"
                          @click="addToCart"
                        >
                          加入购物车
                        </button>
                        <button
                          type="button"
                          class="tokyo-payment-action"
                          :disabled="!canPurchase"
                          @click="buyNow"
                        >
                          立即购买
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </template>

              <template v-else>
              <div class="mb-6">
                <div v-if="categoryName" class="mb-3 text-xs uppercase tracking-wider theme-text-muted">
                  {{ t('productDetail.categoryLabel') }} · {{ categoryName }}
                </div>

                <div v-if="product.tags && product.tags.length > 0" class="mb-4 flex flex-wrap gap-2">
                  <span
                    v-for="(tag, index) in product.tags"
                    :key="index"
                    class="theme-badge theme-badge-neutral px-3 py-1 text-xs"
                  >
                    {{ tag }}
                  </span>
                </div>

                <h1 class="mb-4 text-2xl md:text-3xl lg:text-5xl font-black leading-tight theme-text-primary">
                  {{ getLocalizedText(product.title) }}
                </h1>

                <div class="mb-6 flex flex-wrap items-center gap-2">
                  <span
                    class="theme-badge"
                    :class="product.purchase_type === 'guest'
                      ? 'theme-badge-warning'
                      : 'theme-badge-success'"
                  >
                    <svg v-if="product.purchase_type === 'guest'" class="mr-1 h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 21v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2" />
                      <circle cx="9.5" cy="7" r="3" stroke-width="2" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 8l2 2-2 2" />
                    </svg>
                    <svg v-else class="mr-1 h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <rect x="3" y="11" width="18" height="10" rx="2" ry="2" stroke-width="2" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 11V8a5 5 0 0110 0v3" />
                    </svg>
                    {{ getPurchaseTypeLabel(product.purchase_type) }}
                  </span>

                  <span
                    class="theme-badge"
                    :class="product.fulfillment_type === 'auto'
                      ? 'theme-badge-info'
                      : 'theme-badge-neutral'"
                  >
                    <svg v-if="product.fulfillment_type === 'auto'" class="mr-1 h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 2L3 14h7l-1 8 10-12h-7l1-8z" />
                    </svg>
                    <svg v-else class="mr-1 h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.7 6.3l3 3m-9.4 9.4l-4 1 1-4 9.9-9.9a2.1 2.1 0 013 3L8.3 18.7z" />
                    </svg>
                    {{ getFulfillmentTypeLabel(product.fulfillment_type) }}
                  </span>

                  <span
                    class="theme-badge"
                    :class="getStockBadgeClass(product.stock_status)"
                  >
                    {{ getStockStatusLabel(product) }}
                  </span>
                </div>

                <div class="mb-8 border-b theme-border pb-8" ref="priceSection">
                  <div class="mb-3 flex flex-wrap items-center gap-2">
                    <span class="text-sm theme-text-muted">{{ t('products.price') }}</span>
                    <span v-if="(selectedSku && hasSkuPromotionPrice(selectedSku)) || (!selectedSku && hasPromotionPrice(product))" class="theme-badge theme-badge-danger">
                      {{ t('products.promotionTag') }}
                    </span>
                    <span v-if="hasMemberPrice" class="theme-badge bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                      {{ t('products.memberPriceTag') }}
                    </span>
                  </div>
                  <!-- 选中 SKU 且有促销价 -->
                  <div v-if="selectedSku && hasSkuPromotionPrice(selectedSku)" class="space-y-2">
                    <div class="flex flex-wrap items-end gap-4">
                      <span v-if="hasMemberPrice && selectedSkuMemberPrice! < Number(getSkuPromotionPriceAmount(selectedSku))" class="theme-price-lg text-amber-600 dark:text-amber-300">
                        {{ formatPrice(selectedSkuMemberPrice!, siteCurrency) }}
                      </span>
                      <span v-else class="theme-price-lg text-rose-600 dark:text-rose-300">
                        {{ formatPrice(getSkuPromotionPriceAmount(selectedSku), siteCurrency) }}
                      </span>
                      <span class="theme-price-original">
                        {{ formatPrice(selectedSku.price_amount, siteCurrency) }}
                      </span>
                    </div>
                    <p v-if="hasMemberPrice && selectedSkuMemberPrice! < Number(getSkuPromotionPriceAmount(selectedSku))" class="text-sm font-medium text-amber-600 dark:text-amber-300">
                      {{ t('products.memberPriceTag') }} · {{ t('products.saveAmount') }} {{ formatPrice(Number(selectedSku.price_amount) - selectedSkuMemberPrice!, siteCurrency) }}
                    </p>
                    <p v-else class="text-sm font-medium text-rose-500 dark:text-rose-300">
                      {{ t('products.saveAmount') }} {{ formatPrice(getSkuPromotionSaveAmount(selectedSku), siteCurrency) }}
                    </p>
                  </div>
                  <!-- 选中 SKU 有会员价但无促销价 -->
                  <div v-else-if="selectedSku && hasMemberPrice" class="space-y-2">
                    <div class="flex flex-wrap items-end gap-4">
                      <span class="theme-price-lg text-amber-600 dark:text-amber-300">
                        {{ formatPrice(selectedSkuMemberPrice!, siteCurrency) }}
                      </span>
                      <span class="theme-price-original">
                        {{ formatPrice(selectedSku.price_amount, siteCurrency) }}
                      </span>
                    </div>
                    <p class="text-sm font-medium text-amber-600 dark:text-amber-300">
                      {{ t('products.memberPriceTag') }} · {{ t('products.saveAmount') }} {{ formatPrice(Number(selectedSku.price_amount) - selectedSkuMemberPrice!, siteCurrency) }}
                    </p>
                  </div>
                  <!-- 选中 SKU 但无促销价也无会员价 -->
                  <div v-else-if="selectedSku" class="flex items-end gap-4">
                    <span class="theme-price-lg theme-text-accent">
                      {{ formatPrice(selectedSku.price_amount, siteCurrency) }}
                    </span>
                  </div>
                  <!-- 未选 SKU，产品级有促销价 -->
                  <div v-else-if="hasPromotionPrice(product)" class="space-y-2">
                    <div class="flex flex-wrap items-end gap-4">
                      <span class="theme-price-lg text-rose-600 dark:text-rose-300">
                        {{ formatPrice(getPromotionPriceAmount(product), siteCurrency) }}
                      </span>
                      <span class="theme-price-original">
                        {{ formatPrice(product.price_amount, siteCurrency) }}
                      </span>
                    </div>
                    <p class="text-sm font-medium text-rose-500 dark:text-rose-300">
                      {{ t('products.saveAmount') }} {{ formatPrice(getPromotionSaveAmount(product), siteCurrency) }}
                    </p>
                  </div>
                  <!-- 未选 SKU，无促销 -->
                  <div v-else class="flex items-end gap-4">
                    <span class="theme-price-lg theme-text-accent">
                      {{ formatPrice(product.price_amount, siteCurrency) }}
                    </span>
                  </div>
                </div>

                <!-- 活动规则展示 -->
                <div v-if="hasPromotionRules(product)" class="mb-8 rounded-xl border border-orange-200 dark:border-orange-800/50 bg-orange-50/50 dark:bg-orange-950/20 px-4 py-3">
                  <h2 class="mb-2 text-sm font-bold text-orange-700 dark:text-orange-300 flex items-center gap-1.5">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                    {{ t('products.promotionRulesTitle') }}
                  </h2>
                  <ul class="space-y-1">
                    <li v-for="rule in getPromotionRules(product)" :key="rule.id" class="text-sm text-orange-600 dark:text-orange-300/90 flex items-center gap-1.5">
                      <span class="w-1 h-1 rounded-full bg-orange-400 dark:bg-orange-500 shrink-0"></span>
                      <span>{{ formatPromotionRule(rule) }}</span>
                    </li>
                  </ul>
                </div>

                <div v-if="activeSkus.length" class="mb-8">
                  <h2 class="mb-3 text-sm font-bold uppercase tracking-widest theme-text-muted">
                    {{ t('productDetail.skuTitle') }}
                  </h2>
                  <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      v-for="sku in activeSkus"
                      :key="sku.id"
                      type="button"
                      class="flex flex-col items-start rounded-xl border px-3 py-2 text-sm transition-all min-h-[44px]"
                      :class="[
                        normalizeSkuId(sku.id) === selectedSkuId ? 'theme-selected-surface ring-1 ring-primary/30' : 'theme-btn-secondary',
                        isSkuPurchasable(sku) ? 'hover:-translate-y-0.5' : 'cursor-not-allowed opacity-55 border-dashed',
                      ]"
                      :disabled="!isSkuPurchasable(sku)"
                      @click="selectedSkuId = normalizeSkuId(sku.id)"
                    >
                      <span class="font-semibold leading-tight">{{ skuDisplayText(sku) }}</span>
                      <span
                        class="mt-1 rounded-full border px-2 py-0.5 text-[11px]"
                        :class="skuStockBadgeClass(sku)"
                      >
                        {{ skuStockText(sku) }}
                      </span>
                    </button>
                  </div>
                  <p v-if="requiresSKUSelection" class="mt-2 text-xs text-amber-500">
                    {{ t('productDetail.skuRequired') }}
                  </p>
                </div>

                <div class="mb-8">
                  <h2 class="mb-3 text-sm font-bold uppercase tracking-widest theme-text-muted">
                    {{ t('productDetail.description') }}
                  </h2>
                  <p class="text-lg leading-relaxed theme-text-secondary">
                    {{ getLocalizedText(product.description) }}
                  </p>
                </div>
              </div>

              <!-- Quantity Selector -->
                <div class="mb-8">
                  <h2 class="mb-3 text-sm font-bold uppercase tracking-widest theme-text-muted">
                    {{ t('productDetail.quantity') }}
                  </h2>
                  <div class="flex items-center rounded-lg border theme-border overflow-hidden w-fit">
                    <button
                      type="button"
                      class="w-10 h-10 flex items-center justify-center theme-text-secondary hover:bg-gray-50 dark:hover:bg-white/5 transition-colors disabled:opacity-30"
                      :disabled="quantity <= 1"
                      @click="quantity = Math.max(1, quantity - 1)"
                    >
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.5">
                        <path stroke-linecap="round" d="M20 12H4" />
                      </svg>
                    </button>
                    <input
                      type="text"
                      inputmode="numeric"
                      class="w-14 h-10 text-center text-sm font-semibold theme-text-primary border-x theme-border bg-transparent outline-none tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      :value="quantity"
                      @change="handleQuantityInput($event)"
                      @keydown.enter.prevent="($event.target as HTMLInputElement)?.blur()"
                    />
                    <button
                      type="button"
                      class="w-10 h-10 flex items-center justify-center theme-text-secondary hover:bg-gray-50 dark:hover:bg-white/5 transition-colors disabled:opacity-30"
                      :disabled="quantityEffectiveLimit !== null && quantity >= quantityEffectiveLimit"
                      @click="quantity = quantity + 1"
                    >
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.5">
                        <path stroke-linecap="round" d="M12 4v16m8-8H4" />
                      </svg>
                    </button>
                  </div>
                </div>

              <!-- Purchase Actions (Desktop + original position) -->
              <div ref="purchaseActionsRef" class="mt-auto space-y-6">
                <p v-if="cannotPurchaseReason" class="rounded-xl border theme-alert-danger px-4 py-3 text-sm font-semibold">
                  {{ cannotPurchaseReason }}
                </p>
                <p v-if="purchaseWarning" class="rounded-xl border theme-alert-warning px-4 py-3 text-sm font-semibold">
                  {{ purchaseWarning }}
                </p>

                <div class="space-y-3">
                  <button v-if="requiresLogin" @click="goLogin"
                    class="w-full px-6 py-4 theme-btn-primary font-bold rounded-xl transition-colors min-h-[48px]">
                    {{ isTokyoMode ? '去登录' : t('productDetail.loginToBuy') }}
                  </button>
                  <button
                    v-else-if="isTokyoMode"
                    @click="buyNow"
                    :disabled="!canPurchase"
                    class="w-full px-6 py-4 theme-btn-primary font-bold rounded-xl transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 min-h-[48px]"
                  >
                    立即购买
                  </button>
                  <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button @click="addToCart" :disabled="!canPurchase"
                      class="px-6 py-4 border theme-btn-secondary font-bold rounded-xl cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 min-h-[48px]">
                      {{ t('productDetail.addToCart') }}
                    </button>
                    <button @click="buyNow" :disabled="!canPurchase"
                      class="px-6 py-4 theme-btn-primary font-bold rounded-xl transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 min-h-[48px]">
                      {{ t('productDetail.buyNow') }}
                    </button>
                  </div>
                </div>

              </div>
              </template>
            </div>
          </div>
        </div>

        <!-- Details Content Card -->
        <div v-if="product.content"
          class="theme-panel backdrop-blur-xl border rounded-3xl overflow-hidden mb-12 p-6 md:p-8 lg:p-12 relative">
          <h2
            class="text-2xl font-bold mb-8 theme-text-primary flex items-center gap-3 border-b theme-border pb-6">
            <span class="w-1.5 h-8 theme-accent-stick rounded-full"></span>
            {{ isTokyoMode ? '宝贝详情' : t('productDetail.details') }}
          </h2>
          <div v-html="processHtmlForDisplay(getLocalizedText(product.content))"
            class="prose prose-gray dark:prose-invert prose-lg max-w-none theme-prose">
          </div>
        </div>

        <!-- Back Button -->
        <div class="mb-12 text-center">
          <router-link to="/products"
            class="inline-flex items-center space-x-2 theme-link-muted transition-colors border-b border-transparent hover:border-current pb-1">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span>{{ t('productDetail.backToProducts') }}</span>
          </router-link>
        </div>

        <!-- Mobile Fixed Purchase Bar -->
        <ProductMobileBar
          :visible="!isTokyoMode && showMobileBar && !!product && !loading"
          :requires-login="requiresLogin"
          :can-purchase="canPurchase"
          :show-member-price="mobileBarShowMemberPrice"
          :member-price-display="mobileBarMemberPriceDisplay"
          :show-sku-promotion-price="mobileBarShowSkuPromotionPrice"
          :sku-promotion-price-display="mobileBarSkuPromotionPriceDisplay"
          :show-sku-price="mobileBarShowSkuPrice"
          :sku-price-display="mobileBarSkuPriceDisplay"
          :show-product-promotion-price="mobileBarShowProductPromotionPrice"
          :product-promotion-price-display="mobileBarProductPromotionPriceDisplay"
          :product-price-display="mobileBarProductPriceDisplay"
          @add-to-cart="addToCart"
          @buy-now="buyNow"
          @go-login="goLogin"
        />

        <Teleport to="body">
          <Transition
            enter-active-class="transition duration-200 ease-out"
            enter-from-class="opacity-0"
            enter-to-class="opacity-100"
            leave-active-class="transition duration-150 ease-in"
            leave-from-class="opacity-100"
            leave-to-class="opacity-0"
          >
            <div
              v-if="isTokyoMode && showTokyoImagePreview && currentImage"
              class="tokyo-image-preview"
              @click.self="showTokyoImagePreview = false"
            >
              <div class="tokyo-image-preview-card">
                <button
                  type="button"
                  class="tokyo-image-preview-close"
                  aria-label="关闭"
                  @click="showTokyoImagePreview = false"
                >
                  ×
                </button>
                <img :src="currentImage" :alt="getLocalizedText(product.title)" />
              </div>
            </div>
          </Transition>
        </Teleport>
      </div>

      <!-- Error State -->
      <div v-else
        class="text-center py-24 theme-panel rounded-3xl border backdrop-blur-sm theme-slide-up">
        <svg class="w-20 h-20 mx-auto theme-text-muted mb-6" fill="none" stroke="currentColor"
          viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p class="theme-text-muted text-xl mb-8">
          {{ t('productDetail.notFound') }}
        </p>
        <div class="flex flex-wrap items-center justify-center gap-4">
          <button
            @click="loadProduct"
            class="inline-flex items-center gap-2 theme-btn-primary px-8 py-3 rounded-full font-bold hover:scale-105 transition-transform"
          >
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            {{ t('errorBoundary.retry') }}
          </button>
          <router-link to="/products"
            class="inline-block border theme-btn-secondary px-8 py-3 rounded-full font-bold hover:scale-105 transition-transform">
            {{ t('productDetail.backToProducts') }}
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAppStore } from '../stores/app'
import { productAPI } from '../api'
import { getImageUrl } from '../utils/image'
import { processHtmlForDisplay } from '../utils/content'
import { useCartStore } from '../stores/cart'
import { useBuyNowStore } from '../stores/buyNow'
import { useUserAuthStore } from '../stores/userAuth'
import { debounceAsync } from '../utils/debounce'
import { useHead } from '@unhead/vue'
// centsToAmount used internally by composable
import { buildSkuDisplayText, normalizeSkuId } from '../utils/sku'
import { useLocalized, useProductLabels } from '../composables/useProduct'
import { toast } from '../composables/useToast'
import ProductImageGallery from '../components/product/ProductImageGallery.vue'
import ProductMobileBar from '../components/product/ProductMobileBar.vue'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const appStore = useAppStore()
const cartStore = useCartStore()
const buyNowStore = useBuyNowStore()
const userAuthStore = useUserAuthStore()
const isTokyoMode = computed(() => String(appStore.config?.template_mode || 'card') === 'tokyo')
const showTokyoImagePreview = ref(false)

interface TokyoPrefillField {
  key: string
  type: string
  required: boolean
  label?: Record<string, string>
  placeholder?: Record<string, string>
  options: string[]
}

const { getLocalizedText, siteCurrency, formatPrice } = useLocalized()
const { getPurchaseTypeLabel, getFulfillmentTypeLabel, getStockBadgeClass, getStockStatusLabel, hasPromotionPrice, getPromotionPriceAmount, getPromotionSaveAmount, hasSkuPromotionPrice, getSkuPromotionPriceAmount, getSkuPromotionSaveAmount, hasPromotionRules, getPromotionRules } = useProductLabels()

const formatPromotionRule = (rule: any) => {
  const amount = formatPrice(rule.min_amount, siteCurrency.value)
  const value = rule.type === 'percent' ? String(rule.value) : formatPrice(rule.value, siteCurrency.value)
  const hasMin = Number(rule.min_amount) > 0
  switch (rule.type) {
    case 'percent':
      return hasMin ? t('products.promotionHintPercent', { amount, value }) : t('products.promotionHintPercentNoMin', { value })
    case 'fixed':
      return hasMin ? t('products.promotionHintFixed', { amount, value }) : t('products.promotionHintFixedNoMin', { value })
    case 'special_price':
      return hasMin ? t('products.promotionHintSpecial', { amount, value }) : t('products.promotionHintSpecialNoMin', { value })
    default:
      return rule.name || ''
  }
}

const loading = ref(true)
const product = ref<any>(null)
const currentImage = ref<string>('')
const selectedSkuId = ref(0)
const quantity = ref(1)
const tokyoPrefillValues = ref<Record<string, any>>({})
const tokyoCouponCode = ref('')
const purchaseWarning = ref('')
const purchaseActionsRef = ref<HTMLElement | null>(null)
const showMobileBar = ref(false)
let observer: IntersectionObserver | null = null

const activeSkus = computed(() => {
  const rows = Array.isArray(product.value?.skus) ? product.value.skus : []
  return rows.filter((sku: any) => Boolean(sku?.is_active))
})

const selectedSku = computed(() => {
  if (selectedSkuId.value <= 0) return null
  return activeSkus.value.find((sku: any) => normalizeSkuId(sku?.id) === selectedSkuId.value) || null
})

// 会员价相关
const userMemberLevelId = computed(() => {
  return Number(userAuthStore.user?.member_level_id || 0)
})

const getMemberPriceForSku = (skuId: number): number | null => {
  if (!product.value?.member_prices || !userMemberLevelId.value) return null
  const prices = product.value.member_prices as Array<{ member_level_id: number; sku_id: number; price_amount: number | string }>
  // SKU-level override
  const skuPrice = prices.find((p) => p.member_level_id === userMemberLevelId.value && p.sku_id === skuId)
  if (skuPrice) return Number(skuPrice.price_amount)
  // Product-level override (sku_id = 0)
  const productPrice = prices.find((p) => p.member_level_id === userMemberLevelId.value && p.sku_id === 0)
  if (productPrice) return Number(productPrice.price_amount)
  return null
}

const selectedSkuMemberPrice = computed(() => {
  if (!selectedSku.value) return null
  const skuId = normalizeSkuId(selectedSku.value.id)
  return getMemberPriceForSku(skuId)
})

const hasMemberPrice = computed(() => {
  if (!selectedSkuMemberPrice.value) return false
  const basePrice = Number(selectedSku.value?.price_amount || 0)
  return selectedSkuMemberPrice.value < basePrice
})

const normalizeStockNumber = (value: unknown) => {
  const numberValue = Number(value)
  if (!Number.isFinite(numberValue)) return 0
  return Math.max(Math.floor(numberValue), 0)
}

const normalizeManualStockTotal = (value: unknown) => {
  const numberValue = Number(value)
  if (!Number.isFinite(numberValue)) return 0
  const integerValue = Math.floor(numberValue)
  if (integerValue === -1) return -1
  return Math.max(integerValue, 0)
}

const normalizeOptionalLimitNumber = (value: unknown) => {
  const numberValue = Number(value)
  if (!Number.isFinite(numberValue)) return null
  const integerValue = Math.floor(numberValue)
  if (integerValue <= 0) return null
  return integerValue
}

const shouldEnforceSkuStock = (sku: any) => {
  if (!sku) return false
  if (product.value?.fulfillment_type === 'auto') return true
  if (product.value?.fulfillment_type === 'upstream') return true
  if (product.value?.fulfillment_type !== 'manual') return false
  const total = normalizeManualStockTotal(sku?.manual_stock_total)
  if (total === -1) return false
  return true
}

const skuAvailableStock = (sku: any) => {
  if (!shouldEnforceSkuStock(sku)) return null
  if (product.value?.fulfillment_type === 'upstream') {
    const upstreamStock = Number(sku?.upstream_stock ?? 0)
    if (upstreamStock === -1) return null
    return Math.max(upstreamStock, 0)
  }
  if (product.value?.fulfillment_type === 'auto') {
    const autoStock = Number(sku?.auto_stock_available ?? 0)
    if (autoStock < 0) return null
    return normalizeStockNumber(autoStock)
  }
  const total = normalizeManualStockTotal(sku?.manual_stock_total)
  if (total === -1) return null
  return total
}

const isSkuPurchasable = (sku: any) => {
  const available = skuAvailableStock(sku)
  if (available === null) return true
  return available > 0
}

const skuStockText = (sku: any) => {
  const available = skuAvailableStock(sku)
  if (available === null) return t('productDetail.skuStockUnlimited')
  if (available <= 0) return t('productDetail.skuStockOut')
  return t('productDetail.skuStockRemaining', { count: available })
}

const skuStockBadgeClass = (sku: any) => {
  const available = skuAvailableStock(sku)
  if (available === null) return 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
  if (available <= 0) return 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-700 dark:bg-rose-950/30 dark:text-rose-300'
  if (available <= 5) return 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-700 dark:bg-amber-950/30 dark:text-amber-300'
  return 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300'
}

const quantityEffectiveLimit = computed(() => {
  const sku = selectedSku.value
  const available = skuAvailableStock(sku)
  const productLimit = normalizeOptionalLimitNumber(product.value?.max_purchase_quantity)
  let limit: number | null = productLimit
  if (available !== null) {
    limit = limit === null ? available : Math.min(limit, available)
  }
  return limit
})

const normalizeQuantityValue = (value: unknown) => {
  const val = parseInt(String(value ?? ''), 10)
  if (isNaN(val) || val < 1) {
    return 1
  }
  if (quantityEffectiveLimit.value !== null && val > quantityEffectiveLimit.value) {
    return quantityEffectiveLimit.value
  }
  return val
}

const setQuantity = (value: unknown) => {
  quantity.value = normalizeQuantityValue(value)
}

const decreaseQuantity = () => {
  setQuantity(quantity.value - 1)
}

const increaseQuantity = () => {
  setQuantity(quantity.value + 1)
}

const handleQuantityInput = (event: Event) => {
  setQuantity((event.target as HTMLInputElement).value)
}

const tokyoManualFieldTypes = new Set(['text', 'textarea', 'phone', 'email', 'number', 'select', 'radio', 'checkbox'])

const resolveTokyoLocalizedText = (source?: Record<string, string>, fallback = '') => {
  if (!source) return fallback
  const locale = appStore.locale
  return source[locale] || source['zh-CN'] || source['en-US'] || fallback
}

const normalizeTokyoManualSchema = (rawSchema: any): TokyoPrefillField[] => {
  const rawFields = Array.isArray(rawSchema?.fields) ? rawSchema.fields : []
  return rawFields
    .map((rawField: any) => {
      const key = String(rawField?.key || '').trim()
      const type = String(rawField?.type || '').trim()
      if (!key || !tokyoManualFieldTypes.has(type)) {
        return null
      }
      const options = Array.isArray(rawField?.options)
        ? rawField.options.map((item: any) => String(item || '').trim()).filter(Boolean)
        : []
      return {
        key,
        type,
        required: Boolean(rawField?.required),
        label: rawField?.label || undefined,
        placeholder: rawField?.placeholder || undefined,
        options: Array.from(new Set(options)),
      } as TokyoPrefillField
    })
    .filter(Boolean) as TokyoPrefillField[]
}

const tokyoPrefillFields = computed(() => normalizeTokyoManualSchema(product.value?.manual_form_schema))
const tokyoSupportsCouponPrefill = computed(() => true)

const tokyoManualFieldLabel = (field: TokyoPrefillField) => {
  return resolveTokyoLocalizedText(field.label, field.key)
}

const tokyoFieldSearchText = (field: TokyoPrefillField) => {
  return [
    field.key,
    tokyoManualFieldLabel(field),
    resolveTokyoLocalizedText(field.placeholder, ''),
  ].join(' ')
}

const tokyoIsEmailField = (field: TokyoPrefillField) => {
  return /email|mail|邮箱|邮件/i.test(tokyoFieldSearchText(field))
}

const tokyoIsPhoneField = (field: TokyoPrefillField) => {
  return field.type === 'phone' || /phone|mobile|tel|电话|手机/i.test(tokyoFieldSearchText(field))
}

const tokyoManualFieldInputName = (field: TokyoPrefillField) => {
  if (tokyoIsEmailField(field)) return 'email'
  if (tokyoIsPhoneField(field)) return 'tel'
  return `tokyo_manual_${field.key}`
}

const tokyoManualFieldAutocomplete = (field: TokyoPrefillField) => {
  if (tokyoIsEmailField(field)) return 'email'
  if (tokyoIsPhoneField(field)) return 'tel'
  if (/account|username|user|login|账号|账户|帐号/i.test(tokyoFieldSearchText(field))) return 'username'
  return 'on'
}

const tokyoVisiblePrefillFields = computed(() => {
  if (!userAuthStore.isAuthenticated) {
    return tokyoPrefillFields.value
  }
  return tokyoPrefillFields.value.filter((field) => !tokyoIsEmailField(field))
})

const tokyoPrefillTitle = computed(() => '下单信息')
const tokyoPrefillDescription = computed(() => (
  userAuthStore.isAuthenticated
    ? '当前已登录，可填写查询密码或优惠码。'
    : '填写邮箱账号用于接收订单与售后信息。'
))

const tokyoManualFieldPlaceholder = (field: TokyoPrefillField) => {
  if (tokyoIsEmailField(field)) {
    return '请输入邮箱账号'
  }
  return resolveTokyoLocalizedText(field.placeholder, `请输入${tokyoManualFieldLabel(field)}`)
}

const tokyoCheckboxChecked = (fieldKey: string, option: string) => {
  const value = tokyoPrefillValues.value[fieldKey]
  return Array.isArray(value) && value.includes(option)
}

const toggleTokyoCheckboxValue = (fieldKey: string, option: string, checked: boolean) => {
  const current = tokyoPrefillValues.value[fieldKey]
  const list = Array.isArray(current) ? [...current] : []
  if (checked) {
    if (!list.includes(option)) list.push(option)
  } else {
    const index = list.indexOf(option)
    if (index !== -1) list.splice(index, 1)
  }
  tokyoPrefillValues.value = {
    ...tokyoPrefillValues.value,
    [fieldKey]: list,
  }
}

const validateTokyoRequiredPrefill = () => {
  for (const field of tokyoPrefillFields.value) {
    const hiddenLoggedInContact = userAuthStore.isAuthenticated
      && tokyoIsEmailField(field)
      && !tokyoVisiblePrefillFields.value.some((visibleField) => visibleField.key === field.key)
    const rawValue = hiddenLoggedInContact
      ? userAuthStore.user?.email
      : tokyoPrefillValues.value[field.key]
    if (field.type === 'checkbox') {
      const list = Array.isArray(rawValue)
        ? rawValue.map((item: any) => String(item).trim()).filter(Boolean)
        : []
      if (field.required && list.length === 0) {
        return `请填写${tokyoManualFieldLabel(field)}`
      }
      continue
    }
    const text = rawValue == null ? '' : String(rawValue).trim()
    if (field.required && !text) {
      return hiddenLoggedInContact
        ? '当前账号未绑定邮箱，暂无法下单'
        : `请填写${tokyoManualFieldLabel(field)}`
    }
  }
  return ''
}

const buildTokyoPrefillPayload = () => {
  const payload: Record<string, any> = {}
  tokyoPrefillFields.value.forEach((field) => {
    const hiddenLoggedInContact = userAuthStore.isAuthenticated
      && tokyoIsEmailField(field)
      && !tokyoVisiblePrefillFields.value.some((visibleField) => visibleField.key === field.key)
    const rawValue = hiddenLoggedInContact
      ? userAuthStore.user?.email
      : tokyoPrefillValues.value[field.key]
    if (field.type === 'checkbox') {
      const list = Array.isArray(rawValue)
        ? rawValue.map((item: any) => String(item).trim()).filter(Boolean)
        : []
      if (list.length > 0) {
        payload[field.key] = list
      }
      return
    }
    const text = rawValue == null ? '' : String(rawValue).trim()
    if (text) {
      payload[field.key] = text
    }
  })
  return payload
}

const purchaseType = computed(() => product.value?.purchase_type || 'member')
const requiresLogin = computed(() => purchaseType.value === 'member' && !userAuthStore.isAuthenticated)
const requiresSKUSelection = computed(() => activeSkus.value.length > 1 && !selectedSku.value)
const tokyoPaymentCopy = computed(() => {
  return '系统将跳转到结算页继续选择付款方式。'
})
const canPurchase = computed(() => {
  if (!product.value) return false
  if (activeSkus.value.length === 0) return false
  if (product.value.is_sold_out) return false
  if (requiresSKUSelection.value) return false
  if (product.value.stock_status === 'out_of_stock') return false
  if (selectedSku.value && !isSkuPurchasable(selectedSku.value)) return false
  return true
})
const cannotPurchaseReason = computed(() => {
  if (!product.value) return ''
  if (requiresLogin.value) return ''
  if (requiresSKUSelection.value) return t('productDetail.skuRequired')
  if (canPurchase.value) return ''
  return t('productDetail.stockUnavailable')
})
const categoryName = computed(() => {
  const category = product.value?.category?.name
  return category ? getLocalizedText(category) : ''
})

const tokyoSalesFallbackMap: Record<string, number> = {
  'demo-openai-plus-1y': 241,
  'demo-openai-pro-1m-x20': 599,
  'demo-openai-pro-after-sale-x20': 144,
  'demo-gpt-plus-year': 379,
  'demo-openai-pro-x5': 69,
  'demo-openai-pro-after-sale-x5': 4,
  'demo-codex-api-pool': 720,
  'demo-gpt-plus-finished': 1,
  'demo-claude-pro-month': 36,
  'demo-claude-max-5h': 12,
  'demo-claude-team-7d': 7,
}

const formatTokyoMoney = (value: unknown) => {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return '\u00a5 0'
  const text = Number.isInteger(amount)
    ? String(amount)
    : amount.toFixed(2).replace(/\.?0+$/, '')
  return `\u00a5 ${text}`
}

const tokyoPriceValue = computed(() => {
  if (!product.value) return 0
  if (selectedSku.value && hasSkuPromotionPrice(selectedSku.value)) {
    const promoPrice = Number(getSkuPromotionPriceAmount(selectedSku.value))
    if (hasMemberPrice.value && selectedSkuMemberPrice.value! < promoPrice) return selectedSkuMemberPrice.value
    return promoPrice
  }
  if (selectedSku.value && hasMemberPrice.value) return selectedSkuMemberPrice.value
  if (selectedSku.value) return selectedSku.value.price_amount
  if (hasPromotionPrice(product.value)) return getPromotionPriceAmount(product.value)
  return product.value.price_amount
})

const tokyoOriginalPriceValue = computed(() => {
  if (!product.value) return null
  if (selectedSku.value && (hasSkuPromotionPrice(selectedSku.value) || hasMemberPrice.value)) return selectedSku.value.price_amount
  if (!selectedSku.value && hasPromotionPrice(product.value)) return product.value.price_amount
  return null
})

const tokyoTotalPriceValue = computed(() => Number(tokyoPriceValue.value || 0) * quantity.value)
const tokyoPriceDisplay = computed(() => formatTokyoMoney(tokyoTotalPriceValue.value))
const tokyoUnitPriceDisplay = computed(() => (
  quantity.value > 1 ? `单价 ${formatTokyoMoney(tokyoPriceValue.value)}` : ''
))
const tokyoOriginalPriceDisplay = computed(() => {
  if (tokyoOriginalPriceValue.value === null) return ''
  return formatTokyoMoney(Number(tokyoOriginalPriceValue.value) * quantity.value)
})

const tokyoSalesNumber = computed(() => {
  const skuRows = Array.isArray(product.value?.skus) ? product.value.skus : []
  const skuSold = skuRows.reduce((sum: number, sku: any) => sum + Number(sku?.manual_stock_sold ?? 0), 0)
  const count = Number(product.value?.valid_order_count ?? skuSold ?? 0)
  if (Number.isFinite(count) && count > 0) return Math.floor(count)
  return tokyoSalesFallbackMap[String(product.value?.slug || '')] || 0
})

const tokyoSalesText = computed(() => tokyoSalesNumber.value > 0 ? String(tokyoSalesNumber.value) : '暂无')

const tokyoStockNumber = computed(() => {
  if (product.value?.stock_status === 'out_of_stock' || product.value?.is_sold_out) return 0
  const skuStock = selectedSku.value ? skuAvailableStock(selectedSku.value) : null
  if (skuStock !== null) return skuStock
  const available = Number(product.value?.manual_stock_available ?? product.value?.auto_stock_available ?? 0)
  return Number.isFinite(available) ? Math.max(Math.floor(available), 0) : null
})

const tokyoStockText = computed(() => tokyoStockNumber.value === null ? getStockStatusLabel(product.value) : String(tokyoStockNumber.value))

const tokyoFulfillmentText = computed(() => {
  const tags = Array.isArray(product.value?.tags) ? product.value.tags : []
  const deliveryTag = tags.find((tag: string) => /自动|自動|auto/i.test(String(tag)))
  if (deliveryTag) return deliveryTag
  return product.value?.fulfillment_type === 'auto' ? '自动发货' : getFulfillmentTypeLabel(product.value?.fulfillment_type || 'manual')
})

const shareProduct = async () => {
  const url = window.location.href
  try {
    await navigator.clipboard?.writeText(url)
    toast.success('链接已复制')
  } catch {
    toast.success(url)
  }
}

const tokyoUseTerminalCover = computed(() => {
  if (!isTokyoMode.value || !product.value) return false
  const title = getLocalizedText(product.value.title).toLowerCase()
  const category = categoryName.value.toLowerCase()
  return title.includes('codex') || title.includes('api') || category.includes('code')
})

const images = computed(() => {
  if (!product.value?.images) return []
  let imageArray: string[] = []
  if (Array.isArray(product.value.images)) {
    imageArray = product.value.images
  } else if (product.value.images.images && Array.isArray(product.value.images.images)) {
    imageArray = product.value.images.images
  }
  return imageArray.map(img => getImageUrl(img))
})

const skuDisplayText = (sku: any) => {
  return buildSkuDisplayText({
    skuCode: sku?.sku_code,
    specValues: sku?.spec_values,
    fallback: t('productDetail.skuFallback'),
    locale: appStore.locale,
  })
}

const syncSelectedSku = () => {
  const rows = activeSkus.value
  if (rows.length === 0) {
    selectedSkuId.value = 0
    return
  }
  if (rows.length === 1) {
    selectedSkuId.value = normalizeSkuId(rows[0]?.id)
    return
  }
  if (rows.some((sku: any) => normalizeSkuId(sku?.id) === selectedSkuId.value)) {
    return
  }
  const firstAvailable = rows.find((sku: any) => isSkuPurchasable(sku))
  if (firstAvailable) {
    selectedSkuId.value = normalizeSkuId(firstAvailable?.id)
    return
  }
  selectedSkuId.value = normalizeSkuId(rows[0]?.id)
}

const selectedCartQuantity = () => {
  if (!product.value || !selectedSku.value) return 0
  const productId = Number(product.value.id || 0)
  const skuId = normalizeSkuId(selectedSku.value?.id)
  if (productId <= 0 || skuId <= 0) return 0
  const matched = cartStore.items.find((item) => item.productId === productId && normalizeSkuId(item.skuId) === skuId)
  return Number(matched?.quantity || 0)
}

const addToCart = () => {
  if (!product.value) return
  if (!canPurchase.value) return
  purchaseWarning.value = ''
  if (requiresLogin.value) {
    router.push(`/auth/login?redirect=${encodeURIComponent(route.fullPath)}`)
    return
  }
  const prefillError = validateTokyoRequiredPrefill()
  if (prefillError) {
    purchaseWarning.value = prefillError
    return
  }
  const sku = selectedSku.value
  const available = skuAvailableStock(sku)
  const cartQty = selectedCartQuantity()
  const nextQuantity = cartQty + quantity.value
  const productLimit = normalizeOptionalLimitNumber(product.value?.max_purchase_quantity)
  let effectiveLimit: number | null = productLimit
  if (available !== null) {
    effectiveLimit = effectiveLimit === null ? available : Math.min(effectiveLimit, available)
  }
  if (effectiveLimit !== null && nextQuantity > effectiveLimit) {
    if (available !== null && effectiveLimit === available && (productLimit === null || available <= productLimit)) {
      purchaseWarning.value = available > 0
        ? (cartQty > 0
            ? t('productDetail.addCartStockExceededWithCart', { count: available, cartCount: cartQty })
            : t('productDetail.addCartStockExceeded', { count: available }))
        : t('productDetail.stockUnavailable')
      return
    }
    purchaseWarning.value = cartQty > 0
      ? t('productDetail.addCartLimitExceededWithCart', { count: effectiveLimit, cartCount: cartQty })
      : t('productDetail.addCartLimitExceeded', { count: effectiveLimit })
    return
  }
  cartStore.addItem({
    productId: product.value.id,
    skuId: normalizeSkuId(sku?.id),
    skuCode: String(sku?.sku_code || ''),
    skuSpecValues: (sku?.spec_values && typeof sku.spec_values === 'object') ? sku.spec_values : undefined,
    skuManualStockTotal: normalizeManualStockTotal(sku?.manual_stock_total),
    skuManualStockLocked: normalizeStockNumber(sku?.manual_stock_locked),
    skuManualStockSold: normalizeStockNumber(sku?.manual_stock_sold),
    skuAutoStockAvailable: normalizeStockNumber(sku?.auto_stock_available),
    skuUpstreamStock: normalizeManualStockTotal(sku?.upstream_stock),
    skuStockEnforced: shouldEnforceSkuStock(sku),
    slug: product.value.slug,
    title: product.value.title,
    priceAmount: String(sku?.price_amount || product.value.price_amount || '0.00'),
    image: images.value[0],
    maxPurchaseQuantity: normalizeOptionalLimitNumber(product.value.max_purchase_quantity) ?? undefined,
    purchaseType: product.value.purchase_type,
    fulfillmentType: product.value.fulfillment_type,
    manualFormSchema: product.value.manual_form_schema || {},
    prefillManualFields: buildTokyoPrefillPayload(),
    prefillCouponCode: tokyoCouponCode.value.trim() || undefined,
    paymentChannelIds: Array.isArray(product.value.payment_channel_ids) && product.value.payment_channel_ids.length > 0 ? product.value.payment_channel_ids : undefined,
    quantity: quantity.value,
  }, quantity.value)
  toast.success(t('toast.addedToCart'))
}

const buyNow = async () => {
  purchaseWarning.value = ''
  if (!canPurchase.value) return
  if (!product.value) return
  if (requiresLogin.value) {
    router.push(`/auth/login?redirect=${encodeURIComponent(route.fullPath)}`)
    return
  }
  const prefillError = validateTokyoRequiredPrefill()
  if (prefillError) {
    purchaseWarning.value = prefillError
    return
  }

  const sku = selectedSku.value
  const available = skuAvailableStock(sku)
  const productLimit = normalizeOptionalLimitNumber(product.value?.max_purchase_quantity)
  let limit: number | null = productLimit
  if (available !== null) {
    limit = limit === null ? available : Math.min(limit, available)
  }
  if (limit !== null && quantity.value > limit) {
    purchaseWarning.value = available !== null && limit === available
      ? (available > 0 ? t('productDetail.addCartStockExceeded', { count: available }) : t('productDetail.stockUnavailable'))
      : t('productDetail.addCartLimitExceeded', { count: limit })
    return
  }

  buyNowStore.setItem({
    productId: product.value.id,
    skuId: normalizeSkuId(sku?.id),
    skuCode: String(sku?.sku_code || ''),
    skuSpecValues: (sku?.spec_values && typeof sku.spec_values === 'object') ? sku.spec_values : undefined,
    skuManualStockTotal: normalizeManualStockTotal(sku?.manual_stock_total),
    skuManualStockLocked: normalizeStockNumber(sku?.manual_stock_locked),
    skuManualStockSold: normalizeStockNumber(sku?.manual_stock_sold),
    skuAutoStockAvailable: normalizeStockNumber(sku?.auto_stock_available),
    skuUpstreamStock: normalizeManualStockTotal(sku?.upstream_stock),
    skuStockEnforced: shouldEnforceSkuStock(sku),
    slug: product.value.slug,
    title: product.value.title,
    priceAmount: String(sku?.price_amount || product.value.price_amount || '0.00'),
    image: images.value[0],
    maxPurchaseQuantity: normalizeOptionalLimitNumber(product.value.max_purchase_quantity) ?? undefined,
    purchaseType: product.value.purchase_type,
    fulfillmentType: product.value.fulfillment_type,
    manualFormSchema: product.value.manual_form_schema || {},
    prefillManualFields: buildTokyoPrefillPayload(),
    prefillCouponCode: tokyoCouponCode.value.trim() || undefined,
    paymentChannelIds: Array.isArray(product.value.payment_channel_ids) && product.value.payment_channel_ids.length > 0 ? product.value.payment_channel_ids : undefined,
    quantity: quantity.value,
  })
  router.push('/checkout?mode=buynow')
}

// Mobile bar price display computed properties
const mobileBarShowMemberPrice = computed(() => {
  if (!selectedSku.value || !hasMemberPrice.value) return false
  const promoPrice = hasSkuPromotionPrice(selectedSku.value) ? getSkuPromotionPriceAmount(selectedSku.value) : selectedSku.value.price_amount
  return selectedSkuMemberPrice.value! < Number(promoPrice)
})
const mobileBarMemberPriceDisplay = computed(() => {
  if (!selectedSkuMemberPrice.value) return ''
  return formatPrice(selectedSkuMemberPrice.value, siteCurrency.value)
})
const mobileBarShowSkuPromotionPrice = computed(() => {
  if (mobileBarShowMemberPrice.value) return false
  return !!selectedSku.value && hasSkuPromotionPrice(selectedSku.value)
})
const mobileBarSkuPromotionPriceDisplay = computed(() => {
  if (!selectedSku.value) return ''
  return formatPrice(getSkuPromotionPriceAmount(selectedSku.value), siteCurrency.value)
})
const mobileBarShowSkuPrice = computed(() => {
  if (mobileBarShowMemberPrice.value || mobileBarShowSkuPromotionPrice.value) return false
  return !!selectedSku.value
})
const mobileBarSkuPriceDisplay = computed(() => {
  if (!selectedSku.value) return ''
  return formatPrice(selectedSku.value.price_amount, siteCurrency.value)
})
const mobileBarShowProductPromotionPrice = computed(() => {
  if (selectedSku.value) return false
  return product.value ? hasPromotionPrice(product.value) : false
})
const mobileBarProductPromotionPriceDisplay = computed(() => {
  if (!product.value) return ''
  return formatPrice(getPromotionPriceAmount(product.value), siteCurrency.value)
})
const mobileBarProductPriceDisplay = computed(() => {
  if (!product.value) return ''
  return formatPrice(product.value.price_amount, siteCurrency.value)
})

const goLogin = () => {
  router.push(`/auth/login?redirect=${encodeURIComponent(route.fullPath)}`)
}

const loadProduct = async () => {
  loading.value = true
  try {
    const slug = route.params.slug as string
    const response = await productAPI.detail(slug)
    product.value = response.data.data || null
    tokyoPrefillValues.value = {}
    tokyoCouponCode.value = ''
    if (images.value.length > 0) {
      currentImage.value = images.value[0] || ''
    }
    syncSelectedSku()
    // Setup IntersectionObserver after product loads
    await nextTick()
    setupMobileBarObserver()
  } catch (error) {
    console.error('Failed to load product:', error)
    product.value = null
    selectedSkuId.value = 0
  } finally {
    loading.value = false
  }
}

const setupMobileBarObserver = () => {
  if (observer) observer.disconnect()
  if (!purchaseActionsRef.value) return
  observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[0]
      if (entry) {
        showMobileBar.value = !entry.isIntersecting
      }
    },
    { threshold: 0.1 }
  )
  observer.observe(purchaseActionsRef.value)
}

const debouncedLoadProduct = debounceAsync(loadProduct, 300)

const canonicalUrl = computed(() => {
  if (!product.value?.slug) return ''
  return `${window.location.origin}/products/${product.value.slug}`
})

useHead({
  title: () => product.value ? getLocalizedText(product.value.title) : '',
  link: () => {
    if (!canonicalUrl.value) return []
    return [{ rel: 'canonical', href: canonicalUrl.value }]
  },
  meta: () => {
    if (!product.value) return []
    const seoMeta = product.value.seo_meta || {}
    const seoKeywords = getLocalizedText(seoMeta.keywords) || (typeof seoMeta.keywords === 'string' ? seoMeta.keywords : '')
    const seoDescription = getLocalizedText(seoMeta.description) || (typeof seoMeta.description === 'string' ? seoMeta.description : '')
    const tags = []

    if (seoKeywords) tags.push({ name: 'keywords', content: seoKeywords })
    if (seoDescription) tags.push({ name: 'description', content: seoDescription })

    tags.push({ property: 'og:type', content: 'product' })
    if (product.value.title) {
      tags.push({ property: 'og:title', content: getLocalizedText(product.value.title) })
    }
    if (seoDescription) {
      tags.push({ property: 'og:description', content: seoDescription })
    }
    if (images.value && images.value.length > 0) {
      tags.push({ property: 'og:image', content: images.value[0] })
    }
    if (canonicalUrl.value) {
      tags.push({ property: 'og:url', content: canonicalUrl.value })
    }

    tags.push({ name: 'twitter:card', content: 'summary_large_image' })
    if (product.value.title) {
      tags.push({ name: 'twitter:title', content: getLocalizedText(product.value.title) })
    }
    if (seoDescription) {
      tags.push({ name: 'twitter:description', content: seoDescription })
    }
    if (images.value && images.value.length > 0) {
      tags.push({ name: 'twitter:image', content: images.value[0] })
    }

    return tags
  },
  script: () => {
    if (!product.value) return []
    const title = getLocalizedText(product.value.title)
    const seoMeta = product.value.seo_meta || {}
    const description = getLocalizedText(seoMeta.description) || (typeof seoMeta.description === 'string' ? seoMeta.description : '')
    const priceAmount = product.value.price_amount || '0'
    const currency = siteCurrency.value || 'CNY'

    const jsonLd: Record<string, any> = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: title,
      url: canonicalUrl.value || window.location.href,
      offers: {
        '@type': 'Offer',
        price: priceAmount,
        priceCurrency: currency,
        availability: product.value.stock_status === 'out_of_stock'
          ? 'https://schema.org/OutOfStock'
          : 'https://schema.org/InStock',
      },
    }
    if (description) jsonLd.description = description
    if (images.value.length > 0) jsonLd.image = images.value
    if (product.value.category?.name) {
      jsonLd.category = getLocalizedText(product.value.category.name)
    }

    return [{
      type: 'application/ld+json',
      innerHTML: JSON.stringify(jsonLd),
    }]
  },
})

onMounted(() => {
  loadProduct()
})

watch(
  () => selectedSkuId.value,
  () => {
    purchaseWarning.value = ''
    quantity.value = 1
  }
)

watch(quantityEffectiveLimit, (limit) => {
  if (limit !== null && quantity.value > limit) {
    quantity.value = Math.max(1, limit)
  }
})

onUnmounted(() => {
  debouncedLoadProduct.cancel()
  if (observer) {
    observer.disconnect()
    observer = null
  }
})
</script>
