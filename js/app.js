(function () {
  const state = {
    products: [],
    productsMap: {},
    resources: [],
    privateResources: [],
    latestUpdates: [],
    brandFilter: { productId: "", category: "all", keyword: "" },
    allFilter: { productId: "all", category: "all", keyword: "", favoritesOnly: false }
  };

  function createPlaceholderDataUri(label, darkBg) {
    const bg = darkBg ? "rgba(255,255,255,0.12)" : "#F4F4F4";
    const fg = darkBg ? "#FFFFFF" : "#5C5552";
    const border = darkBg ? "rgba(255,255,255,0.35)" : "#BFC0C0";
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="120" viewBox="0 0 320 120"><rect x="2" y="2" width="316" height="116" rx="8" fill="' + bg + '" stroke="' + border + '" stroke-dasharray="6 4" stroke-width="1.5"/><text x="160" y="64" font-family="Microsoft JhengHei, sans-serif" font-size="13" fill="' + fg + '" text-anchor="middle">' + label + "</text></svg>";
    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }

  function escapeHtml(str) {
    return String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function updateFavoriteCounters() {
    const count = HemoscienFilter.getFavorites().length;
    const h = document.getElementById("fav-count");
    const d = document.getElementById("drawer-fav-count");
    if (h) h.textContent = String(count);
    if (d) d.textContent = String(count);
  }

  function updateLockBadge() {
    const badge = document.getElementById("nav-lock-badge");
    if (badge) badge.textContent = HemoscienAuth.isUnlocked() ? "🔓" : "🔒";
  }

  function renderResourceCard(item) {
    const isPrivate = item.visibility === "private";
    const unlocked = HemoscienAuth.isUnlocked();
    const isFav = HemoscienFilter.isFavorite(item.id);
    const hasDesc = Boolean(item.description && item.description.trim());
    const isPrivateBadge = isPrivate || item.category === "內部資源";
    const badgesHtml = isPrivateBadge
      ? '<span class="badge-private">內部資源 🔒</span>'
      : '<span class="badge-category">' + escapeHtml(item.category) + "</span>";
    const descHtml = hasDesc ? '<p class="resource-desc">' + escapeHtml(item.description) + "</p>" : "";
    const actionHtml = (isPrivate && !unlocked)
      ? '<button type="button" class="card-action-btn btn-open-private-locked" data-unlock-url="' + escapeHtml(item.url) + '">登入後查看 🔒</button>'
      : '<a href="' + escapeHtml(item.url) + '" target="_blank" rel="noopener noreferrer" class="card-action-btn btn-open-public">立即查看 ↗</a>';

    return '<article class="resource-card"><div class="card-top-row"><div class="card-badges">' + badgesHtml + '</div><button type="button" class="fav-star-btn ' + (isFav ? "is-fav" : "") + '" data-fav-id="' + escapeHtml(item.id) + '" aria-label="收藏此資源">' + (isFav ? "★" : "☆") + '</button></div><h3 class="resource-title">' + escapeHtml(item.title) + "</h3>" + descHtml + '<div class="card-bottom-row">' + actionHtml + "</div></article>";
  }

  function renderCardGrid(containerEl, items, emptyMessage) {
    if (!containerEl) return;
    if (!items || items.length === 0) {
      containerEl.innerHTML = '<div class="empty-state-box" style="grid-column: 1 / -1;">' + escapeHtml(emptyMessage || "目前沒有符合條件的資源。") + "</div>";
      return;
    }
    containerEl.innerHTML = items.map(renderResourceCard).join("");
  }

  function renderHome() {
    const updatesContainer = document.getElementById("home-latest-updates");
    if (updatesContainer) {
      if (state.latestUpdates.length === 0) {
        updatesContainer.innerHTML = '<div class="empty-state-box">目前尚無最新發布內容。</div>';
      } else {
        updatesContainer.innerHTML = '<div class="updates-list">' + state.latestUpdates.map(function (upd) {
          const pinTag = upd.isPinned ? '<span class="pin-badge">置頂</span>' : "";
          return '<div class="update-item"><div><div class="update-meta">' + pinTag + '<span class="update-date">' + escapeHtml(upd.date) + '</span><span class="badge-category">' + escapeHtml(upd.category) + '</span></div><h3 class="update-title">' + escapeHtml(upd.title) + "</h3>" + (upd.description ? '<p class="update-desc">' + escapeHtml(upd.description) + "</p>" : "") + '</div><a href="' + escapeHtml(upd.url) + '" target="_blank" rel="noopener noreferrer" class="btn-open-public" style="padding:8px 14px;border-radius:8px;font-size:14px;font-weight:700;white-space:nowrap;">立即查看 ↗</a></div>';
        }).join("") + "</div>";
      }
    }

    const featuredItems = state.resources.filter(function (r) { return Boolean(r.isFeatured); });
    renderCardGrid(document.getElementById("home-featured-resources"), featuredItems, "目前尚無常用資源。");

    const productsContainer = document.getElementById("home-product-entries");
    if (productsContainer) {
      productsContainer.innerHTML = state.products.map(function (prod) {
        const placeholderSrc = createPlaceholderDataUri("產品圖預留：" + prod.image, false);
        const logoFallback = prod.logo ? "./" + escapeHtml(prod.logo) : "";
        return '<div class="brand-card" style="background-color:' + escapeHtml(prod.brandColor) + ';" data-brand-nav="' + escapeHtml(prod.id) + '"><div><div class="brand-card-visual"><img src="./' + escapeHtml(prod.image) + '" alt="' + escapeHtml(prod.name) + '" data-fallback-logo="' + logoFallback + '" data-fallback-svg="' + escapeHtml(placeholderSrc) + '" onerror="if(!this.dataset.triedLogo&&this.dataset.fallbackLogo){this.dataset.triedLogo=\'1\';this.src=this.dataset.fallbackLogo;}else{this.onerror=null;this.src=this.dataset.fallbackSvg;}" /></div><h3 class="brand-card-name">' + escapeHtml(prod.name) + '</h3><p class="brand-card-desc">' + escapeHtml(prod.description) + '</p></div><div class="brand-card-footer"><span class="brand-enter-btn">進入產品專區 →</span></div></div>';
      }).join("");
    }

    const catContainer = document.getElementById("home-category-entries");
    if (catContainer) {
      const categories = HemoscienFilter.extractCategories(state.resources);
      catContainer.innerHTML = categories.map(function (cat) {
        const count = state.resources.filter(function (r) { return r.category === cat; }).length;
        return '<button type="button" class="category-tile" data-jump-category="' + escapeHtml(cat) + '"><span>' + escapeHtml(cat) + '</span><span class="category-tile-count">' + count + "</span></button>";
      }).join("");
    }
  }

  function renderBrandPage(productId) {
    const product = state.productsMap[productId] || state.products[0];
    if (!product) return;
    state.brandFilter.productId = product.id;

    const crumb = document.getElementById("brand-breadcrumb-name");
    if (crumb) crumb.textContent = product.name;

    const banner = document.getElementById("brand-banner");
    if (banner) {
      const placeholderSrc = createPlaceholderDataUri("產品圖預留：" + product.image, false);
      const logoFallback = product.logo ? "./" + escapeHtml(product.logo) : "";
      banner.style.backgroundColor = product.brandColor;
      banner.innerHTML = '<div class="brand-banner-visual"><img src="./' + escapeHtml(product.image) + '" alt="' + escapeHtml(product.name) + '" data-fallback-logo="' + logoFallback + '" data-fallback-svg="' + escapeHtml(placeholderSrc) + '" onerror="if(!this.dataset.triedLogo&&this.dataset.fallbackLogo){this.dataset.triedLogo=\'1\';this.src=this.dataset.fallbackLogo;}else{this.onerror=null;this.src=this.dataset.fallbackSvg;}" /></div><div><h1 class="brand-banner-title">' + escapeHtml(product.name) + '</h1><p class="brand-banner-desc">' + escapeHtml(product.description) + "</p></div>";
    }

    const brandResources = HemoscienFilter.applyFilters(state.resources, { productId: product.id });
    const pillsContainer = document.getElementById("brand-category-pills");
    if (pillsContainer) {
      const allCats = ["all"].concat(HemoscienFilter.extractCategories(brandResources));
      pillsContainer.innerHTML = allCats.map(function (cat) {
        const label = cat === "all" ? "全部" : cat;
        const activeClass = state.brandFilter.category === cat ? "active" : "";
        return '<button type="button" class="pill-btn ' + activeClass + '" data-brand-cat="' + escapeHtml(cat) + '">' + escapeHtml(label) + "</button>";
      }).join("");
    }

    let filtered = HemoscienFilter.applyFilters(brandResources, { category: state.brandFilter.category });
    filtered = HemoscienSearch.filterByKeyword(filtered, state.brandFilter.keyword, state.productsMap);
    renderCardGrid(document.getElementById("brand-resources-grid"), filtered, "此篩選條件下尚無資源，請嘗試其他關鍵字或分類。");
  }

  function renderResourcesPage() {
    const productSelect = document.getElementById("all-product-select");
    if (productSelect && productSelect.options.length <= 1) {
      state.products.forEach(function (p) {
        const opt = document.createElement("option");
        opt.value = p.id;
        opt.textContent = p.name;
        productSelect.appendChild(opt);
      });
    }
    if (productSelect) productSelect.value = state.allFilter.productId;

    const favToggleBtn = document.getElementById("toggle-fav-only-btn");
    if (favToggleBtn) favToggleBtn.classList.toggle("active", state.allFilter.favoritesOnly);

    const pillsContainer = document.getElementById("all-category-pills");
    if (pillsContainer) {
      const cats = ["all"].concat(HemoscienFilter.extractCategories(state.resources));
      pillsContainer.innerHTML = cats.map(function (cat) {
        const label = cat === "all" ? "全部" : cat;
        const activeClass = state.allFilter.category === cat ? "active" : "";
        return '<button type="button" class="pill-btn ' + activeClass + '" data-all-cat="' + escapeHtml(cat) + '">' + escapeHtml(label) + "</button>";
      }).join("");
    }

    let filtered = HemoscienFilter.applyFilters(state.resources, {
      productId: state.allFilter.productId,
      category: state.allFilter.category,
      favoritesOnly: state.allFilter.favoritesOnly
    });
    filtered = HemoscienSearch.filterByKeyword(filtered, state.allFilter.keyword, state.productsMap);
    renderCardGrid(
      document.getElementById("all-resources-grid"),
      filtered,
      state.allFilter.favoritesOnly ? "目前尚未收藏任何資源，點擊卡片右上角星號即可加入收藏。" : "找不到符合條件的資源。"
    );
  }

  function renderPrivatePage() {
    const unlocked = HemoscienAuth.isUnlocked();
    const lockedBox = document.getElementById("private-locked-box");
    const unlockedBox = document.getElementById("private-unlocked-box");
    if (lockedBox) lockedBox.hidden = unlocked;
    if (unlockedBox) unlockedBox.hidden = !unlocked;
    if (unlocked) renderCardGrid(document.getElementById("private-resources-grid"), state.privateResources, "目前尚無內部資源。");
  }

  function handleHeroSearch() {
    const input = document.getElementById("global-search-input");
    const clearBtn = document.getElementById("global-search-clear");
    const resultsBox = document.getElementById("hero-search-results");
    const countLabel = document.getElementById("hero-search-count");
    const grid = document.getElementById("hero-search-grid");
    const keyword = input ? input.value.trim() : "";
    if (clearBtn) clearBtn.hidden = !keyword;
    if (!keyword) { if (resultsBox) resultsBox.hidden = true; return; }
    const matched = HemoscienSearch.filterByKeyword(state.resources, keyword, state.productsMap);
    if (countLabel) countLabel.textContent = "搜尋「" + keyword + "」共找到 " + matched.length + " 項資源";
    renderCardGrid(grid, matched, "找不到與「" + keyword + "」相符的已登錄資源。");
    if (resultsBox) resultsBox.hidden = false;
  }

  function handleRouteChange() {
    const hash = window.location.hash || "#home";
    const views = { home: document.getElementById("view-home"), brand: document.getElementById("view-brand"), resources: document.getElementById("view-resources"), private: document.getElementById("view-private") };
    Object.keys(views).forEach(function (k) { if (views[k]) views[k].hidden = true; });
    const drawer = document.getElementById("mobile-drawer");
    const backdrop = document.getElementById("mobile-drawer-backdrop");
    if (drawer) drawer.classList.remove("open");
    if (backdrop) backdrop.hidden = true;

    if (hash.indexOf("#brand/") === 0) {
      state.brandFilter.category = "all"; state.brandFilter.keyword = "";
      const bs = document.getElementById("brand-search-input"); if (bs) bs.value = "";
      if (views.brand) views.brand.hidden = false;
      renderBrandPage(hash.replace("#brand/", "")); window.scrollTo(0, 0);
    } else if (hash === "#resources") {
      if (views.resources) views.resources.hidden = false; renderResourcesPage(); window.scrollTo(0, 0);
    } else if (hash === "#private") {
      if (views.private) views.private.hidden = false; renderPrivatePage(); window.scrollTo(0, 0);
    } else {
      if (views.home) views.home.hidden = false; renderHome(); handleHeroSearch();
      if (hash === "#home-products" || hash === "#home-updates" || hash === "#home-featured") { const t = document.querySelector(hash); if (t) t.scrollIntoView({ behavior: "smooth" }); }
      else window.scrollTo(0, 0);
    }
  }

  function refreshCurrentView() {
    updateFavoriteCounters();
    updateLockBadge();
    const hash = window.location.hash || "#home";
    if (hash.indexOf("#brand/") === 0) renderBrandPage(state.brandFilter.productId);
    else if (hash === "#resources") renderResourcesPage();
    else if (hash === "#private") renderPrivatePage();
    else { renderHome(); handleHeroSearch(); }
  }

  function bindEvents() {
    const headerLogo = document.getElementById("header-company-logo");
    if (headerLogo) headerLogo.onerror = function () { this.onerror = null; this.src = createPlaceholderDataUri("LOGO 預留位置", false); };

    const wordmarkImg = document.querySelector(".site-wordmark-img");
    const titleZh = document.querySelector(".site-title-zh");
    if (wordmarkImg && titleZh) {
      function syncSiteTitleWidth() {
        const targetWidth = wordmarkImg.getBoundingClientRect().width;
        if (!targetWidth) return;
        titleZh.style.letterSpacing = "0px";
        const baseWidth = titleZh.getBoundingClientRect().width;
        const gaps = Math.max(1, (titleZh.textContent || "").trim().length - 1);
        const spacing = (targetWidth - baseWidth) / gaps;
        if (spacing > 0) {
          titleZh.style.letterSpacing = spacing.toFixed(2) + "px";
        }
      }
      if (wordmarkImg.complete && wordmarkImg.naturalWidth > 0) syncSiteTitleWidth();
      else wordmarkImg.addEventListener("load", syncSiteTitleWidth);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncSiteTitleWidth);
    }

    const gInput = document.getElementById("global-search-input");
    const gClear = document.getElementById("global-search-clear");
    if (gInput) gInput.addEventListener("input", handleHeroSearch);
    if (gClear) gClear.addEventListener("click", function () { if (gInput) gInput.value = ""; handleHeroSearch(); });

    const bInput = document.getElementById("brand-search-input");
    if (bInput) bInput.addEventListener("input", function () { state.brandFilter.keyword = this.value; renderBrandPage(state.brandFilter.productId); });

    const aInput = document.getElementById("all-search-input");
    if (aInput) aInput.addEventListener("input", function () { state.allFilter.keyword = this.value; renderResourcesPage(); });

    const aSelect = document.getElementById("all-product-select");
    if (aSelect) aSelect.addEventListener("change", function () { state.allFilter.productId = this.value; renderResourcesPage(); });

    const favToggle = document.getElementById("toggle-fav-only-btn");
    if (favToggle) favToggle.addEventListener("click", function () { state.allFilter.favoritesOnly = !state.allFilter.favoritesOnly; renderResourcesPage(); });

    function goFav() { state.allFilter.favoritesOnly = true; state.allFilter.category = "all"; state.allFilter.productId = "all"; window.location.hash = "#resources"; renderResourcesPage(); }
    const hFav = document.getElementById("header-fav-btn"); if (hFav) hFav.addEventListener("click", goFav);
    const dFav = document.getElementById("drawer-fav-btn"); if (dFav) dFav.addEventListener("click", goFav);

    const drawer = document.getElementById("mobile-drawer");
    const backdrop = document.getElementById("mobile-drawer-backdrop");
    const mOpen = document.getElementById("mobile-menu-toggle"); if (mOpen) mOpen.addEventListener("click", function () { if (drawer) drawer.classList.add("open"); if (backdrop) backdrop.hidden = false; });
    const mClose = document.getElementById("mobile-menu-close"); if (mClose) mClose.addEventListener("click", function () { if (drawer) drawer.classList.remove("open"); if (backdrop) backdrop.hidden = true; });
    if (backdrop) backdrop.addEventListener("click", function () { if (drawer) drawer.classList.remove("open"); backdrop.hidden = true; });

    const modalForm = document.getElementById("auth-modal-form"); if (modalForm) modalForm.addEventListener("submit", HemoscienAuth.handleModalSubmit);
    const modalCancel = document.getElementById("auth-modal-cancel"); if (modalCancel) modalCancel.addEventListener("click", HemoscienAuth.closeModal);

    const pForm = document.getElementById("private-page-form");
    if (pForm) pForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const inp = document.getElementById("private-page-password"); const err = document.getElementById("private-page-error");
      if (HemoscienAuth.verify(inp ? inp.value : "")) { if (err) err.hidden = true; refreshCurrentView(); } else if (err) err.hidden = false;
    });
    const lockBtn = document.getElementById("lock-private-btn"); if (lockBtn) lockBtn.addEventListener("click", function () { HemoscienAuth.lock(); refreshCurrentView(); });

    document.addEventListener("click", function (e) {
      const bc = e.target.closest("[data-brand-nav]"); if (bc) { window.location.hash = "#brand/" + bc.getAttribute("data-brand-nav"); return; }
      const fb = e.target.closest("[data-fav-id]"); if (fb) { e.stopPropagation(); HemoscienFilter.toggleFavorite(fb.getAttribute("data-fav-id")); refreshCurrentView(); return; }
      const ub = e.target.closest("[data-unlock-url]"); if (ub) { HemoscienAuth.openModal(ub.getAttribute("data-unlock-url"), refreshCurrentView); return; }
      const jc = e.target.closest("[data-jump-category]"); if (jc) { state.allFilter.category = jc.getAttribute("data-jump-category"); state.allFilter.favoritesOnly = false; window.location.hash = "#resources"; renderResourcesPage(); return; }
      const bcat = e.target.closest("[data-brand-cat]"); if (bcat) { state.brandFilter.category = bcat.getAttribute("data-brand-cat"); renderBrandPage(state.brandFilter.productId); return; }
      const acat = e.target.closest("[data-all-cat]"); if (acat) { state.allFilter.category = acat.getAttribute("data-all-cat"); renderResourcesPage(); }
    });
    window.addEventListener("hashchange", handleRouteChange);
  }

  async function init() {
    try {
      const data = await HemoscienData.loadAll();
      state.products = data.products; state.resources = data.resources; state.privateResources = data.privateResources; state.latestUpdates = data.latestUpdates;
      data.products.forEach(function (p) { state.productsMap[p.id] = p; });
      bindEvents(); updateFavoriteCounters(); updateLockBadge(); handleRouteChange();
    } catch (err) {
      const main = document.querySelector(".main-content");
      if (main) main.innerHTML = '<div class="container page-container"><div class="empty-state-box">資料載入失敗，請確認已透過本機網頁伺服器或 GitHub Pages 開啟網站。</div></div>';
    }
  }
  document.addEventListener("DOMContentLoaded", init);
})();
