/* ==========================================================
   UX LAB — ADMIN & SETTINGS PANEL (admin.html)
   Full Control: Articles (CRUD + Reorder + Featured),
   Team Members (Rename + Reorder + Add/Remove + Avatar),
   Site Settings & Accent Color, Project 10 Data, JSON Backup
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
  window.UXUI.renderShell("admin");
  const esc = window.UXUI.escapeHtml;
  let editingArticleId = null;
  let editingTeamId = null;

  // Tabs
  const tabs = document.querySelectorAll(".admin-tab");
  const panels = document.querySelectorAll(".admin-panel");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active"));
      panels.forEach((p) => p.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById(tab.dataset.tab)?.classList.add("active");
    });
  });

  function renderStats() {
    const data = window.UXStore.getData();
    const totalViews = data.articles.reduce((s, a) => s + Number(a.views || 0), 0);
    window.UXUI.animateCounter(document.getElementById("statArticles"), data.articles.length, 450);
    window.UXUI.animateCounter(document.getElementById("statTeam"), data.team.length, 450);
    window.UXUI.animateCounter(document.getElementById("statViews"), totalViews, 450);
    window.UXUI.animateCounter(
      document.getElementById("statVisitors"),
      window.UXStore.getVisitorCount(),
      450
    );
  }

  // ===================== ARTICLES MANAGER =====================
  const articleForm = document.getElementById("articleForm");
  const artTitle = document.getElementById("artTitle");
  const artCategory = document.getElementById("artCategory");
  const artDesc = document.getElementById("artDesc");
  const artContent = document.getElementById("artContent");
  const artImage = document.getElementById("artImage");
  const artImageFile = document.getElementById("artImageFile");
  const artPreview = document.getElementById("artImgPreview");
  const artSubmitBtn = document.getElementById("artSubmitBtn");
  const artCancelBtn = document.getElementById("artCancelBtn");
  const adminArticleSearch = document.getElementById("adminArticleSearch");
  const adminArticlesList = document.getElementById("adminArticlesList");

  artImage?.addEventListener("input", () => updatePreview(artPreview, artImage.value.trim()));
  artImageFile?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await window.UXUI.fileToDataUrl(file);
    artImage.value = url;
    updatePreview(artPreview, url);
  });

  function updatePreview(imgEl, src) {
    if (!imgEl) return;
    if (src) {
      imgEl.src = src;
      imgEl.style.display = "block";
    } else {
      imgEl.style.display = "none";
    }
  }

  function resetArticleForm() {
    editingArticleId = null;
    articleForm?.reset();
    updatePreview(artPreview, "");
    if (artSubmitBtn) artSubmitBtn.textContent = "➕ إضافة المقال";
    if (artCancelBtn) artCancelBtn.style.display = "none";
  }

  artCancelBtn?.addEventListener("click", resetArticleForm);

  articleForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = window.UXStore.getData();
    const payload = {
      title: artTitle.value.trim(),
      category: artCategory.value,
      description: artDesc.value.trim(),
      content: artContent.value.trim(),
      image: artImage.value.trim() || "assets/images/article-frontend.jpg"
    };

    if (editingArticleId) {
      const idx = data.articles.findIndex((a) => a.id === editingArticleId);
      if (idx !== -1) data.articles[idx] = { ...data.articles[idx], ...payload };
      window.UXUI.showToast("تم تحديث المقال بنجاح");
    } else {
      data.articles.unshift({
        id: "art-" + Date.now(),
        views: 0,
        ...payload
      });
      window.UXUI.showToast("تمت إضافة المقال بنجاح");
    }

    window.UXStore.saveData(data);
    resetArticleForm();
    renderArticlesList();
    renderStats();
  });

  adminArticleSearch?.addEventListener("input", renderArticlesList);

  function renderArticlesList() {
    if (!adminArticlesList) return;
    const data = window.UXStore.getData();
    const q = (adminArticleSearch?.value || "").trim().toLowerCase();
    const filtered = data.articles
      .map((item, realIdx) => ({ item, realIdx }))
      .filter(
        ({ item }) =>
          !q ||
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
      );

    if (!filtered.length) {
      adminArticlesList.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">لا توجد مقالات مطابقة.</div>`;
      return;
    }

    adminArticlesList.innerHTML = filtered
      .map(({ item, realIdx }) => {
        const isFeatured = data.settings.featuredArticleId === item.id;
        return `
          <div class="admin-item-card">
            <div class="admin-item-head">
              <span class="badge">${esc(data.categories[item.category] || "عام")}</span>
              <div class="reorder-group">
                <button type="button" class="reorder-btn" data-art-move="${realIdx}" data-dir="-1" ${realIdx === 0 ? "disabled" : ""} title="نقل لأعلى">↑</button>
                <button type="button" class="reorder-btn" data-art-move="${realIdx}" data-dir="1" ${realIdx === data.articles.length - 1 ? "disabled" : ""} title="نقل لأسفل">↓</button>
              </div>
            </div>
            <h3>${esc(item.title)}</h3>
            <p style="font-size:0.86rem;">${esc(item.description)}</p>
            <div class="admin-item-actions">
              <button type="button" class="btn btn-soft btn-sm" data-art-feat="${esc(item.id)}">
                ${isFeatured ? "★ مميز حاليًا" : "☆ تعيين كمميز"}
              </button>
              <button type="button" class="btn btn-outline btn-sm" data-art-edit="${esc(item.id)}">تعديل</button>
              <button type="button" class="btn btn-danger btn-sm" data-art-del="${esc(item.id)}">حذف</button>
            </div>
          </div>
        `;
      })
      .join("");

    adminArticlesList.querySelectorAll("[data-art-move]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = window.UXStore.getData();
        d.articles = window.UXStore.moveItem(
          d.articles,
          Number(btn.dataset.artMove),
          Number(btn.dataset.dir)
        );
        window.UXStore.saveData(d);
        renderArticlesList();
        window.UXUI.showToast("تم تغيير ترتيب المقالات");
      });
    });

    adminArticlesList.querySelectorAll("[data-art-feat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = window.UXStore.getData();
        d.settings.featuredArticleId = btn.dataset.artFeat;
        window.UXStore.saveData(d);
        renderArticlesList();
        window.UXUI.showToast("تم تعيين المقال المميز في الرئيسية");
      });
    });

    adminArticlesList.querySelectorAll("[data-art-edit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = window.UXStore.getData();
        const found = d.articles.find((a) => a.id === btn.dataset.artEdit);
        if (!found) return;
        editingArticleId = found.id;
        artTitle.value = found.title;
        artCategory.value = found.category;
        artDesc.value = found.description;
        artContent.value = found.content || "";
        artImage.value = found.image || "";
        updatePreview(artPreview, artImage.value);
        artSubmitBtn.textContent = "💾 حفظ التعديلات";
        artCancelBtn.style.display = "inline-flex";
        articleForm.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    adminArticlesList.querySelectorAll("[data-art-del]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const ok = await window.UXUI.confirmModal(
          "حذف المقال",
          "هل أنت متأكد من حذف هذا المقال نهائيًا؟"
        );
        if (!ok) return;
        const d = window.UXStore.getData();
        d.articles = d.articles.filter((a) => a.id !== btn.dataset.artDel);
        if (d.settings.featuredArticleId === btn.dataset.artDel) {
          d.settings.featuredArticleId = d.articles[0]?.id || "";
        }
        window.UXStore.saveData(d);
        if (editingArticleId === btn.dataset.artDel) resetArticleForm();
        renderArticlesList();
        renderStats();
        window.UXUI.showToast("تم حذف المقال", "warning");
      });
    });
  }

  // ===================== TEAM MANAGER (RENAME + REORDER) =====================
  const teamForm = document.getElementById("teamForm");
  const tmName = document.getElementById("tmName");
  const tmRole = document.getElementById("tmRole");
  const tmTask = document.getElementById("tmTask");
  const tmAvatar = document.getElementById("tmAvatar");
  const tmAvatarFile = document.getElementById("tmAvatarFile");
  const tmSubmitBtn = document.getElementById("tmSubmitBtn");
  const tmCancelBtn = document.getElementById("tmCancelBtn");
  const adminTeamList = document.getElementById("adminTeamList");

  tmAvatarFile?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    tmAvatar.value = await window.UXUI.fileToDataUrl(file);
    window.UXUI.showToast("تم تجهيز صورة العضو");
  });

  function resetTeamForm() {
    editingTeamId = null;
    teamForm?.reset();
    if (tmSubmitBtn) tmSubmitBtn.textContent = "➕ إضافة عضو للفريق";
    if (tmCancelBtn) tmCancelBtn.style.display = "none";
  }

  tmCancelBtn?.addEventListener("click", resetTeamForm);

  teamForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = window.UXStore.getData();
    const payload = {
      name: tmName.value.trim(),
      role: tmRole.value.trim(),
      task: tmTask.value.trim(),
      avatar: tmAvatar.value.trim()
    };

    if (editingTeamId) {
      const idx = d.team.findIndex((m) => m.id === editingTeamId);
      if (idx !== -1) d.team[idx] = { ...d.team[idx], ...payload };
      window.UXUI.showToast("تم تعديل بيانات العضو بنجاح");
    } else {
      d.team.push({ id: "std-" + Date.now(), ...payload });
      window.UXUI.showToast("تمت إضافة العضو للفريق");
    }

    window.UXStore.saveData(d);
    resetTeamForm();
    renderTeamList();
    renderStats();
  });

  function renderTeamList() {
    if (!adminTeamList) return;
    const d = window.UXStore.getData();
    if (!d.team.length) {
      adminTeamList.innerHTML = `<div class="empty-state">لا يوجد أعضاء حاليًا.</div>`;
      return;
    }

    adminTeamList.innerHTML = d.team
      .map((member, idx) => {
        const init = (member.name || "ط").trim().charAt(0).toUpperCase();
        return `
          <div class="team-admin-row">
            <div style="display:flex;align-items:center;gap:10px;">
              <span class="badge">#${idx + 1}</span>
              <div class="team-avatar" style="width:52px;height:52px;font-size:1.25rem;">
                ${member.avatar ? `<img src="${esc(member.avatar)}" alt="${esc(member.name)}">` : esc(init)}
              </div>
            </div>
            <div>
              <h3 style="font-size:1.04rem;margin-bottom:4px;">${esc(member.name)}</h3>
              <span class="badge badge-indigo" style="margin-bottom:6px;">${esc(member.role)}</span>
              <p style="font-size:0.86rem;">${esc(member.task)}</p>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <button type="button" class="reorder-btn" data-tm-move="${idx}" data-dir="-1" ${idx === 0 ? "disabled" : ""} title="تقديم لأعلى">↑</button>
              <button type="button" class="reorder-btn" data-tm-move="${idx}" data-dir="1" ${idx === d.team.length - 1 ? "disabled" : ""} title="تأخير لأسفل">↓</button>
              <button type="button" class="btn btn-outline btn-sm" data-tm-edit="${esc(member.id)}">تعديل الاسم/الدور</button>
              <button type="button" class="btn btn-danger btn-sm" data-tm-del="${esc(member.id)}">حذف</button>
            </div>
          </div>
        `;
      })
      .join("");

    adminTeamList.querySelectorAll("[data-tm-move]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const data = window.UXStore.getData();
        data.team = window.UXStore.moveItem(
          data.team,
          Number(btn.dataset.tmMove),
          Number(btn.dataset.dir)
        );
        window.UXStore.saveData(data);
        renderTeamList();
        window.UXUI.showToast("تم تحديث ترتيب الفريق في صفحة من نحن ✅");
      });
    });

    adminTeamList.querySelectorAll("[data-tm-edit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const data = window.UXStore.getData();
        const found = data.team.find((m) => m.id === btn.dataset.tmEdit);
        if (!found) return;
        editingTeamId = found.id;
        tmName.value = found.name;
        tmRole.value = found.role;
        tmTask.value = found.task;
        tmAvatar.value = found.avatar || "";
        tmSubmitBtn.textContent = "💾 حفظ تعديل العضو";
        tmCancelBtn.style.display = "inline-flex";
        teamForm.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    adminTeamList.querySelectorAll("[data-tm-del]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const ok = await window.UXUI.confirmModal(
          "حذف العضو",
          "هل أنت متأكد من حذف هذا العضو من قائمة الفريق؟"
        );
        if (!ok) return;
        const data = window.UXStore.getData();
        data.team = data.team.filter((m) => m.id !== btn.dataset.tmDel);
        window.UXStore.saveData(data);
        if (editingTeamId === btn.dataset.tmDel) resetTeamForm();
        renderTeamList();
        renderStats();
        window.UXUI.showToast("تم حذف العضو", "warning");
      });
    });
  }

  // ===================== SITE SETTINGS =====================
  const settingsForm = document.getElementById("settingsForm");
  function fillSettingsForm() {
    const s = window.UXStore.getData().settings;
    document.getElementById("setSiteName").value = s.siteName;
    document.getElementById("setTagline").value = s.siteTagline;
    document.getElementById("setColor").value = s.primaryColor;
    document.getElementById("setFormsUrl").value = s.formsUrl || "";
    document.getElementById("setHeroBadge").value = s.heroBadge;
    document.getElementById("setHeroTop").value = s.heroTitleTop;
    document.getElementById("setHeroHighlight").value = s.heroTitleHighlight;
    document.getElementById("setHeroDesc").value = s.heroDescription;
    document.getElementById("setFooter").value = s.footerNote;
  }

  settingsForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = window.UXStore.getData();
    d.settings = {
      ...d.settings,
      siteName: document.getElementById("setSiteName").value.trim(),
      siteTagline: document.getElementById("setTagline").value.trim(),
      primaryColor: document.getElementById("setColor").value,
      formsUrl: document.getElementById("setFormsUrl").value.trim(),
      heroBadge: document.getElementById("setHeroBadge").value.trim(),
      heroTitleTop: document.getElementById("setHeroTop").value.trim(),
      heroTitleHighlight: document.getElementById("setHeroHighlight").value.trim(),
      heroDescription: document.getElementById("setHeroDesc").value.trim(),
      footerNote: document.getElementById("setFooter").value.trim()
    };
    window.UXStore.saveData(d);
    window.UXUI.renderShell("admin");
    window.UXUI.showToast("تم حفظ إعدادات الموقع وتطبيقها فورًا ✅");
  });

  // ===================== PROJECT 10 DATA (Persona / Comparison / PDCA) =====================
  const projectDataForm = document.getElementById("projectDataForm");
  const pdcaShotFile = document.getElementById("pdcaShotFile");

  pdcaShotFile?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    document.getElementById("pdcaShotInput").value = await window.UXUI.fileToDataUrl(file);
    window.UXUI.showToast("تم تحميل لقطة شاشة PDCA");
  });

  function fillProjectDataForm() {
    const d = window.UXStore.getData();
    document.getElementById("pName").value = d.persona.name;
    document.getElementById("pDevice").value = d.persona.device;
    document.getElementById("pGoal").value = d.persona.goal;
    document.getElementById("pPain").value = d.persona.painPoint;
    document.getElementById("pCount").value = d.persona.surveyCount;
    document.getElementById("pSummary").value = d.persona.surveySummary;

    const m = d.comparison.metrics;
    [0, 1, 2, 3].forEach((i) => {
      document.getElementById(`g${i}`).value = m[i]?.google ?? 80;
      document.getElementById(`y${i}`).value = m[i]?.yahoo ?? 70;
    });
    document.getElementById("cmpSuggestions").value = d.comparison.suggestions;

    document.getElementById("pdcaSiteInput").value = d.pdca.siteName;
    document.getElementById("pdcaShotInput").value = d.pdca.screenshot || "";
    document.getElementById("pdcaPlanInput").value = d.pdca.plan;
    document.getElementById("pdcaDoInput").value = d.pdca.do;
    document.getElementById("pdcaCheckInput").value = d.pdca.check;
    document.getElementById("pdcaActInput").value = d.pdca.act;
    document.getElementById("pdcaImpactInput").value = d.pdca.impact;
  }

  projectDataForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = window.UXStore.getData();
    d.persona = {
      ...d.persona,
      name: document.getElementById("pName").value.trim(),
      device: document.getElementById("pDevice").value.trim(),
      goal: document.getElementById("pGoal").value.trim(),
      painPoint: document.getElementById("pPain").value.trim(),
      surveyCount: Number(document.getElementById("pCount").value || 0),
      surveySummary: document.getElementById("pSummary").value.trim()
    };
    [0, 1, 2, 3].forEach((i) => {
      if (d.comparison.metrics[i]) {
        d.comparison.metrics[i].google = Number(document.getElementById(`g${i}`).value || 0);
        d.comparison.metrics[i].yahoo = Number(document.getElementById(`y${i}`).value || 0);
      }
    });
    d.comparison.suggestions = document.getElementById("cmpSuggestions").value.trim();
    d.pdca = {
      siteName: document.getElementById("pdcaSiteInput").value.trim(),
      screenshot: document.getElementById("pdcaShotInput").value.trim(),
      plan: document.getElementById("pdcaPlanInput").value.trim(),
      do: document.getElementById("pdcaDoInput").value.trim(),
      check: document.getElementById("pdcaCheckInput").value.trim(),
      act: document.getElementById("pdcaActInput").value.trim(),
      impact: document.getElementById("pdcaImpactInput").value.trim()
    };
    window.UXStore.saveData(d);
    window.UXUI.showToast("تم حفظ بيانات البحث وPersona وGoogle/Yahoo وPDCA ✅");
  });

  // ===================== BACKUP (EXPORT / IMPORT / RESET) =====================
  document.getElementById("exportJsonBtn")?.addEventListener("click", () => {
    window.UXStore.exportBackup();
    window.UXUI.showToast("تم تحميل نسخة احتياطية JSON");
  });

  document.getElementById("importJsonInput")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const txt = await file.text();
      window.UXStore.importBackup(txt);
      renderStats();
      renderArticlesList();
      renderTeamList();
      fillSettingsForm();
      fillProjectDataForm();
      window.UXUI.renderShell("admin");
      window.UXUI.showToast("تم استيراد النسخة الاحتياطية بنجاح ✅");
    } catch (err) {
      window.UXUI.showToast(err.message || "فشل استيراد الملف", "error");
    }
    e.target.value = "";
  });

  document.getElementById("resetAllBtn")?.addEventListener("click", async () => {
    const ok = await window.UXUI.confirmModal(
      "استعادة الإعدادات الافتراضية",
      "سيتم مسح تعديلاتك المحلية وإرجاع البيانات الافتراضية للمشروع العاشر. هل أنت متأكد؟"
    );
    if (!ok) return;
    window.UXStore.resetData();
    renderStats();
    renderArticlesList();
    renderTeamList();
    fillSettingsForm();
    fillProjectDataForm();
    window.UXUI.renderShell("admin");
    window.UXUI.showToast("تمت استعادة البيانات الافتراضية", "warning");
  });

  // Cloud sync status indicator
  const cloudBadge = document.getElementById("cloudSyncBadge");
  function updateSyncBadge(status) {
    if (!cloudBadge) return;
    if (status === "online") cloudBadge.textContent = "☁️ متزامن مع Supabase";
    else if (status === "saving") cloudBadge.textContent = "⏳ جاري الحفظ سحابيًا...";
    else if (status === "offline") cloudBadge.textContent = "💾 وضع محلي (أوفلاين)";
    else cloudBadge.textContent = "☁️ جاري الاتصال...";
  }
  document.addEventListener("uxlab:sync-status", (e) => updateSyncBadge(e.detail?.status));
  updateSyncBadge(window.UXStore.getSyncStatus ? window.UXStore.getSyncStatus() : "connecting");

  // Init
  renderStats();
  renderArticlesList();
  renderTeamList();
  fillSettingsForm();
  fillProjectDataForm();
});
