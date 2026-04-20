<template>
  <div class="home-page min-h-screen theme-page">
    <template v-if="templateMode === 'list'">
      <section v-if="showHeroSection" class="relative z-10 border-b theme-border pt-24 pb-10">
        <div class="container mx-auto px-4">
          <div class="relative overflow-hidden rounded-2xl border theme-panel"
            @touchstart="onBannerTouchStart"
            @touchend="onBannerTouchEnd">
            <Transition name="banner-fade" mode="out-in">
              <img v-if="!bannerLoading && heroImage" :src="heroImage" :key="heroImage" class="absolute inset-0 h-full w-full object-cover" />
            </Transition>
            <div class="absolute inset-0 bg-black/50"></div>
            <div v-if="bannerLoading" class="relative flex min-h-[200px] flex-col justify-between p-5 sm:min-h-[240px] sm:p-6 md:min-h-[320px] md:p-10">
              <div class="space-y-3">
                <div class="h-5 w-24 theme-skeleton rounded-full" style="background: rgba(255,255,255,0.35)"></div>
                <div class="h-8 max-w-3xl theme-skeleton rounded-xl md:h-10" style="background: rgba(255,255,255,0.35)"></div>
                <div class="h-4 max-w-2xl theme-skeleton rounded-lg" style="background: rgba(255,255,255,0.3)"></div>
              </div>
            </div>
            <div v-else class="relative flex min-h-[200px] flex-col justify-between p-5 sm:min-h-[240px] sm:p-6 md:min-h-[320px] md:p-10">
              <div v-if="bannerCount > 1" class="mb-3 flex items-center justify-end gap-2">
                <button type="button"
                  class="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-black/20 text-white transition hover:bg-black/35 md:h-9 md:w-9"
                  @click="handlePrevHeroBanner" :aria-label="t('common.previousBanner')">
                  <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <button type="button"
                  class="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-black/20 text-white transition hover:bg-black/35 md:h-9 md:w-9"
                  @click="handleNextHeroBanner" :aria-label="t('common.nextBanner')">
                  <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
              <div class="space-y-2 sm:space-y-3">
                <span class="theme-badge theme-badge-inverse gap-2 text-xs font-semibold uppercase tracking-wider">
                  <span class="h-2 w-2 rounded-full bg-emerald-300"></span>
                  {{ heroBadge }}
                </span>
                <h1 class="max-w-4xl text-xl font-semibold tracking-[-0.02em] text-white sm:text-2xl md:text-3xl">
                  {{ heroTitle }}
                </h1>
                <p class="max-w-3xl text-xs leading-relaxed text-gray-100 sm:text-sm">
                  {{ heroSubtitle }}
                </p>
              </div>
              <div v-if="bannerCount > 1" class="mt-4 flex items-center gap-2">
                <button v-for="(_, bIdx) in banners" :key="`list-dot-${bIdx}`" type="button"
                  class="h-2 rounded-full transition-all"
                  :class="bIdx === currentBannerIndex ? 'w-6 bg-white' : 'w-2 bg-white/45 hover:bg-white/70'"
                  @click="selectHeroBanner(bIdx)"></button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="relative z-10 pb-6" :class="showHeroSection ? 'pt-6' : 'pt-24'">
        <div class="container mx-auto px-4">
          <div class="flex flex-col lg:flex-row gap-6">
            <CategorySidebar
              :categories="listCategoryGroups"
              :selected-category="listSelectedCategory"
              :expanded-parent-ids="listExpandedParentIds"
              :show-drawer="listShowFilterDrawer"
              compact
              @select-category="listSelectCategory"
              @toggle-parent="listToggleParentCategory"
              @update:show-drawer="listShowFilterDrawer = $event"
            />

            <main class="flex-1 min-w-0">
              <div class="relative mb-4">
                <div class="absolute inset-y-0 left-3.5 flex items-center pointer-events-none">
                  <svg class="w-4 h-4 theme-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  v-model="listSearchQuery"
                  type="text"
                  class="w-full h-10 pl-10 pr-10 rounded-xl border theme-panel text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 theme-text-primary placeholder:theme-text-muted transition-shadow"
                  :placeholder="t('products.searchBoxPlaceholder')"
                  @keydown.enter="listOnSearch"
                />
                <button
                  v-if="listSearchQuery"
                  type="button"
                  class="absolute inset-y-0 right-3 flex items-center theme-text-muted hover:theme-text-primary transition-colors"
                  @click="listClearSearch"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div v-if="listLoading" class="space-y-6">
                <div v-for="i in 3" :key="i">
                  <div class="flex items-center gap-2 mb-3 px-0.5">
                    <div class="h-5 w-5 rounded theme-skeleton"></div>
                    <div class="h-4 w-28 rounded theme-skeleton"></div>
                  </div>
                  <div class="space-y-2">
                    <div v-for="j in 3" :key="j"
                      class="theme-panel rounded-xl border flex items-center h-[72px]">
                      <div class="w-14 h-14 m-2 rounded-lg theme-skeleton flex-shrink-0"></div>
                      <div class="flex-1 px-3 py-2 space-y-2">
                        <div class="h-3.5 w-1/3 rounded theme-skeleton"></div>
                        <div class="h-3 w-1/4 rounded theme-skeleton"></div>
                      </div>
                      <div class="px-4 py-2">
                        <div class="h-4 w-14 rounded theme-skeleton"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div v-else-if="listProductGroups.length > 0" class="space-y-6">
                <div v-for="group in listProductGroups" :key="group.categoryId ?? 'uncategorized'">
                  <div class="flex items-center gap-2 mb-3 px-0.5">
                    <span class="w-1 h-5 rounded-full theme-accent-stick flex-shrink-0"></span>
                    <img v-if="group.categoryIcon" :src="getImageUrl(group.categoryIcon)"
                      :alt="group.categoryName" loading="lazy" class="h-5 w-5 rounded object-cover flex-shrink-0" />
                    <span class="text-sm font-semibold theme-text-primary truncate">{{ group.categoryName }}</span>
                    <span class="text-xs theme-text-muted">({{ group.products.length }})</span>
                  </div>
                  <div class="space-y-2">
                    <ProductListItem
                      v-for="(product, idx) in group.products"
                      :key="product.id"
                      :product="product"
                      :index="idx"
                      :animation-step="20"
                      @click="goToProduct"
                      @quick-buy="openQuickBuy"
                    />
                  </div>
                </div>

                <PaginationNav
                  :current-page="listCurrentPage"
                  :total-pages="listTotalPages"
                  compact
                  @change-page="listChangePage"
                />
              </div>

              <div v-else class="text-center py-16 border theme-panel-soft rounded-2xl backdrop-blur-sm">
                <svg class="w-16 h-16 mx-auto theme-text-muted mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                    d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
                <p class="theme-text-muted text-lg">{{ t('products.empty') }}</p>
              </div>
            </main>
          </div>
        </div>
      </section>
    </template>

    <template v-else-if="templateMode === 'tokyo'">
      <section class="tokyo-page-home">
        <div class="tokyo-shell-page">
          <section class="tokyo-shop-layout">
            <button
              type="button"
              class="tokyo-mobile-sidebar-backdrop"
              :class="{ 'is-open': listShowFilterDrawer }"
              :aria-label="t('products.closeFilter')"
              @click="listShowFilterDrawer = false"
            ></button>

            <aside class="panel tokyo-sidebar-panel" :class="{ 'is-open': listShowFilterDrawer }">
              <div class="panel-header tokyo-index-heading">
                <div class="tokyo-index-heading-copy">
                  <span class="panel-kicker">Categories</span>
                  <h2 class="panel-title tokyo-index-panel-title">商品分类</h2>
                </div>
                <button
                  type="button"
                  class="tokyo-mobile-sidebar-close"
                  :aria-label="t('products.closeFilter')"
                  @click="listShowFilterDrawer = false"
                >
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div class="panel-body">
                <div class="tokyo-category-tree">
                  <div class="tokyo-category-node">
                    <div class="tokyo-category-row">
                      <button
                        type="button"
                        class="tokyo-category-link tokyo-category-link-all"
                        :class="{ 'is-active': listSelectedCategory === null }"
                        @click="selectTokyoCategory(null)"
                      >
                        <span class="tokyo-category-copy">
                          <span class="tokyo-category-name">{{ tokyoAllProductsLabel }}</span>
                          <span class="tokyo-category-side">
                            <span class="tokyo-category-count">{{ tokyoAllCategoryCount }}</span>
                          </span>
                        </span>
                      </button>
                    </div>
                  </div>

                  <div
                    v-for="group in listCategoryGroups"
                    :key="group.id"
                    class="tokyo-category-node"
                  >
                    <div class="tokyo-category-row">
                      <button
                        v-if="group.children.length > 0"
                        type="button"
                        class="tokyo-category-toggle"
                        :class="{ 'is-expanded': listExpandedParentIds.includes(group.id) }"
                        @click="listToggleParentCategory(group.id)"
                      >
                        <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        class="tokyo-category-link"
                        :class="{ 'is-active': listSelectedCategory === group.id }"
                        @click="selectTokyoCategory(group.id)"
                      >
                        <span
                          v-if="group.icon"
                          class="tokyo-category-icon"
                          :style="{ backgroundImage: `url('${getImageUrl(group.icon)}')` }"
                        ></span>
                        <span class="tokyo-category-copy">
                          <span class="tokyo-category-name">{{ getLocalizedText(group.name) }}</span>
                          <span class="tokyo-category-side">
                            <span class="tokyo-category-count">{{ getTokyoCategoryCount(group.id) }}</span>
                          </span>
                        </span>
                      </button>
                    </div>

                    <div
                      v-if="group.children.length > 0 && listExpandedParentIds.includes(group.id)"
                      class="tokyo-category-children"
                    >
                      <div
                        v-for="child in group.children"
                        :key="child.id"
                        class="tokyo-category-row tokyo-category-row-child"
                      >
                        <button
                          type="button"
                          class="tokyo-category-link"
                          :class="{ 'is-active': listSelectedCategory === child.id }"
                          @click="selectTokyoCategory(child.id)"
                        >
                          <span
                            v-if="child.icon"
                            class="tokyo-category-icon"
                            :style="{ backgroundImage: `url('${getImageUrl(child.icon)}')` }"
                          ></span>
                          <span class="tokyo-category-copy">
                            <span class="tokyo-category-name">{{ getLocalizedText(child.name) }}</span>
                            <span class="tokyo-category-side">
                              <span class="tokyo-category-count">{{ getTokyoCategoryCount(child.id) }}</span>
                            </span>
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </aside>

            <section class="panel tokyo-catalog-panel">
              <div class="panel-header tokyo-catalog-heading">
                <div class="tokyo-index-heading-copy">
                  <span class="panel-kicker">Catalog</span>
                  <h2 class="panel-title tokyo-index-panel-title">{{ tokyoHeadingTitle }}</h2>
                </div>

                <div class="tokyo-catalog-tools">
                  <div class="tokyo-mobile-filter-actions">
                    <button type="button" class="tokyo-button tokyo-button-light tokyo-mobile-filter-trigger" @click="listShowFilterDrawer = true">
                      <span class="tokyo-mobile-filter-trigger-main">
                        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                        </svg>
                        <span>{{ tokyoFilterLabel }}</span>
                      </span>
                      <span
                        v-if="listSelectedCategory !== null"
                        class="tokyo-mobile-filter-clear"
                        :title="tokyoClearFilterLabel"
                        @click.stop="clearTokyoCategoryFilter"
                      >
                        <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </span>
                    </button>
                  </div>

                  <form class="tokyo-search-combo" @submit.prevent="listOnSearch">
                    <label class="tokyo-searchbox tokyo-searchbox-combo">
                      <svg class="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      <input
                        v-model="listSearchQuery"
                        type="search"
                        :placeholder="t('products.searchBoxPlaceholder')"
                      />
                    </label>
                    <button type="submit" class="tokyo-button tokyo-button-dark">
                      <svg class="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      <span>{{ t('products.searchSubmit') }}</span>
                    </button>
                  </form>
                </div>
              </div>

              <div class="panel-body tokyo-catalog-body">
                <div class="tokyo-table-wrap" :class="{ 'is-loading': tokyoInitialLoading }">
                  <div class="tokyo-table-loading" aria-hidden="true">
                    <span class="tokyo-table-loading-spinner"></span>
                    <span class="tokyo-table-loading-text">{{ tokyoInitialLoading ? '正在加载商品列表...' : '' }}</span>
                  </div>

                  <table class="tokyo-commodity-table">
                    <colgroup>
                      <col class="tokyo-commodity-col-main">
                      <col class="tokyo-commodity-col-price">
                      <col class="tokyo-commodity-col-stock">
                      <col class="tokyo-commodity-col-sold">
                      <col class="tokyo-commodity-col-action">
                    </colgroup>
                    <thead>
                      <tr>
                        <th>{{ t('products.tableProduct') }}</th>
                        <th>{{ t('products.tablePrice') }}</th>
                        <th>{{ t('products.tableStock') }}</th>
                        <th>{{ t('products.tableSales') }}</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody class="item-list">
                      <template v-if="tokyoInitialLoading">
                        <tr
                          v-for="index in 8"
                          :key="`tokyo-loading-${index}`"
                          class="tokyo-skeleton-row"
                        >
                          <td class="tokyo-commodity-main">
                            <div class="tokyo-commodity-anchor">
                              <span class="tokyo-skeleton-thumb"></span>
                              <span class="tokyo-skeleton-copy">
                                <span></span>
                                <span></span>
                              </span>
                            </div>
                          </td>
                          <td><span class="tokyo-skeleton-cell"></span></td>
                          <td><span class="tokyo-skeleton-cell"></span></td>
                          <td><span class="tokyo-skeleton-cell"></span></td>
                          <td><span class="tokyo-skeleton-action"></span></td>
                        </tr>
                      </template>

                      <tr v-else-if="listProducts.length === 0" class="tokyo-empty-row">
                        <td colspan="5">{{ t('products.empty') }}</td>
                      </tr>

                      <template v-else>
                        <tr
                          v-for="product in listProducts"
                          :key="product.id"
                          class="tokyo-commodity-row"
                          @click="goToProduct(product.slug)"
                        >
                          <td class="tokyo-commodity-main">
                            <div class="tokyo-commodity-anchor">
                              <div
                                class="tokyo-commodity-thumb"
                                :style="{ backgroundImage: `url('${getTokyoThumb(product)}')` }"
                              ></div>
                              <div class="tokyo-commodity-copy">
                                <span class="tokyo-commodity-name">{{ getLocalizedText(product.title) }}</span>
                                <div class="tokyo-commodity-tags">
                                  <span class="tokyo-pill tokyo-pill-mobile-meta tokyo-pill-mobile-price">{{ formatTokyoPrice(product) }}</span>
                                  <span class="tokyo-pill tokyo-pill-mobile-meta">{{ `库存 ${getTokyoStockText(product)}` }}</span>
                                  <span class="tokyo-pill tokyo-pill-mobile-meta">{{ `销量 ${getTokyoSalesText(product)}` }}</span>
                                  <span
                                    v-for="tag in getTokyoTags(product)"
                                    :key="`${product.id}-${tag.text}`"
                                    class="tokyo-pill"
                                    :class="tag.kind === 'success' ? 'tokyo-pill-success' : 'tokyo-pill-primary'"
                                  >
                                    {{ tag.text }}
                                  </span>
                                </div>
                                <div class="tokyo-commodity-mobile-actions">
                                  <button
                                    type="button"
                                    class="tokyo-button tokyo-button-dark tokyo-buy-button tokyo-buy-button-mobile"
                                    :disabled="isSoldOut(product)"
                                    :aria-label="t('products.quickBuy')"
                                    @click.stop="openQuickBuy(product)"
                                  >
                                    <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13l-1.3 2.6a1 1 0 00.9 1.4H19M7 13l.4 2M10 21a1 1 0 100-2 1 1 0 000 2zm8 1a1 1 0 100-2 1 1 0 000 2z" />
                                    </svg>
                                  </button>
                                </div>
                              </div>
                            </div>
                          </td>
                          <td class="tokyo-commodity-price">
                            <div class="tokyo-price-wrap">
                              <span class="tokyo-price-value">{{ formatTokyoPrice(product) }}</span>
                            </div>
                          </td>
                          <td class="tokyo-commodity-muted">{{ getTokyoStockText(product) }}</td>
                          <td class="tokyo-commodity-muted">{{ getTokyoSalesText(product) }}</td>
                          <td class="tokyo-commodity-action">
                            <button
                              type="button"
                              class="tokyo-button tokyo-button-dark tokyo-buy-button"
                              :disabled="isSoldOut(product)"
                              @click.stop="openQuickBuy(product)"
                            >
                              {{ t('products.quickBuy') }}
                            </button>
                          </td>
                        </tr>
                      </template>
                    </tbody>
                  </table>
                </div>

                <div v-if="listTotalPages > 1" class="mt-5">
                  <PaginationNav
                    :current-page="listCurrentPage"
                    :total-pages="listTotalPages"
                    compact
                    @change-page="listChangePage"
                  />
                </div>
              </div>
            </section>
          </section>
        </div>
      </section>
    </template>

    <template v-else>
      <section v-if="showHeroSection" class="relative z-10 border-b theme-border pt-24 pb-10">
        <div class="container mx-auto px-4">
          <div class="relative overflow-hidden rounded-2xl border theme-panel"
            @touchstart="onBannerTouchStart"
            @touchend="onBannerTouchEnd">
            <Transition name="banner-fade" mode="out-in">
              <img v-if="!bannerLoading && heroImage" :src="heroImage" :key="heroImage" class="absolute inset-0 h-full w-full object-cover" />
            </Transition>
            <div class="absolute inset-0 bg-black/50"></div>

            <div v-if="bannerLoading" class="relative flex min-h-[260px] flex-col justify-between p-5 sm:min-h-[320px] sm:p-6 md:min-h-[420px] md:p-12">
              <div class="mb-4 flex items-center justify-end">
                <span class="theme-badge theme-badge-inverse text-xs font-medium">
                  {{ t('common.loading') }}
                </span>
              </div>
              <div class="space-y-4">
                <div class="h-6 w-28 theme-skeleton rounded-full" style="background: rgba(255,255,255,0.35)"></div>
                <div class="h-10 max-w-4xl theme-skeleton rounded-xl md:h-14" style="background: rgba(255,255,255,0.35)"></div>
                <div class="h-5 max-w-3xl theme-skeleton rounded-lg" style="background: rgba(255,255,255,0.3)"></div>
              </div>
              <div class="flex flex-wrap items-center gap-3 pt-6">
                <div class="h-11 w-36 theme-skeleton rounded-lg" style="background: rgba(255,255,255,0.35)"></div>
                <div class="h-11 w-28 theme-skeleton rounded-lg" style="background: rgba(255,255,255,0.25)"></div>
              </div>
            </div>

            <div v-else class="relative flex min-h-[260px] flex-col justify-between p-5 sm:min-h-[320px] sm:p-6 md:min-h-[420px] md:p-12">
              <div v-if="bannerCount > 1" class="mb-4 flex items-center justify-end gap-2">
                <button type="button" class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-black/20 text-white transition hover:bg-black/35 md:h-10 md:w-10" @click="handlePrevHeroBanner" :aria-label="t('common.previousBanner')">
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <button type="button" class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-black/20 text-white transition hover:bg-black/35 md:h-10 md:w-10" @click="handleNextHeroBanner" :aria-label="t('common.nextBanner')">
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>

              <div class="space-y-3 sm:space-y-4">
                <span class="theme-badge theme-badge-inverse gap-2 text-xs font-semibold uppercase tracking-wider">
                  <span class="h-2 w-2 rounded-full bg-emerald-300"></span>
                  {{ heroBadge }}
                </span>
                <h1 class="max-w-4xl text-2xl font-semibold tracking-[-0.02em] text-white sm:text-3xl md:text-[2.85rem]">
                  {{ heroTitle }}
                </h1>
                <p class="max-w-3xl text-xs leading-relaxed text-gray-100 sm:text-sm md:text-base">
                  {{ heroSubtitle }}
                </p>
              </div>

              <div class="flex flex-wrap items-center gap-3 pt-5 sm:pt-6">
                <button type="button" @click="goToHeroLink" class="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-gray-900 transition hover:scale-105 sm:min-h-[44px] sm:px-5 sm:py-3">
                  {{ heroPrimaryButtonText }}
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </button>
                <router-link v-if="!hasHeroLink" to="/products" class="inline-flex min-h-[40px] items-center rounded-lg border border-white/30 px-4 py-2.5 text-sm font-medium text-white transition hover:border-white hover:bg-white/10 sm:min-h-[44px] sm:px-5 sm:py-3">
                  {{ t('home.featured.viewAll') }}
                </router-link>
              </div>

              <div v-if="bannerCount > 1" class="mt-5 flex items-center gap-2">
                <button v-for="(_, index) in banners" :key="`hero-dot-${index}`" type="button" class="h-2.5 rounded-full transition-all" :class="index === currentBannerIndex ? 'w-7 bg-white' : 'w-2.5 bg-white/45 hover:bg-white/70'" @click="selectHeroBanner(index)" :aria-label="t('common.switchBanner', { n: index + 1 })"></button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="featured" class="relative z-10 pb-14" :class="showHeroSection ? 'pt-14' : 'pt-32 md:pt-36'">
        <div class="container mx-auto px-4">
          <div class="mb-8 flex items-end justify-between gap-4">
            <div>
              <h2 class="theme-section-heading text-3xl md:text-4xl">{{ t('home.featured.title') }}</h2>
              <p class="mt-2 text-sm theme-text-secondary">{{ t('home.featured.description') }}</p>
            </div>
            <router-link v-if="!hasHeroLink" to="/products" class="text-sm font-semibold theme-link-muted">
              {{ t('home.featured.viewAll') }}
            </router-link>
          </div>

          <div v-if="products.length > 0" class="grid grid-cols-2 gap-3 md:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            <ProductCard v-for="(product, idx) in products" :key="product.id" :product="product" :index="idx" :animation-step="60" @click="goToProduct" @quick-buy="openQuickBuy" />
          </div>
          <div v-else class="rounded-2xl border border-dashed theme-border py-16 text-center theme-text-muted theme-slide-up">
            <svg class="mx-auto h-16 w-16 mb-4 theme-text-muted opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            {{ t('home.featured.empty') }}
          </div>
        </div>
      </section>

      <template v-if="latestSectionVisible">
        <hr class="theme-section-divider mx-4 md:mx-auto md:max-w-6xl" />

        <section class="relative z-10 py-12">
          <div class="container mx-auto px-4">
            <div class="mb-6 flex items-end justify-between gap-4">
              <div>
                <h2 class="theme-section-heading text-[1.7rem]">{{ t('home.latest.title') }}</h2>
                <p class="mt-1 text-sm theme-text-secondary">{{ t('home.latest.description') }}</p>
              </div>
              <div class="flex items-center gap-3 text-sm">
                <router-link v-if="blogEnabled" to="/blog" class="theme-link-muted">{{ t('nav.blog') }}</router-link>
                <router-link v-if="noticeEnabled" to="/notice" class="theme-link-muted">{{ t('nav.notice') }}</router-link>
              </div>
            </div>

            <div v-if="posts.length > 0" class="grid grid-cols-1 gap-5 md:grid-cols-3">
              <article v-for="post in posts" :key="post.id" class="cursor-pointer rounded-xl border theme-panel p-5 transition hover:shadow-md" @click="goToPost(post.slug)">
                <div class="mb-2 text-xs theme-text-muted">{{ formatDate(post.created_at) }}</div>
                <h3 class="line-clamp-2 text-base font-semibold">{{ getLocalizedText(post.title) }}</h3>
                <p class="mt-2 line-clamp-2 text-sm theme-text-secondary">{{ getLocalizedText(post.summary) }}</p>
                <div class="mt-4 text-sm font-medium theme-link">{{ t('blog.readMore') }}</div>
              </article>
            </div>
            <div v-else class="rounded-2xl border border-dashed theme-border py-12 text-center theme-text-muted">
              {{ t('blog.empty') }}
            </div>
          </div>
        </section>
      </template>
    </template>

    <ProductQuickBuy
      v-if="quickBuyProduct"
      :product="quickBuyProduct"
      :visible="quickBuyVisible"
      @update:visible="quickBuyVisible = $event"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { postAPI, productAPI } from '../api'
import { getFirstImageUrl, getImageUrl } from '../utils/image'
import { useLocalized, useProductLabels } from '../composables/useProduct'
import { useBannerCarousel } from '../composables/useBannerCarousel'
import { useProductList } from '../composables/useProductList'
import { useProductListGroups } from '../composables/useProductListGroups'
import { useAppStore } from '../stores/app'
import ProductCard from '../components/ProductCard.vue'
import ProductListItem from '../components/ProductListItem.vue'
import ProductQuickBuy from '../components/ProductQuickBuy.vue'
import CategorySidebar from '../components/CategorySidebar.vue'
import PaginationNav from '../components/PaginationNav.vue'

const router = useRouter()
const { t, locale } = useI18n()
const { getLocalizedText } = useLocalized()
const { getStockStatusLabel, isSoldOut, hasPromotionPrice, getPromotionPriceAmount } = useProductLabels()
const appStore = useAppStore()

const templateMode = computed(() => appStore.config?.template_mode || 'card')
const tokyoFilterLabel = computed(() => {
  const separator = String(locale.value).startsWith('en') ? ' ' : ''
  return `${t('products.filter')}${separator}${t('products.categories')}`
})
const tokyoClearFilterLabel = computed(() => t('products.clearFilters'))
const tokyoAllProductsLabel = computed(() => {
  if (String(locale.value).startsWith('en')) return 'All Products'
  if (String(locale.value).toLowerCase().includes('tw') || String(locale.value).toLowerCase().includes('hk')) return '全部商品'
  return '全部商品'
})
const navBuiltin = computed(() => (appStore.config?.nav_config as { builtin?: Record<string, boolean> } | undefined)?.builtin)
const blogEnabled = computed(() => navBuiltin.value?.blog !== false)
const noticeEnabled = computed(() => navBuiltin.value?.notice !== false)
const latestSectionVisible = computed(() => blogEnabled.value || noticeEnabled.value)

const products = ref<any[]>([])
const posts = ref<any[]>([])
const quickBuyProduct = ref<any>(null)
const quickBuyVisible = ref(false)

const openQuickBuy = (product: any) => {
  quickBuyProduct.value = product
  quickBuyVisible.value = true
}

const {
  banners,
  bannerLoading,
  currentBannerIndex,
  bannerCount,
  showHeroSection,
  heroImage,
  heroBadge,
  heroTitle,
  heroSubtitle,
  hasHeroLink,
  heroPrimaryButtonText,
  loadBanners,
  handleNextHeroBanner,
  handlePrevHeroBanner,
  selectHeroBanner,
  goToHeroLink,
  onBannerTouchStart,
  onBannerTouchEnd,
  stopHeroAutoPlay,
} = useBannerCarousel()

const {
  loading: listLoading,
  products: listProducts,
  selectedCategory: listSelectedCategory,
  searchQuery: listSearchQuery,
  currentPage: listCurrentPage,
  totalPages: listTotalPages,
  showFilterDrawer: listShowFilterDrawer,
  expandedParentIds: listExpandedParentIds,
  categoryGroups: listCategoryGroups,
  categoryMap: listCategoryMap,
  selectCategory: listSelectCategory,
  toggleParentCategory: listToggleParentCategory,
  changePage: listChangePage,
  clearSearch: listClearSearch,
  onSearch: listOnSearch,
  initialize: listInitialize,
  cleanup: listCleanup,
} = useProductList({
  pageSize: 20,
  homeRouteName: 'home',
  preserveHomeRouteOnCategorySelect: true,
  defaultToFirstCategory: true,
})

const listProductGroups = useProductListGroups(listProducts, listCategoryMap)

const selectedCategoryName = computed(() => {
  if (listSelectedCategory.value === null) return ''
  const category = listCategoryMap.value.get(listSelectedCategory.value)
  return category ? getLocalizedText(category.name) : ''
})

const tokyoDefaultHeadingTitle = computed(() => {
  const firstGroup = listCategoryGroups.value[0]
  if (!firstGroup) return 'OPENAI'
  return getLocalizedText(firstGroup.name) || 'OPENAI'
})

const tokyoHeadingTitle = computed(() => selectedCategoryName.value || tokyoDefaultHeadingTitle.value || '商品目录')
const tokyoAllCategoryCount = computed(() => listCategoryGroups.value.reduce((sum, group) => {
  return sum + getTokyoCategoryCount(group.id)
}, 0))

const tokyoCategoryCounts = ref<Map<number, number>>(new Map())
const tokyoCategoryCountsReady = ref(false)
const tokyoInitialLoading = computed(() => templateMode.value === 'tokyo' && (listLoading.value || !tokyoCategoryCountsReady.value))

const getTokyoCategoryCount = (categoryId: number) => tokyoCategoryCounts.value.get(categoryId) || 0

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

const getTokyoSalesNumber = (product: any) => {
  const skuRows = Array.isArray(product?.skus) ? product.skus : []
  const skuSold = skuRows.reduce((sum: number, sku: any) => sum + Number(sku?.manual_stock_sold ?? 0), 0)
  const count = Number(product?.valid_order_count ?? skuSold ?? 0)
  if (Number.isFinite(count) && count > 0) return count
  return tokyoSalesFallbackMap[String(product?.slug || '')] || 0
}

const getTokyoSalesText = (product: any) => {
  const count = getTokyoSalesNumber(product)
  return count > 0 ? String(count) : t('products.salesEmpty')
}

const getTokyoThumb = (product: any) => {
  if (product?.images && getFirstImageUrl(product.images)) {
    return getFirstImageUrl(product.images)
  }
  if (product?.category?.icon) {
    return getImageUrl(product.category.icon)
  }
  return ''
}

const getTokyoTags = (product: any) => {
  const rawTags = Array.isArray(product?.tags) ? product.tags.filter(Boolean).slice(0, 2) : []
  return rawTags.map((tag: string, index: number) => ({
    text: tag,
    kind: index === 0 ? 'success' : 'primary',
  }))
}

const getTokyoStockText = (product: any) => {
  if (product?.stock_status === 'out_of_stock' || product?.is_sold_out) return '0'
  const available = Number(product?.manual_stock_available ?? product?.auto_stock_available ?? 0)
  if (!Number.isFinite(available)) return getStockStatusLabel(product)
  if (available >= 300) return '充足'
  if (available >= 100) return '一般'
  if (available > 5) return String(available)
  if (available > 0) return '即将售罄'
  return '0'
}

const formatTokyoPrice = (product: any) => {
  const amount = hasPromotionPrice(product) ? getPromotionPriceAmount(product) : product?.price_amount
  return `¥${Number(amount || 0).toFixed(0)}`
}

const selectTokyoCategory = (categoryId: number | null) => {
  listSelectCategory(categoryId, true)
  listShowFilterDrawer.value = false
}

const clearTokyoCategoryFilter = () => {
  listSelectCategory(null, true)
}

const loadTokyoCategoryCounts = async () => {
  tokyoCategoryCountsReady.value = false
  try {
    const response = await productAPI.list({ page: 1, page_size: 1000 })
    const rows = Array.isArray(response?.data?.data) ? response.data.data : []
    const counts = new Map<number, number>()
    for (const product of rows) {
      const categoryId = Number(product?.category?.id ?? product?.category_id ?? 0)
      if (categoryId <= 0) continue
      counts.set(categoryId, (counts.get(categoryId) || 0) + 1)
    }
    tokyoCategoryCounts.value = counts
  } catch (error) {
    console.error('Failed to load tokyo category counts:', error)
    const counts = new Map<number, number>()
    for (const product of listProducts.value) {
      const categoryId = Number(product?.category?.id ?? product?.category_id ?? 0)
      if (categoryId <= 0) continue
      counts.set(categoryId, (counts.get(categoryId) || 0) + 1)
    }
    tokyoCategoryCounts.value = counts
  } finally {
    tokyoCategoryCountsReady.value = true
  }
}

const formatDate = (dateString: string) => {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString()
}

const goToProduct = (slug: string) => {
  router.push(`/products/${slug}`)
}

const goToPost = (slug: string) => {
  router.push(`/blog/${slug}`)
}

const loadFeaturedProducts = async () => {
  try {
    const response = await productAPI.list({ page: 1, page_size: 15 })
    products.value = response.data.data || []
  } catch (error) {
    console.error('Failed to load products:', error)
  }
}

const loadLatestPosts = async () => {
  if (!latestSectionVisible.value) return
  try {
    const params: Record<string, unknown> = { page: 1, page_size: 3 }
    if (blogEnabled.value && !noticeEnabled.value) params.type = 'blog'
    if (!blogEnabled.value && noticeEnabled.value) params.type = 'notice'
    const response = await postAPI.list(params)
    posts.value = response.data.data || []
  } catch (error) {
    console.error('Failed to load posts:', error)
  }
}

onMounted(async () => {
  if (templateMode.value === 'list' || templateMode.value === 'tokyo') {
    if (templateMode.value === 'list') {
      await Promise.all([loadBanners(), listInitialize()])
      return
    }
    await Promise.all([listInitialize(), loadTokyoCategoryCounts()])
    return
  }

  await Promise.all([loadBanners(), loadFeaturedProducts(), loadLatestPosts()])
})

onUnmounted(() => {
  stopHeroAutoPlay()
  listCleanup()
})
</script>

<style scoped>
.banner-fade-enter-active,
.banner-fade-leave-active {
  transition: opacity 300ms ease;
}

.banner-fade-enter-from,
.banner-fade-leave-to {
  opacity: 0;
}

.tokyo-page-home {
  padding-bottom: 72px;
  margin-top: 0;
  padding-top: 8px;
}

.tokyo-shell-page {
  width: min(1360px, calc(100% - 32px));
  margin: 0 auto;
}

.tokyo-shop-layout {
  display: grid;
  grid-template-columns: minmax(340px, 390px) minmax(0, 1fr);
  gap: 24px;
  align-items: start;
}

.tokyo-shop-layout > .panel,
.tokyo-sidebar-panel,
.tokyo-catalog-panel {
  align-self: start;
  margin-top: 0 !important;
}

.tokyo-catalog-panel {
  position: relative;
  top: 0;
  transform: none !important;
}

.panel {
  border: 1px solid #e0e1e6;
  border-radius: 24px;
  background: #fff;
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.07);
}

.panel-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  padding: 22px 22px 16px;
  border-bottom: 1px solid #e0e1e6;
}

.panel-body {
  padding: 22px;
}

.panel-kicker {
  margin: 0 0 12px;
  color: #60646c;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.panel-title {
  margin: 0;
  color: #000;
  font-size: clamp(1rem, 1.4vw, 1.45rem);
  font-weight: 700;
  letter-spacing: -0.04em;
  line-height: 1.15;
}

.tokyo-index-heading,
.tokyo-catalog-heading {
  min-height: 110px;
}

.tokyo-index-heading {
  align-items: center;
}

.tokyo-index-heading-copy {
  display: grid;
  gap: 6px;
  min-width: 0;
}

.tokyo-sidebar-panel {
  position: sticky;
  top: 104px;
}

.tokyo-category-tree {
  display: grid;
  align-content: start;
  grid-auto-rows: max-content;
  gap: 6px;
  max-height: calc(100vh - 180px);
  overflow-x: hidden;
  overflow-y: auto;
  padding-right: 2px;
}

.tokyo-category-node {
  display: grid;
  gap: 6px;
}

.tokyo-category-children {
  display: grid;
  gap: 6px;
}

.tokyo-category-row {
  display: flex;
  align-items: center;
  gap: 0;
  min-width: 0;
}

.tokyo-category-row-child {
  padding-left: 20px;
}

.tokyo-category-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: 1px solid #e0e1e6;
  border-radius: 999px;
  background: #f0f0f3;
  color: #60646c;
  flex: 0 0 24px;
}

.tokyo-category-toggle.is-expanded svg {
  transform: rotate(90deg);
}

.tokyo-category-toggle svg {
  transition: transform 0.2s ease;
}

.tokyo-category-link {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-width: 0;
  max-width: 100%;
  padding: 8px 10px;
  border: 1px solid transparent;
  border-radius: 999px;
  background: transparent;
  color: #555860;
  font-size: 0.88rem;
  font-weight: 500;
  text-align: left;
  transition: 0.2s ease;
}

.tokyo-category-link:hover,
.tokyo-category-link.is-active {
  border-color: #d9d9e0;
  background: #fff;
  color: #1c2024;
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.07);
}

.tokyo-category-icon {
  width: 24px;
  height: 24px;
  border-radius: 999px;
  border: 1px solid #e0e1e6;
  background: center / cover no-repeat #f0f0f3;
  flex: 0 0 24px;
}

.tokyo-category-copy {
  min-width: 0;
  flex: 1 1 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  overflow: hidden;
}

.tokyo-category-name {
  display: block;
  min-width: 0;
  flex: 1 1 auto;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tokyo-category-side {
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  flex-shrink: 0;
  margin-left: 8px;
}

.tokyo-category-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  height: 22px;
  padding: 0 8px;
  border-radius: 999px;
  background: #f0f0f3;
  color: #60646c;
  font-size: 0.7rem;
  font-weight: 700;
}

.tokyo-catalog-heading {
  position: relative;
  align-items: flex-start;
  padding-right: 404px;
}

.tokyo-catalog-body {
  padding-top: 22px;
}

.tokyo-catalog-tools {
  position: absolute;
  top: 18px;
  right: 22px;
  display: flex;
  align-items: center;
  width: min(100%, 360px);
  min-width: 0;
}

.tokyo-mobile-filter-actions {
  display: contents;
}

.tokyo-mobile-filter-trigger-main {
  display: inline-flex;
  align-items: center;
  gap: 8px;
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

.tokyo-search-combo {
  display: flex;
  align-items: center;
  width: 100%;
  min-width: 0;
  padding: 4px;
  border: 1px solid #d9d9e0;
  border-radius: 999px;
  background: #fff;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.65);
  gap: 6px;
}

.tokyo-searchbox {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  color: #60646c;
}

.tokyo-searchbox-combo {
  flex: 1 1 auto;
  width: auto;
  height: 38px;
  min-width: 0;
  padding: 0 0 0 14px;
  border: 0;
  background: transparent;
  box-shadow: none;
}

.tokyo-searchbox-combo input {
  width: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  color: #1c2024;
  font-size: 0.86rem;
}

.tokyo-searchbox-combo input::placeholder {
  color: #b0b4ba;
}

.tokyo-search-combo .tokyo-button {
  min-height: 34px;
  padding: 0 15px;
  box-shadow: none;
  flex: 0 0 auto;
}

.tokyo-table-wrap {
  position: relative;
  overflow: hidden;
  border: 1px solid #e0e1e6;
  border-radius: 18px;
  background: #fcfcfd;
}

.tokyo-table-loading {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: rgba(252, 252, 253, 0.72);
  backdrop-filter: blur(3px);
  color: #555860;
  font-size: 0.82rem;
  font-weight: 600;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.18s ease;
  z-index: 2;
}

.tokyo-table-wrap.is-loading .tokyo-table-loading {
  opacity: 1;
}

.tokyo-table-loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(28, 32, 36, 0.12);
  border-top-color: rgba(28, 32, 36, 0.84);
  border-radius: 50%;
  animation: tokyo-spin 0.8s linear infinite;
}

.tokyo-commodity-table {
  width: 100%;
  table-layout: fixed;
  border-collapse: separate;
  border-spacing: 0;
}

.tokyo-commodity-col-price {
  width: 108px;
}

.tokyo-commodity-col-stock {
  width: 98px;
}

.tokyo-commodity-col-sold {
  width: 72px;
}

.tokyo-commodity-col-action {
  width: 118px;
}

.tokyo-commodity-table thead th {
  padding: 14px 16px;
  border-bottom: 1px solid #e0e1e6;
  color: #60646c;
  background: rgba(240, 240, 243, 0.6);
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
}

.tokyo-commodity-table thead th:first-child,
.tokyo-commodity-table tbody td:first-child {
  text-align: left;
}

.tokyo-commodity-table thead th:nth-child(2),
.tokyo-commodity-table thead th:nth-child(3),
.tokyo-commodity-table thead th:nth-child(4),
.tokyo-commodity-table tbody td:nth-child(2),
.tokyo-commodity-table tbody td:nth-child(3),
.tokyo-commodity-table tbody td:nth-child(4) {
  text-align: center;
}

.tokyo-commodity-table thead th:nth-child(5),
.tokyo-commodity-table tbody td:nth-child(5) {
  text-align: right;
}

.tokyo-commodity-table tbody td {
  padding: 15px 16px;
  border-bottom: 1px solid #e0e1e6;
  vertical-align: middle;
}

.tokyo-commodity-row {
  transition: background 0.2s ease;
  cursor: pointer;
}

.tokyo-commodity-row:hover {
  background: rgba(255, 255, 255, 0.75);
}

.tokyo-empty-row td {
  text-align: center !important;
  padding: 32px 16px !important;
  color: #60646c;
}

.tokyo-skeleton-row td {
  pointer-events: none;
}

.tokyo-skeleton-thumb,
.tokyo-skeleton-copy span,
.tokyo-skeleton-cell,
.tokyo-skeleton-action {
  display: block;
  overflow: hidden;
  position: relative;
  background: #eceef2;
}

.tokyo-skeleton-thumb::after,
.tokyo-skeleton-copy span::after,
.tokyo-skeleton-cell::after,
.tokyo-skeleton-action::after {
  content: '';
  position: absolute;
  inset: 0;
  transform: translateX(-100%);
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.72), transparent);
  animation: tokyo-skeleton-shimmer 1.1s ease-in-out infinite;
}

.tokyo-skeleton-thumb {
  width: 42px;
  height: 42px;
  border-radius: 14px;
  border: 1px solid #e0e1e6;
  flex: 0 0 42px;
}

.tokyo-skeleton-copy {
  display: grid;
  gap: 8px;
  width: min(320px, 72%);
}

.tokyo-skeleton-copy span:first-child {
  width: 100%;
  height: 13px;
  border-radius: 999px;
}

.tokyo-skeleton-copy span:last-child {
  width: 58%;
  height: 10px;
  border-radius: 999px;
}

.tokyo-skeleton-cell {
  width: 56px;
  height: 12px;
  margin: 0 auto;
  border-radius: 999px;
}

.tokyo-skeleton-action {
  width: 58px;
  height: 30px;
  margin-left: auto;
  border-radius: 999px;
}

@keyframes tokyo-skeleton-shimmer {
  100% {
    transform: translateX(100%);
  }
}

.tokyo-commodity-anchor {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-width: 0;
}

.tokyo-commodity-thumb {
  width: 42px;
  height: 42px;
  border-radius: 14px;
  border: 1px solid #e0e1e6;
  background: center / cover no-repeat #f0f0f3;
  flex: 0 0 42px;
}

.tokyo-commodity-copy {
  display: grid;
  gap: 6px;
  min-width: 0;
}

.tokyo-commodity-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #1c2024;
  font-size: 0.92rem;
  font-weight: 600;
  letter-spacing: -0.03em;
}

.tokyo-commodity-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tokyo-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 21px;
  padding: 0 8px;
  border-radius: 999px;
  background: #f0f0f3;
  color: #555860;
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.tokyo-pill-primary {
  background: rgba(13, 116, 206, 0.1);
  color: #0d74ce;
}

.tokyo-pill-success {
  background: rgba(26, 162, 81, 0.1);
  color: #127b3c;
}

.tokyo-pill-mobile-meta,
.tokyo-pill-mobile-price {
  display: none;
}

.tokyo-price-wrap {
  display: inline-flex;
  align-items: baseline;
  justify-content: center;
  width: 100%;
}

.tokyo-price-value {
  color: #000;
  font-size: 1.05rem;
  font-weight: 800;
  letter-spacing: -0.04em;
  font-variant-numeric: tabular-nums;
}

.tokyo-commodity-muted {
  color: #60646c;
  font-size: 0.88rem;
  font-weight: 500;
}

.tokyo-buy-button {
  min-width: 54px;
  min-height: 34px;
  padding: 0 15px;
  font-size: 0.78rem;
}

.tokyo-commodity-mobile-actions {
  display: none;
}

.tokyo-mobile-filter-clear {
  display: none;
}

.tokyo-mobile-filter-trigger,
.tokyo-mobile-sidebar-close,
.tokyo-mobile-sidebar-backdrop {
  display: none;
}

@keyframes tokyo-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@media (max-width: 1199px) {
  .tokyo-catalog-heading {
    padding-right: 22px;
  }

  .tokyo-catalog-tools {
    position: static;
    width: 100%;
  }
}

@media (max-width: 1024px) {
  .tokyo-shop-layout {
    grid-template-columns: 1fr;
  }

  .tokyo-sidebar-panel {
    position: static;
  }

  .tokyo-category-tree {
    max-height: none;
  }
}

@media (max-width: 767px) {
  .tokyo-shell-page {
    width: calc(100% - 20px);
  }

  .tokyo-page-home {
    padding-top: 6px;
  }

  .panel-header,
  .panel-body {
    padding-left: 18px;
    padding-right: 18px;
  }

  .tokyo-catalog-body {
    padding-top: 18px;
  }

  .tokyo-catalog-tools,
  .tokyo-catalog-heading {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .tokyo-mobile-filter-actions {
    display: block;
  }

  .tokyo-search-combo {
    flex-direction: column;
    padding: 0;
    border: 0;
    background: transparent;
    box-shadow: none;
    gap: 10px;
  }

  .tokyo-searchbox-combo {
    display: flex;
    width: 100%;
    min-height: 44px;
    border: 1px solid #d9d9e0;
    border-radius: 999px;
    background: #fff;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.65);
  }

  .tokyo-search-combo .tokyo-button,
  .tokyo-mobile-filter-trigger {
    width: 100%;
    min-height: 44px;
  }

  .tokyo-mobile-filter-trigger,
  .tokyo-mobile-sidebar-close,
  .tokyo-mobile-sidebar-backdrop {
    display: inline-flex;
  }

  .tokyo-mobile-filter-trigger {
    position: relative;
    justify-content: center;
    padding-inline: 18px;
  }

  .tokyo-mobile-filter-clear {
    position: absolute;
    top: 50%;
    right: 10px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    border-radius: 999px;
    border: 1px solid #d9d9e0;
    background: #fff;
    color: #6a6f78;
    transform: translateY(-50%);
    box-shadow: 0 1px 2px rgba(20, 24, 31, 0.06);
  }

  .tokyo-shop-layout {
    position: relative;
    margin-top: 12px;
  }

  .tokyo-sidebar-panel {
    position: fixed;
    top: 0;
    bottom: 0;
    left: 0;
    z-index: 1050;
    display: flex;
    flex-direction: column;
    width: min(84vw, 336px);
    height: auto;
    border-radius: 0 24px 24px 0;
    transform: translateX(calc(-100% - 12px));
    transition: transform 0.24s ease;
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1), 0 3px 6px rgba(0, 0, 0, 0.05);
    overflow: hidden;
  }

  .tokyo-sidebar-panel.is-open {
    transform: translateX(0);
  }

  .tokyo-mobile-sidebar-backdrop {
    position: fixed;
    inset: 0;
    z-index: 1040;
    border: 0;
    background: rgba(28, 32, 36, 0.26);
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.2s ease;
  }

  .tokyo-mobile-sidebar-backdrop.is-open {
    opacity: 1;
    pointer-events: auto;
  }

  .tokyo-mobile-sidebar-close {
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    border: 1px solid #d9d9e0;
    border-radius: 999px;
    background: #f0f0f3;
    color: #1c2024;
    flex: 0 0 34px;
  }

  .tokyo-sidebar-panel .panel-body {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    overflow: hidden;
    padding-bottom: calc(18px + env(safe-area-inset-bottom, 0px));
  }

  .tokyo-category-tree {
    flex: 1 1 auto;
    max-height: 100%;
    padding-right: 4px;
    gap: 2px;
  }

  .tokyo-category-node,
  .tokyo-category-children {
    gap: 2px;
  }

  .tokyo-category-row-child {
    padding-left: 12px;
  }

  .tokyo-category-link {
    padding: 7px 8px;
  }

  .tokyo-commodity-table,
  .tokyo-commodity-table thead,
  .tokyo-commodity-table tbody,
  .tokyo-commodity-table tr,
  .tokyo-commodity-table th,
  .tokyo-commodity-table td {
    display: block;
    width: 100%;
  }

  .tokyo-commodity-table thead {
    display: none;
  }

  .tokyo-commodity-table tbody tr {
    min-height: 108px;
    padding: 0;
  }

  .tokyo-commodity-table tbody td {
    padding: 18px 16px;
    border-bottom: 0;
  }

  .tokyo-commodity-row td:nth-child(2),
  .tokyo-commodity-row td:nth-child(3),
  .tokyo-commodity-row td:nth-child(4),
  .tokyo-commodity-row td:nth-child(5) {
    display: none;
  }

  .tokyo-commodity-row {
    border-bottom: 1px solid #e0e1e6;
  }

  .tokyo-commodity-row:last-child {
    border-bottom: 0;
  }

  .tokyo-commodity-name {
    white-space: normal;
    line-height: 1.26;
  }

  .tokyo-commodity-anchor {
    min-height: 62px;
    align-items: center;
    gap: 12px;
  }

  .tokyo-commodity-thumb {
    width: 44px;
    height: 44px;
    flex-basis: 44px;
  }

  .tokyo-commodity-copy {
    position: relative;
    gap: 6px;
    padding-right: 46px;
  }

  .tokyo-commodity-tags {
    gap: 5px 6px;
  }

  .tokyo-commodity-mobile-actions {
    display: flex;
    position: absolute;
    top: 50%;
    right: 0;
    margin-top: 0;
    transform: translateY(-50%);
  }

  .tokyo-buy-button-mobile {
    width: 34px;
    min-width: 34px;
    height: 34px;
    min-height: 34px;
    padding: 0;
    border-radius: 999px;
    font-size: 0;
  }

  .tokyo-pill-mobile-meta,
  .tokyo-pill-mobile-price {
    display: inline-flex;
  }

  .tokyo-pill-mobile-price {
    background: rgba(255, 190, 92, 0.18);
    color: #8a4b00;
  }
}
</style>
