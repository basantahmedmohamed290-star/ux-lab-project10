/* ==========================================================
   UX LAB — SHARED UI SHELL, MOTION & UTILITIES
   Theme, Header/Drawer, Branding, Reveal, Counters, Toast, Modal
   ========================================================== */

(function () {
  const NAV_ITEMS = [
    { href: "index.html", label: "الرئيسية", icon: "🏠", key: "home" },
    { href: "research.html", label: "البحث والمهام", icon: "🧪", key: "research" },
    { href: "crap.html", label: "مبادئ CRAP", icon: "🎨", key: "crap" },
    { href: "about.html", label: "فريق العمل", icon: "👥", key: "about" },
    { href: "admin.html", label: "الإعدادات", icon: "⚙️", key: "admin" }
  ];

  function applyBrandTheme() {
    const data = window.UXStore.getData();
    const theme = window.UXStore.getTheme();
    document.documentElement.setAttribute("data-theme", theme);
    window.UXStore.setReaderFontSize(window.UXStore.getReaderFontSize());

    if (data.settings.primaryColor) {
      document.documentElement.style.setProperty("--brand-primary", data.settings.primaryColor);
    }
    return data;
  }

  function renderShell(activeKey) {
    const data = applyBrandTheme();
    const s = data.settings;
    const isDark = window.UXStore.getTheme() === "dark";
    const markLetter = (s.siteName || "U").trim().charAt(0).toUpperCase();

    const headerEl = document.getElementById("siteHeader");
    if (headerEl) {
      headerEl.className = "site-header";
      headerEl.innerHTML = `
        <div class="container nav-wrap">
          <a href="index.html" class="brand-logo" aria-label="${escapeHtml(s.siteName)}">
            <span class="brand-mark">${escapeHtml(markLetter)}</span>
            <span class="brand-text">
              <span>${escapeHtml(s.siteName)}</span>
              <small>${escapeHtml(s.siteTagline)}</small>
            </span>
          </a>

          <nav class="nav-links" aria-label="التنقل الرئيسي">
            ${NAV_ITEMS.map(
              (item) => `<a href="${item.href}" class="${item.key === activeKey ? "active" : ""}">${item.label}</a>`
            ).join("")}
          </nav>

          <div class="nav-actions">
            <button type="button" class="icon-btn" id="themeToggleBtn" aria-label="تبديل الوضع الليلي" title="تبديل الوضع الليلي">
              ${isDark ? "☀️" : "🌙"}
            </button>
            <button type="button" class="icon-btn menu-toggle" id="menuToggleBtn" aria-label="فتح القائمة" aria-expanded="false">
              ☰
            </button>
          </div>
        </div>
      `;
    }

    // Drawer
    let backdrop = document.getElementById("drawerBackdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "drawerBackdrop";
      backdrop.className = "drawer-backdrop";
      document.body.appendChild(backdrop);
    }

    let drawer = document.getElementById("mobileDrawer");
    if (!drawer) {
      drawer = document.createElement("aside");
      drawer.id = "mobileDrawer";
      drawer.className = "mobile-drawer";
      drawer.setAttribute("aria-label", "قائمة الموبايل");
      document.body.appendChild(drawer);
    }

    drawer.innerHTML = `
      <div class="drawer-header">
        <strong>${escapeHtml(s.siteName)}</strong>
        <button type="button" class="icon-btn" id="drawerCloseBtn" aria-label="إغلاق القائمة">✕</button>
      </div>
      ${NAV_ITEMS.map(
        (item) => `<a href="${item.href}" class="${item.key === activeKey ? "active" : ""}"><span>${item.icon}</span> ${item.label}</a>`
      ).join("")}
    `;

    // Footer
    const footerEl = document.getElementById("siteFooter");
    if (footerEl) {
      footerEl.className = "site-footer";
      footerEl.innerHTML = `
        <div class="container">
          <div class="footer-grid">
            <div>
              <h4>${escapeHtml(s.siteName)}</h4>
              <p>${escapeHtml(s.heroDescription)}</p>
            </div>
            <div>
              <h4>صفحات المشروع</h4>
              <div class="footer-links">
                <a href="index.html">الرئيسية</a>
                <a href="research.html">البحث التقني والمهام</a>
                <a href="crap.html">مبادئ CRAP التفاعلية</a>
              </div>
            </div>
            <div>
              <h4>الإدارة والفريق</h4>
              <div class="footer-links">
                <a href="about.html">فريق العمل (الطلاب الـ 5)</a>
                <a href="admin.html">لوحة التحكم والإعدادات</a>
              </div>
            </div>
          </div>
          <div class="footer-bottom">
            <span>© ${new Date().getFullYear()} ${escapeHtml(s.siteName)} — ${escapeHtml(s.footerNote)}</span>
            <span>HTML5 • CSS3 • JavaScript (60fps Responsive)</span>
          </div>
        </div>
      `;
    }

    // Reading Progress Bar
    if (!document.getElementById("readingProgressBar")) {
      const barWrap = document.createElement("div");
      barWrap.className = "reading-progress";
      barWrap.innerHTML = `<div class="reading-progress__bar" id="readingProgressBar"></div>`;
      document.body.prepend(barWrap);
    }

    // Back to top
    if (!document.getElementById("backToTopBtn")) {
      const topBtn = document.createElement("button");
      topBtn.id = "backToTopBtn";
      topBtn.type = "button";
      topBtn.className = "back-to-top";
      topBtn.setAttribute("aria-label", "العودة للأعلى");
      topBtn.textContent = "↑";
      document.body.appendChild(topBtn);
      topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    }

    // Toast container
    if (!document.getElementById("toastContainer")) {
      const tc = document.createElement("div");
      tc.id = "toastContainer";
      tc.className = "toast-container";
      tc.setAttribute("aria-live", "polite");
      document.body.appendChild(tc);
    }

    bindShellEvents();
    initScrollEffects();
    initRevealObserver();

    // Auto-sync from Supabase cloud on every page load (once per load)
    if (!window.__uxlabCloudStarted && window.UXStore.syncFromCloud) {
      window.__uxlabCloudStarted = true;
      window.UXStore.syncFromCloud().then((changed) => {
        if (changed && !sessionStorage.getItem("uxlab_reloaded_once")) {
          sessionStorage.setItem("uxlab_reloaded_once", "1");
          location.reload();
        } else {
          sessionStorage.removeItem("uxlab_reloaded_once");
        }
      });
      if (window.UXStore.syncVisitorCount) {
        window.UXStore.syncVisitorCount();
      }
    }
  }

  function bindShellEvents() {
    const themeBtn = document.getElementById("themeToggleBtn");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const next = window.UXStore.getTheme() === "dark" ? "light" : "dark";
        window.UXStore.setTheme(next);
        themeBtn.textContent = next === "dark" ? "☀️" : "🌙";
      });
    }

    const menuBtn = document.getElementById("menuToggleBtn");
    const closeBtn = document.getElementById("drawerCloseBtn");
    const drawer = document.getElementById("mobileDrawer");
    const backdrop = document.getElementById("drawerBackdrop");

    const toggleDrawer = (open) => {
      if (!drawer || !backdrop) return;
      drawer.classList.toggle("open", open);
      backdrop.classList.toggle("open", open);
      if (menuBtn) menuBtn.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    };

    if (menuBtn) menuBtn.addEventListener("click", () => toggleDrawer(true));
    if (closeBtn) closeBtn.addEventListener("click", () => toggleDrawer(false));
    if (backdrop) backdrop.addEventListener("click", () => toggleDrawer(false));
  }

  function initScrollEffects() {
    const header = document.getElementById("siteHeader");
    const bar = document.getElementById("readingProgressBar");
    const topBtn = document.getElementById("backToTopBtn");

    const onScroll = () => {
      const y = window.scrollY;
      if (header) header.classList.toggle("is-scrolled", y > 16);
      if (topBtn) topBtn.classList.toggle("show", y > 360);
      if (bar) {
        const max = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        bar.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + "%";
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  let revealObserver;
  function revealInViewOrAbove() {
    const vh = window.innerHeight || document.documentElement.clientHeight || 800;
    document.querySelectorAll(".reveal:not(.is-visible)").forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh + 120) {
        el.classList.add("is-visible");
        if (revealObserver) revealObserver.unobserve(el);
      }
    });
  }

  function initRevealObserver() {
    const els = document.querySelectorAll(".reveal:not(.is-visible)");
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.01, rootMargin: "120px 0px" }
      );
      window.addEventListener("scroll", revealInViewOrAbove, { passive: true });
      window.addEventListener("hashchange", () => setTimeout(revealInViewOrAbove, 80));
    }
    els.forEach((el) => revealObserver.observe(el));
    revealInViewOrAbove();
    setTimeout(() => {
      document.querySelectorAll(".reveal:not(.is-visible)").forEach((el) => {
        el.classList.add("is-visible");
      });
    }, 900);
  }

  function animateCounter(el, targetValue, duration = 700) {
    if (!el) return;
    const end = Number(targetValue) || 0;
    const startTime = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * eased).toLocaleString("en-US");
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function showToast(message, type = "success") {
    const tc = document.getElementById("toastContainer");
    if (!tc) return;
    const toast = document.createElement("div");
    toast.className = "toast" + (type !== "success" ? " " + type : "");
    const icon = type === "error" ? "❌" : type === "warning" ? "⚠️" : "✅";
    toast.innerHTML = `<span>${icon}</span><span>${escapeHtml(message)}</span>`;
    tc.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translate3d(0, 10px, 0)";
      toast.style.transition = "all 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 2800);
  }

  function confirmModal(title, message) {
    return new Promise((resolve) => {
      const overlay = document.createElement("div");
      overlay.className = "modal-overlay open";
      overlay.innerHTML = `
        <div class="modal-box" role="dialog" aria-modal="true">
          <h3>${escapeHtml(title)}</h3>
          <p>${escapeHtml(message)}</p>
          <div class="modal-actions">
            <button type="button" class="btn btn-outline btn-sm" id="modalCancelBtn">إلغاء</button>
            <button type="button" class="btn btn-danger btn-sm" id="modalConfirmBtn">تأكيد</button>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);
      const cleanup = (val) => {
        overlay.classList.remove("open");
        setTimeout(() => overlay.remove(), 200);
        resolve(val);
      };
      overlay.querySelector("#modalCancelBtn").addEventListener("click", () => cleanup(false));
      overlay.querySelector("#modalConfirmBtn").addEventListener("click", () => cleanup(true));
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay) cleanup(false);
      });
    });
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("تعذّر قراءة الصورة."));
      reader.readAsDataURL(file);
    });
  }

  window.UXUI = {
    renderShell,
    applyBrandTheme,
    initRevealObserver,
    animateCounter,
    showToast,
    confirmModal,
    escapeHtml,
    fileToDataUrl
  };
})();
