/* ==========================================================
   UX LAB — RESEARCH & INTERACTIVE TASKS (research.html)
   All 5 Sub-Questions + Student 1/2/4/5 Interactive Modules
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
  window.UXUI.renderShell("research");

  const data = window.UXStore.getData();
  const esc = window.UXUI.escapeHtml;
  document.title = `البحث التقني والمهام | ${data.settings.siteName}`;

  // Font Controls
  document.getElementById("resFontInc")?.addEventListener("click", () => {
    window.UXStore.setReaderFontSize(window.UXStore.getReaderFontSize() + 2);
  });
  document.getElementById("resFontDec")?.addEventListener("click", () => {
    window.UXStore.setReaderFontSize(window.UXStore.getReaderFontSize() - 2);
  });
  document.getElementById("resFontReset")?.addEventListener("click", () => {
    window.UXStore.setReaderFontSize(16);
  });

  // Student 1 Live Sandbox
  const preview = document.getElementById("s1Preview");
  const s1Text = document.getElementById("s1DynamicText");
  const s1ChangeBtn = document.getElementById("s1ChangeBtn");
  const s1ToggleCss = document.getElementById("s1ToggleCss");
  const messages = [
    "تم تغيير النص بنجاح باستخدام JavaScript ✨",
    "CSS تمنح الصفحة الألوان والخطوط والتنسيق الحديث 🎨",
    "HTML تبني الهيكل الأساسي للمحتوى والصور 🧱"
  ];
  let msgIndex = 0;

  s1ChangeBtn?.addEventListener("click", () => {
    if (!s1Text) return;
    s1Text.textContent = messages[msgIndex % messages.length];
    msgIndex++;
  });

  s1ToggleCss?.addEventListener("click", () => {
    if (!preview) return;
    const isOff = preview.classList.toggle("no-css");
    s1ToggleCss.textContent = isOff ? "تفعيل تنسيق CSS" : "معاينة بدون CSS";
  });

  // Student 2 Persona & Forms Link
  const p = data.persona;
  const personaBox = document.getElementById("personaDetails");
  if (personaBox) {
    personaBox.innerHTML = `
      <span class="badge">User Persona</span>
      <h3 style="margin:10px 0 8px;">${esc(p.name)}</h3>
      <p><strong>العمر:</strong> ${esc(p.age)}</p>
      <p><strong>الجهاز:</strong> ${esc(p.device)}</p>
      <p><strong>الهدف:</strong> ${esc(p.goal)}</p>
      <p><strong>المشكلة:</strong> ${esc(p.painPoint)}</p>
      <p style="margin-top:10px;padding-top:10px;border-top:1px solid var(--border-subtle);font-size:0.9rem;">
        <strong>نتيجة استبيان Forms (${Number(p.surveyCount || 0)} مشاركين):</strong> ${esc(p.surveySummary)}
      </p>
      <a href="${esc(data.settings.formsUrl || "https://forms.office.com/")}" target="_blank" rel="noopener noreferrer" class="btn btn-soft btn-sm" style="margin-top:12px;">
        فتح رابط استبيان Microsoft 365 Forms ↗
      </a>
    `;
  }

  // Student 4 Google vs Yahoo Interactive Chart
  const cmp = data.comparison;
  const chartBox = document.getElementById("comparisonChart");
  if (chartBox) {
    chartBox.innerHTML = cmp.metrics
      .map(
        (m) => `
          <div class="chart-row">
            <div class="chart-row__label">
              <span>${esc(m.label)}</span>
              <span style="color:var(--text-muted);font-size:0.82rem;">Google مقابل Yahoo</span>
            </div>
            <div class="chart-track">
              <div class="bar-wrap">
                <span>Google</span>
                <div class="bar-bg"><div class="bar-fill google" data-target="${Math.min(100, Math.max(0, Number(m.google) || 0))}" style="width:0%"></div></div>
                <span>${Number(m.google) || 0}%</span>
              </div>
              <div class="bar-wrap">
                <span>Yahoo</span>
                <div class="bar-bg"><div class="bar-fill yahoo" data-target="${Math.min(100, Math.max(0, Number(m.yahoo) || 0))}" style="width:0%"></div></div>
                <span>${Number(m.yahoo) || 0}%</span>
              </div>
            </div>
          </div>
        `
      )
      .join("");

    // Animate bars when visible
    const animateBars = () => {
      chartBox.querySelectorAll(".bar-fill").forEach((bar) => {
        bar.style.width = bar.dataset.target + "%";
      });
    };
    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            animateBars();
            obs.disconnect();
          }
        },
        { threshold: 0.2 }
      );
      obs.observe(chartBox);
    } else {
      animateBars();
    }
  }

  const cmpNotes = document.getElementById("comparisonNotes");
  if (cmpNotes) {
    cmpNotes.innerHTML = `
      <div class="layer-box">
        <h4>Google</h4>
        <p><strong>الإيجابيات:</strong> ${esc(cmp.googlePros)}</p>
        <p><strong>السلبيات:</strong> ${esc(cmp.googleCons)}</p>
      </div>
      <div class="layer-box">
        <h4>Yahoo</h4>
        <p><strong>الإيجابيات:</strong> ${esc(cmp.yahooPros)}</p>
        <p><strong>السلبيات:</strong> ${esc(cmp.yahooCons)}</p>
      </div>
      <div class="layer-box">
        <h4>الاقتراحات</h4>
        <p>${esc(cmp.suggestions)}</p>
      </div>
    `;
  }

  // Student 5 PDCA Stepper
  const pdca = data.pdca;
  const pdcaTitle = document.getElementById("pdcaSiteName");
  const pdcaShot = document.getElementById("pdcaShotImg");
  const pdcaImpact = document.getElementById("pdcaImpact");
  const pdcaPanel = document.getElementById("pdcaPanel");
  const pdcaTabs = document.querySelectorAll(".pdca-tab");

  const pdcaTexts = {
    plan: { title: "1. خطّط (Plan)", body: pdca.plan },
    do: { title: "2. نفّذ (Do)", body: pdca.do },
    check: { title: "3. تحقّق (Check)", body: pdca.check },
    act: { title: "4. طوّر (Act)", body: pdca.act }
  };

  if (pdcaTitle) pdcaTitle.textContent = `الموقع المختار: ${pdca.siteName}`;
  if (pdcaShot && pdca.screenshot) pdcaShot.src = pdca.screenshot;
  if (pdcaImpact) pdcaImpact.textContent = pdca.impact;

  function showPdcaStep(stepKey) {
    const info = pdcaTexts[stepKey] || pdcaTexts.plan;
    if (pdcaPanel) {
      pdcaPanel.innerHTML = `<h3 style="margin-bottom:8px;color:var(--brand-primary);">${esc(info.title)}</h3><p>${esc(info.body)}</p>`;
    }
    pdcaTabs.forEach((btn) => btn.classList.toggle("active", btn.dataset.step === stepKey));
  }

  pdcaTabs.forEach((btn) => {
    btn.addEventListener("click", () => showPdcaStep(btn.dataset.step));
  });
  showPdcaStep("plan");

  // Active TOC spy
  const tocLinks = document.querySelectorAll(".toc-list a");
  const sections = document.querySelectorAll(".research-card[id]");
  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            tocLinks.forEach((a) =>
              a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id)
            );
          }
        });
      },
      { rootMargin: "-25% 0px -60% 0px" }
    );
    sections.forEach((sec) => spy.observe(sec));
  }
});
