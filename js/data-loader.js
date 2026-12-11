window.HemoscienData = (function () {
  async function fetchJson(relativePath) {
    const response = await fetch(relativePath, { cache: "no-store" });
    if (!response.ok) throw new Error("無法載入資料檔案：" + relativePath);
    return response.json();
  }
  async function loadAll() {
    const [products, publicResources, latestUpdates] = await Promise.all([
      fetchJson("./data/products.json"),
      fetchJson("./data/resources.json"),
      fetchJson("./data/latest-updates.json")
    ]);
    const privateResources = Array.isArray(window.HEMOSCIEN_PRIVATE_RESOURCES) ? window.HEMOSCIEN_PRIVATE_RESOURCES : [];
    const activeProducts = products.filter(function (p) { return p.status === "active"; }).sort(function (a, b) { return (a.sortOrder || 99) - (b.sortOrder || 99); });
    const categoryOrder = { "教育資源": 1, "官方資源": 2, "內部資源": 3 };
    const allResources = publicResources.concat(privateResources).sort(function (a, b) {
      const catA = categoryOrder[a.category] || 99;
      const catB = categoryOrder[b.category] || 99;
      if (catA !== catB) return catA - catB;
      return (a.sortOrder || 99) - (b.sortOrder || 99);
    });
    const sortedUpdates = latestUpdates.slice().sort(function (a, b) {
      if (Boolean(a.isPinned) !== Boolean(b.isPinned)) return a.isPinned ? -1 : 1;
      return String(b.date || "").localeCompare(String(a.date || ""));
    });
    return { products: activeProducts, resources: allResources, privateResources: privateResources, latestUpdates: sortedUpdates };
  }
  return { loadAll: loadAll };
})();
