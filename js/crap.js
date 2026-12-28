/* ==========================================================
   UX LAB — INTERACTIVE CRAP PRINCIPLES (crap.html — Student 3)
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
  window.UXUI.renderShell("crap");
  const data = window.UXStore.getData();
  document.title = `مبادئ CRAP التفاعلية | ${data.settings.siteName}`;

  const stage = document.getElementById("crapStage");
  const statusText = document.getElementById("crapStatus");
  const buttons = document.querySelectorAll(".crap-toggle[data-rule]");
  const allOnBtn = document.getElementById("crapAllOn");
  const allOffBtn = document.getElementById("crapAllOff");

  const activeRules = new Set(["contrast", "repetition", "alignment", "proximity"]);

  function syncStage() {
    if (!stage) return;
    ["contrast", "repetition", "alignment", "proximity"].forEach((rule) => {
      stage.classList.toggle("has-" + rule, activeRules.has(rule));
    });
    buttons.forEach((btn) => {
      btn.classList.toggle("active", activeRules.has(btn.dataset.rule));
    });
    if (statusText) {
      statusText.textContent =
        activeRules.size === 4
          ? "ممتاز! جميع مبادئ CRAP الأربعة مفعّلة — لاحظ وضوح وراحة الواجهة."
          : activeRules.size === 0
            ? "تم تعطيل جميع المبادئ — لاحظ الفوضى وصعوبة قراءة الواجهة."
            : `تم تفعيل ${activeRules.size} من 4 مبادئ — جرّب تفعيل الباقي للمقارنة.`;
    }
  }

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const rule = btn.dataset.rule;
      if (activeRules.has(rule)) activeRules.delete(rule);
      else activeRules.add(rule);
      syncStage();
    });
  });

  allOnBtn?.addEventListener("click", () => {
    ["contrast", "repetition", "alignment", "proximity"].forEach((r) => activeRules.add(r));
    syncStage();
  });

  allOffBtn?.addEventListener("click", () => {
    activeRules.clear();
    syncStage();
  });

  syncStage();
});
