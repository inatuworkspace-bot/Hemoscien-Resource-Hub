window.HemoscienFilter = (function () {
  const FAVORITES_KEY = "hemoscien_resource_hub_favorites_v1";

  function getFavorites() {
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function isFavorite(resourceId) {
    return getFavorites().indexOf(resourceId) !== -1;
  }

  function toggleFavorite(resourceId) {
    const list = getFavorites();
    const idx = list.indexOf(resourceId);
    if (idx === -1) list.push(resourceId);
    else list.splice(idx, 1);
    try { localStorage.setItem(FAVORITES_KEY, JSON.stringify(list)); } catch (e) {}
    return list;
  }

  function extractCategories(resources) {
    const seen = {};
    const categories = [];
    resources.forEach(function (item) {
      if (item.category && !seen[item.category]) {
        seen[item.category] = true;
        categories.push(item.category);
      }
    });
    return categories;
  }

  function applyFilters(resources, options) {
    const opts = options || {};
    return resources.filter(function (item) {
      if (opts.productId && opts.productId !== "all") {
        if (!Array.isArray(item.productIds) || item.productIds.indexOf(opts.productId) === -1) return false;
      }
      if (opts.category && opts.category !== "all" && item.category !== opts.category) return false;
      if (opts.favoritesOnly && !isFavorite(item.id)) return false;
      return true;
    });
  }

  return { getFavorites: getFavorites, isFavorite: isFavorite, toggleFavorite: toggleFavorite, extractCategories: extractCategories, applyFilters: applyFilters };
})();
