/* LostCall Monetization Module
   Supports BOTH:
   - Paid App mode (€2.99 upfront, mode: 'paid'): all features unlocked out of the box
   - Freemium Lifetime Pro IAP mode (€2.99 one-time, mode: 'freemium'):
       Free: up to 15 contacts, Page A4 format
       Pro (€2.99 Lifetime): Unlimited contacts, 8-page wallet booklet, Poche format, ICE Emergency Card, Saved Profiles
   Includes mandatory Restore Purchases flow & safe web fallback. */
(function (root) {
  const STATE_KEY = 'lc_monetization_v1';
  const FREE_CONTACT_LIMIT = 15;
  const PRODUCT = {
    id: 'com.jetuil.lostcall.pro.lifetime',
    type: 'non_consumable',
    priceEur: 2.99
  };

  function createMemoryStorage() {
    const m = new Map();
    return {
      getItem: k => (m.has(k) ? m.get(k) : null),
      setItem: (k, v) => m.set(k, String(v)),
      removeItem: k => m.delete(k)
    };
  }

  function createMonetization({ mode = 'freemium', storage, plugins } = {}) {
    const store = storage || (typeof globalThis.localStorage !== 'undefined' ? globalThis.localStorage : createMemoryStorage());
    const native = plugins !== undefined ? plugins : (globalThis.window?.Capacitor?.isNativePlatform?.() ? globalThis.window.Capacitor.Plugins : null);
    let currentMode = mode === 'paid' ? 'paid' : 'freemium';

    function loadState() {
      try {
        const raw = store.getItem(STATE_KEY);
        if (!raw) return { pro: false, restoredAt: null };
        const p = JSON.parse(raw);
        return { pro: Boolean(p.pro), restoredAt: p.restoredAt || null };
      } catch {
        return { pro: false, restoredAt: null };
      }
    }

    function saveState(next) {
      try { store.setItem(STATE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    }

    function getMode() {
      return currentMode;
    }

    function setMode(nextMode) {
      currentMode = nextMode === 'paid' ? 'paid' : 'freemium';
      return currentMode;
    }

    function isPro() {
      return currentMode === 'paid' || loadState().pro;
    }

    function maxContacts() {
      return isPro() ? Infinity : FREE_CONTACT_LIMIT;
    }

    function canUseFormat(fmt) {
      if (isPro()) return true;
      return fmt === 'page';
    }

    function canUseIceCard() {
      return isPro();
    }

    function canUseProfiles() {
      return isPro();
    }

    function enforceLimits(contacts, format, iceEnabled) {
      if (isPro()) {
        return {
          contacts,
          truncated: 0,
          formatAllowed: true,
          iceAllowed: true,
          requiresPro: false
        };
      }
      const allowedContacts = contacts.slice(0, FREE_CONTACT_LIMIT);
      const truncated = Math.max(0, contacts.length - FREE_CONTACT_LIMIT);
      const formatAllowed = canUseFormat(format);
      const iceAllowed = !iceEnabled;
      return {
        contacts: allowedContacts,
        truncated,
        formatAllowed,
        iceAllowed,
        requiresPro: truncated > 0 || !formatAllowed || !iceAllowed
      };
    }

    async function purchasePro() {
      if (currentMode === 'paid') return { ok: true, pro: true, mode: 'paid' };
      const billing = native?.Purchases || native?.InAppPurchase || native?.StoreKit;
      if (billing?.purchaseProduct) {
        try {
          await billing.purchaseProduct({ productIdentifier: PRODUCT.id });
        } catch (err) {
          return { ok: false, error: err?.message || 'purchase_cancelled' };
        }
      }
      const next = saveState({ ...loadState(), pro: true });
      return { ok: true, pro: true, product: PRODUCT, state: next, simulated: !billing?.purchaseProduct };
    }

    async function restorePurchases() {
      if (currentMode === 'paid') return { ok: true, restored: true, mode: 'paid' };
      const billing = native?.Purchases || native?.InAppPurchase || native?.StoreKit;
      let restoredPro = loadState().pro;
      if (billing?.restorePurchases) {
        try {
          const res = await billing.restorePurchases();
          restoredPro = Boolean(res?.customerInfo?.entitlements?.active?.pro || res?.pro || res?.restored);
        } catch (err) {
          return { ok: false, restored: false, error: err?.message || 'restore_failed' };
        }
      }
      const next = saveState({ pro: restoredPro, restoredAt: Date.now() });
      return { ok: true, restored: next.pro, state: next, simulated: !billing?.restorePurchases };
    }

    return {
      PRODUCT,
      FREE_CONTACT_LIMIT,
      getMode,
      setMode,
      isPro,
      maxContacts,
      canUseFormat,
      canUseIceCard,
      canUseProfiles,
      enforceLimits,
      purchasePro,
      restorePurchases
    };
  }

  const api = { createMonetization, PRODUCT, FREE_CONTACT_LIMIT };
  if (typeof module !== 'undefined') module.exports = api; else root.LostCallMonetization = api;
})(this);
