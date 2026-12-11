window.HemoscienAuth = (function () {
  const SESSION_KEY = "hemoscien_hub_private_unlocked_v1";
  const ACCESS_CODE = "28868517";
  let pendingTargetUrl = null;
  let onUnlockCallback = null;

  function isUnlocked() {
    try { return sessionStorage.getItem(SESSION_KEY) === "true"; } catch (e) { return false; }
  }

  function verify(inputCode) {
    if (String(inputCode || "").trim() === ACCESS_CODE) {
      try { sessionStorage.setItem(SESSION_KEY, "true"); } catch (e) {}
      return true;
    }
    return false;
  }

  function lock() {
    try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {}
  }

  function openModal(targetUrl, onSuccess) {
    pendingTargetUrl = targetUrl || null;
    onUnlockCallback = typeof onSuccess === "function" ? onSuccess : null;
    const modal = document.getElementById("auth-modal");
    const input = document.getElementById("auth-modal-password");
    const errorEl = document.getElementById("auth-modal-error");
    if (errorEl) errorEl.hidden = true;
    if (input) input.value = "";
    if (modal) { modal.hidden = false; if (input) input.focus(); }
  }

  function closeModal() {
    const modal = document.getElementById("auth-modal");
    if (modal) modal.hidden = true;
    pendingTargetUrl = null;
  }

  function handleModalSubmit(event) {
    event.preventDefault();
    const input = document.getElementById("auth-modal-password");
    const errorEl = document.getElementById("auth-modal-error");
    if (!verify(input ? input.value : "")) {
      if (errorEl) errorEl.hidden = false;
      return;
    }
    const urlToOpen = pendingTargetUrl;
    const cb = onUnlockCallback;
    closeModal();
    if (cb) cb();
    if (urlToOpen) window.open(urlToOpen, "_blank", "noopener,noreferrer");
  }

  return { isUnlocked: isUnlocked, verify: verify, lock: lock, openModal: openModal, closeModal: closeModal, handleModalSubmit: handleModalSubmit };
})();
