window.HemoscienSearch = (function () {
  function filterByKeyword(resources, keyword, productsMap) {
    const q = String(keyword || "").trim().toLowerCase();
    if (!q) return resources;
    return resources.filter(function (item) {
      const productNames = (item.productIds || []).map(function (pid) { return productsMap[pid] ? productsMap[pid].name : pid; }).join(" ");
      const searchableText = [item.title, item.description, item.category, item.platform, productNames, Array.isArray(item.keywords) ? item.keywords.join(" ") : ""].join(" ").toLowerCase();
      return searchableText.indexOf(q) !== -1;
    });
  }
  return { filterByKeyword: filterByKeyword };
})();
