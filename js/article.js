/* ==========================================================
   UX LAB — ARTICLE DETAIL (article.html)
   REAL Views Counter + Single-Vote Editable Star Rating
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
  window.UXUI.renderShell("home");

  const params = new URLSearchParams(location.search);
  const articleId = params.get("id");
  const catParam = params.get("category");
  const data = window.UXStore.getData();
  const esc = window.UXUI.escapeHtml;

  const article = articleId
    ? data.articles.find((a) => String(a.id) === String(articleId))
    : catParam
      ? data.articles.find((a) => a.category === catParam)
      : data.articles[0];

  const container = document.getElementById("articlePaper");
  if (!article || !container) {
    if (container) {
      container.innerHTML = `
        <div class="empty-state">
          <h2>المقال غير موجود</h2>
          <p style="margin:12px 0 20px;">ربما تم حذفه أو تغيّر الرابط.</p>
          <a href="index.html" class="btn btn-primary">العودة للرئيسية</a>
        </div>
      `;
    }
    return;
  }

  // Real view increment saved to localStorage
  const views = window.UXStore.incrementArticleViews(article.id);
  const catLabel = data.categories[article.category] || "عام";
  document.title = `${article.title} | ${data.settings.siteName}`;

  const bodyHtml = formatContent(article.content || article.description);

  container.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:20px;">
      <a href="index.html#articles" class="btn btn-outline btn-sm">→ العودة للمقالات</a>
      <div class="font-controls">
        <button type="button" class="btn btn-soft btn-sm" id="fontDec">A−</button>
        <button type="button" class="btn btn-soft btn-sm" id="fontReset">A</button>
        <button type="button" class="btn btn-soft btn-sm" id="fontInc">A+</button>
      </div>
    </div>

    <span class="badge">${esc(catLabel)}</span>
    <h1>${esc(article.title)}</h1>
    <p class="article-lead">${esc(article.description)}</p>
    <div style="display:flex;gap:16px;flex-wrap:wrap;margin-bottom:20px;color:var(--text-muted);font-size:0.88rem;font-weight:600;">
      <span>👁 ${views} مشاهدة</span>
      <span>⏱ قراءة ~${Math.max(1, Math.ceil((article.content || "").split(/\s+/).length / 130))} دقائق</span>
    </div>

    ${article.image ? `<img src="${esc(article.image)}" alt="${esc(article.title)}" class="article-cover">` : ""}

    <div class="article-content">${bodyHtml}</div>

    <section class="rating-box">
      <h3>ما رأيك في هذا المقال؟</h3>
      <p>يمكنك تقييم المقال وتعديل تقييمك في أي وقت (تقييم واحد لكل مستخدم).</p>
      <div class="rating-stars" id="ratingStars" role="group" aria-label="تقييم المقال">
        ${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-val="${n}" aria-label="${n} نجوم">★</button>`).join("")}
      </div>
      <p id="ratingMsg" style="font-weight:600;color:var(--brand-primary);"></p>
      <div class="rating-stats">
        <strong id="avgRating">0.0</strong>
        <span id="ratingCount">0 تقييم</span>
      </div>
    </section>
  `;

  // Font controls
  document.getElementById("fontInc").addEventListener("click", () => {
    window.UXStore.setReaderFontSize(window.UXStore.getReaderFontSize() + 2);
  });
  document.getElementById("fontDec").addEventListener("click", () => {
    window.UXStore.setReaderFontSize(window.UXStore.getReaderFontSize() - 2);
  });
  document.getElementById("fontReset").addEventListener("click", () => {
    window.UXStore.setReaderFontSize(16);
  });

  // Rating widget
  const starButtons = Array.from(document.querySelectorAll("#ratingStars button"));
  const avgEl = document.getElementById("avgRating");
  const countEl = document.getElementById("ratingCount");
  const msgEl = document.getElementById("ratingMsg");

  function updateRatingView() {
    const ratings = window.UXStore.getRatings(article.id);
    const userVal = window.UXStore.getUserRating(article.id);
    const avg = ratings.length
      ? ratings.reduce((acc, v) => acc + Number(v), 0) / ratings.length
      : 0;
    avgEl.textContent = avg.toFixed(1);
    countEl.textContent = `${ratings.length} تقييم`;
    const highlight = userVal || Math.round(avg);
    starButtons.forEach((btn) => {
      btn.classList.toggle("filled", Number(btn.dataset.val) <= highlight);
    });
    if (userVal > 0 && !msgEl.textContent) {
      msgEl.textContent = `تقييمك الحالي: ${userVal} من 5 نجوم`;
    }
  }

  starButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = Number(btn.dataset.val);
      const res = window.UXStore.saveRating(article.id, val);
      msgEl.textContent = res.updated
        ? `تم تحديث تقييمك إلى ${val} من 5 نجوم ✅`
        : `شكرًا لك! تم تسجيل تقييمك (${val} من 5 نجوم) ✅`;
      updateRatingView();
      window.UXUI.showToast(res.updated ? "تم تحديث تقييمك بنجاح" : "تم حفظ تقييمك بنجاح");
    });
  });

  updateRatingView();

  function formatContent(raw) {
    return String(raw || "")
      .split(/\n{2,}/)
      .map((block) => block.trim())
      .filter(Boolean)
      .map((block) => {
        if (block.startsWith("## ")) {
          return `<h2>${esc(block.slice(3))}</h2>`;
        }
        return `<p>${esc(block).replace(/\n/g, "<br>")}</p>`;
      })
      .join("");
  }
});
