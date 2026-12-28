/* ==========================================================
   UX LAB — HOME PAGE (index.html)
   Dynamic Hero, Featured Article, Most Read, Search & Filters
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
  window.UXUI.renderShell("home");

  const data = window.UXStore.getData();
  const s = data.settings;
  const esc = window.UXUI.escapeHtml;

  // Dynamic Hero Text
  const heroBadge = document.getElementById("heroBadgeText");
  const heroTitleTop = document.getElementById("heroTitleTop");
  const heroTitleHighlight = document.getElementById("heroTitleHighlight");
  const heroDesc = document.getElementById("heroDesc");
  if (heroBadge) heroBadge.textContent = s.heroBadge;
  if (heroTitleTop) heroTitleTop.textContent = s.heroTitleTop;
  if (heroTitleHighlight) heroTitleHighlight.textContent = s.heroTitleHighlight;
  if (heroDesc) heroDesc.textContent = s.heroDescription;
  document.title = `${s.siteName} — ${s.siteTagline}`;

  // Visitor Counter (session-based fix)
  window.UXUI.animateCounter(
    document.getElementById("visitorCount"),
    window.UXStore.getVisitorCount(),
    850
  );

  // Featured Article
  const featuredWrap = document.getElementById("featuredArticleWrap");
  if (featuredWrap && data.articles.length > 0) {
    const featured =
      data.articles.find((a) => a.id === s.featuredArticleId) || data.articles[0];
    const catLabel = data.categories[featured.category] || "عام";
    featuredWrap.innerHTML = `
      <article class="surface-card featured-card reveal">
        <div class="featured-media">
          <img src="${esc(featured.image || "assets/images/article-pdca.jpg")}" alt="${esc(featured.title)}" loading="lazy">
          <span class="featured-badge">★ مقال مميز</span>
        </div>
        <div class="featured-body">
          <span class="badge">${esc(catLabel)}</span>
          <h2>${esc(featured.title)}</h2>
          <p>${esc(featured.description)}</p>
          <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;">
            <a href="article.html?id=${encodeURIComponent(featured.id)}" class="btn btn-primary">
              اقرأ المقال الآن <span>←</span>
            </a>
            <span style="color:var(--text-muted);font-size:0.86rem;font-weight:600;">
              👁 ${Number(featured.views || 0)} قراءة
            </span>
          </div>
        </div>
      </article>
    `;
  }

  // Most Read (Top 3 sorted by REAL views)
  const mostReadGrid = document.getElementById("mostReadGrid");
  if (mostReadGrid) {
    const topArticles = data.articles
      .slice()
      .sort((a, b) => Number(b.views || 0) - Number(a.views || 0))
      .slice(0, 3);

    mostReadGrid.innerHTML = topArticles.length
      ? topArticles
          .map((art, i) => {
            const catLabel = data.categories[art.category] || "عام";
            return `
              <article class="surface-card interactive article-card reveal reveal-delay-${i + 1}" onclick="location.href='article.html?id=${encodeURIComponent(art.id)}'">
                <div class="article-card__img">
                  <img src="${esc(art.image || "assets/images/article-frontend.jpg")}" alt="${esc(art.title)}" loading="lazy">
                </div>
                <div class="article-card__body">
                  <span class="badge badge-indigo">${esc(catLabel)}</span>
                  <h3>${esc(art.title)}</h3>
                  <p>${esc(art.description)}</p>
                  <div class="article-card__meta">
                    <span>👁 ${Number(art.views || 0)} قراءة</span>
                    <span>#${i + 1} الأكثر قراءة</span>
                  </div>
                </div>
              </article>
            `;
          })
          .join("")
      : `<div class="empty-state">لا توجد مقالات مقروءة بعد.</div>`;
  }

  // Filter Pills & Latest Articles Grid
  const filterWrap = document.getElementById("categoryFilters");
  const articlesGrid = document.getElementById("articlesGrid");
  const searchInput = document.getElementById("searchInput");
  let activeCategory = "all";

  if (filterWrap) {
    const pills = [{ key: "all", label: "الكل" }].concat(
      Object.entries(data.categories).map(([key, label]) => ({ key, label }))
    );
    filterWrap.innerHTML = pills
      .map(
        (p) =>
          `<button type="button" class="filter-pill ${p.key === "all" ? "active" : ""}" data-category="${esc(p.key)}">${esc(p.label)}</button>`
      )
      .join("");

    filterWrap.querySelectorAll(".filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        filterWrap.querySelectorAll(".filter-pill").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeCategory = btn.dataset.category;
        renderArticles();
      });
    });
  }

  function renderArticles() {
    if (!articlesGrid) return;
    const q = (searchInput?.value || "").trim().toLowerCase();
    const list = data.articles.filter((art) => {
      const catOk = activeCategory === "all" || art.category === activeCategory;
      const textOk =
        !q ||
        (art.title || "").toLowerCase().includes(q) ||
        (art.description || "").toLowerCase().includes(q);
      return catOk && textOk;
    });

    if (list.length === 0) {
      articlesGrid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">لم يتم العثور على مقالات مطابقة لبحثك.</div>`;
      return;
    }

    articlesGrid.innerHTML = list
      .map((art, i) => {
        const catLabel = data.categories[art.category] || "عام";
        return `
          <article class="surface-card interactive article-card reveal reveal-delay-${(i % 3) + 1}" onclick="location.href='article.html?id=${encodeURIComponent(art.id)}'">
            <div class="article-card__img">
              <img src="${esc(art.image || "assets/images/article-frontend.jpg")}" alt="${esc(art.title)}" loading="lazy">
            </div>
            <div class="article-card__body">
              <span class="badge">${esc(catLabel)}</span>
              <h3>${esc(art.title)}</h3>
              <p>${esc(art.description)}</p>
              <div class="article-card__meta">
                <span>👁 ${Number(art.views || 0)} قراءة</span>
                <span>اقرأ المقال ←</span>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    window.UXUI.initRevealObserver();
  }

  if (searchInput) {
    searchInput.addEventListener("input", renderArticles);
  }

  renderArticles();
  window.UXUI.initRevealObserver();
});
