/* ==========================================================
   UX LAB — UNIFIED STORAGE LAYER (Cloud Supabase + Local Cache)
   Live cross-device sync for GitHub Pages (index.html & admin.html)
   ========================================================== */

(function () {
  const SUPABASE_URL = "https://ijkgkbwvnaimowuqhjqo.supabase.co";
  const SUPABASE_KEY = "sb_publishable_gjsZmt2k2yl8rx41azHUXQ_pdNNPg1q";

  const STORAGE_KEY = "uxlab_project10_v1";
  const THEME_KEY = "uxlab_theme";
  const FONT_KEY = "uxlab_reader_font";
  const SESSION_KEY = "uxlab_visited_session";
  const RATINGS_KEY = "uxlab_ratings_v1";
  const USER_RATED_KEY = "uxlab_user_rated_v1";
  const VISITORS_KEY = "uxlab_visitors_v1";
  const VOTER_ID_KEY = "uxlab_voter_id";

  const SB_HEADERS = {
    apikey: SUPABASE_KEY,
    Authorization: "Bearer " + SUPABASE_KEY,
    "Content-Type": "application/json"
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function safeRead(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function safeWrite(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  function getVoterId() {
    let id = localStorage.getItem(VOTER_ID_KEY);
    if (!id) {
      id = "v-" + Date.now() + "-" + Math.random().toString(36).slice(2, 9);
      try {
        localStorage.setItem(VOTER_ID_KEY, id);
      } catch {
        // ignore
      }
    }
    return id;
  }

  function mergeWithDefaults(saved) {
    const defaults = clone(window.UXLAB_DEFAULT_DATA);
    if (!saved) return defaults;
    return {
      settings: { ...defaults.settings, ...(saved.settings || {}) },
      categories: { ...defaults.categories, ...(saved.categories || {}) },
      team: Array.isArray(saved.team) ? saved.team : defaults.team,
      articles: Array.isArray(saved.articles) ? saved.articles : defaults.articles,
      persona: { ...defaults.persona, ...(saved.persona || {}) },
      comparison: {
        ...defaults.comparison,
        ...(saved.comparison || {}),
        metrics: Array.isArray(saved.comparison?.metrics)
          ? saved.comparison.metrics
          : defaults.comparison.metrics
      },
      pdca: { ...defaults.pdca, ...(saved.pdca || {}) }
    };
  }

  function getData() {
    const saved = safeRead(STORAGE_KEY, null);
    if (!saved) {
      const defaults = clone(window.UXLAB_DEFAULT_DATA);
      safeWrite(STORAGE_KEY, defaults);
      return defaults;
    }
    return mergeWithDefaults(saved);
  }

  let syncStatus = "connecting";
  function setSyncStatus(status) {
    syncStatus = status;
    document.dispatchEvent(new CustomEvent("uxlab:sync-status", { detail: { status } }));
  }

  async function pushStateToCloud(data) {
    try {
      setSyncStatus("saving");
      const res = await fetch(SUPABASE_URL + "/rest/v1/uxlab_state", {
        method: "POST",
        headers: { ...SB_HEADERS, Prefer: "resolution=merge-duplicates,return=minimal" },
        body: JSON.stringify({
          id: "main",
          data,
          updated_at: new Date().toISOString()
        })
      });
      setSyncStatus(res.ok ? "online" : "offline");
      return res.ok;
    } catch {
      setSyncStatus("offline");
      return false;
    }
  }

  async function syncFromCloud() {
    try {
      const res = await fetch(
        SUPABASE_URL + "/rest/v1/uxlab_state?id=eq.main&select=data,updated_at",
        { headers: SB_HEADERS }
      );
      if (!res.ok) {
        setSyncStatus("offline");
        return false;
      }
      const rows = await res.json();
      if (!rows || rows.length === 0) {
        // Seed cloud with defaults on very first run
        const current = getData();
        await pushStateToCloud(current);
        return false;
      }
      const cloudData = mergeWithDefaults(rows[0].data);
      const localRaw = JSON.stringify(getData());
      const cloudRaw = JSON.stringify(cloudData);
      setSyncStatus("online");
      if (localRaw !== cloudRaw) {
        safeWrite(STORAGE_KEY, cloudData);
        document.dispatchEvent(new CustomEvent("uxlab:synced", { detail: { data: cloudData } }));
        return true;
      }
      return false;
    } catch {
      setSyncStatus("offline");
      return false;
    }
  }

  async function syncVisitorCount() {
    let localCount = Number(localStorage.getItem(VISITORS_KEY) || 124);
    try {
      const res = await fetch(SUPABASE_URL + "/rest/v1/uxlab_visitors?id=eq.main&select=count", {
        headers: SB_HEADERS
      });
      if (!res.ok) return localCount;
      const rows = await res.json();
      if (rows && rows.length) {
        let count = Number(rows[0].count || 124);
        if (!sessionStorage.getItem(SESSION_KEY)) {
          count += 1;
          sessionStorage.setItem(SESSION_KEY, "1");
          await fetch(SUPABASE_URL + "/rest/v1/uxlab_visitors?id=eq.main", {
            method: "PATCH",
            headers: { ...SB_HEADERS, Prefer: "return=minimal" },
            body: JSON.stringify({ count })
          });
        }
        localStorage.setItem(VISITORS_KEY, String(count));
        const el = document.getElementById("visitorCount");
        if (el) el.textContent = count.toLocaleString("en-US");
        const statEl = document.getElementById("statVisitors");
        if (statEl) statEl.textContent = count.toLocaleString("en-US");
        return count;
      }
    } catch {
      // fallback to local
    }
    return localCount;
  }

  function saveData(nextData, skipCloud = false) {
    const ok = safeWrite(STORAGE_KEY, nextData);
    if (!skipCloud) {
      pushStateToCloud(nextData);
    }
    return ok;
  }

  function resetData() {
    const defaults = clone(window.UXLAB_DEFAULT_DATA);
    safeWrite(STORAGE_KEY, defaults);
    try {
      localStorage.removeItem(RATINGS_KEY);
      localStorage.removeItem(USER_RATED_KEY);
    } catch {
      // ignore
    }
    pushStateToCloud(defaults);
    fetch(SUPABASE_URL + "/rest/v1/uxlab_ratings?article_id=neq.__none__", {
      method: "DELETE",
      headers: SB_HEADERS
    }).catch(() => {});
    return defaults;
  }

  function incrementArticleViews(articleId) {
    if (!articleId) return 0;
    const data = getData();
    const target = data.articles.find((a) => String(a.id) === String(articleId));
    if (!target) return 0;
    target.views = Number(target.views || 0) + 1;
    saveData(data);
    return target.views;
  }

  function getRatings(articleId) {
    const all = safeRead(RATINGS_KEY, {});
    return Array.isArray(all[articleId]) ? all[articleId] : [];
  }

  function getUserRating(articleId) {
    const userMap = safeRead(USER_RATED_KEY, {});
    return Number(userMap[articleId] || 0);
  }

  function saveRating(articleId, value) {
    const all = safeRead(RATINGS_KEY, {});
    const userMap = safeRead(USER_RATED_KEY, {});
    if (!Array.isArray(all[articleId])) all[articleId] = [];

    const prev = Number(userMap[articleId] || 0);
    if (prev > 0) {
      const idx = all[articleId].indexOf(prev);
      if (idx !== -1) all[articleId][idx] = value;
      else all[articleId].push(value);
    } else {
      all[articleId].push(value);
    }
    userMap[articleId] = value;
    safeWrite(RATINGS_KEY, all);
    safeWrite(USER_RATED_KEY, userMap);

    // Sync rating to Supabase cloud
    fetch(SUPABASE_URL + "/rest/v1/uxlab_ratings", {
      method: "POST",
      headers: { ...SB_HEADERS, Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({
        article_id: String(articleId),
        voter_id: getVoterId(),
        rating: Number(value),
        updated_at: new Date().toISOString()
      })
    }).catch(() => {});

    return {
      list: all[articleId],
      updated: prev > 0
    };
  }

  function getVisitorCount() {
    let count = Number(localStorage.getItem(VISITORS_KEY) || 124);
    try {
      if (!sessionStorage.getItem(SESSION_KEY)) {
        count += 1;
        localStorage.setItem(VISITORS_KEY, String(count));
      }
    } catch {
      count += 1;
    }
    return count;
  }

  function getTheme() {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === "dark" || stored === "light") return stored;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function setTheme(theme) {
    localStorage.setItem(THEME_KEY, theme);
    document.documentElement.setAttribute("data-theme", theme);
  }

  function getReaderFontSize() {
    return Number(localStorage.getItem(FONT_KEY) || 16);
  }

  function setReaderFontSize(size) {
    const clamped = Math.max(13, Math.min(22, Number(size) || 16));
    localStorage.setItem(FONT_KEY, String(clamped));
    document.documentElement.style.setProperty("--reader-font-size", clamped + "px");
    return clamped;
  }

  function exportBackup() {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      data: getData(),
      ratings: safeRead(RATINGS_KEY, {})
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "uxlab-project10-backup.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function importBackup(jsonText) {
    const parsed = JSON.parse(jsonText);
    const incoming = parsed && parsed.data ? parsed.data : parsed;
    if (!incoming || !incoming.settings || !Array.isArray(incoming.articles)) {
      throw new Error("ملف النسخة الاحتياطية غير صالح.");
    }
    saveData(incoming);
    if (parsed && parsed.ratings) {
      safeWrite(RATINGS_KEY, parsed.ratings);
    }
    return getData();
  }

  function moveItem(array, index, direction) {
    const target = index + direction;
    if (target < 0 || target >= array.length) return array;
    const copy = array.slice();
    const temp = copy[index];
    copy[index] = copy[target];
    copy[target] = temp;
    return copy;
  }

  function getSyncStatus() {
    return syncStatus;
  }

  window.UXStore = {
    getData,
    saveData,
    resetData,
    syncFromCloud,
    syncVisitorCount,
    getSyncStatus,
    incrementArticleViews,
    getRatings,
    getUserRating,
    saveRating,
    getVisitorCount,
    getTheme,
    setTheme,
    getReaderFontSize,
    setReaderFontSize,
    exportBackup,
    importBackup,
    moveItem
  };
})();
