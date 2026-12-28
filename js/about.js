/* ==========================================================
   UX LAB — ABOUT & TEAM PAGE (about.html)
   Dynamically renders team members in the EXACT admin order
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
  window.UXUI.renderShell("about");
  const data = window.UXStore.getData();
  const esc = window.UXUI.escapeHtml;
  document.title = `فريق العمل ومن نحن | ${data.settings.siteName}`;

  const teamGrid = document.getElementById("teamGrid");
  if (teamGrid) {
    teamGrid.innerHTML = data.team.length
      ? data.team
          .map((member, idx) => {
            const initial = (member.name || "ط").trim().charAt(0).toUpperCase();
            return `
              <article class="surface-card interactive team-card reveal reveal-delay-${(idx % 3) + 1}" style="position:relative;">
                <span class="team-order-badge" title="الترتيب">${idx + 1}</span>
                <div class="team-avatar">
                  ${
                    member.avatar
                      ? `<img src="${esc(member.avatar)}" alt="${esc(member.name)}">`
                      : `<span>${esc(initial)}</span>`
                  }
                </div>
                <h3>${esc(member.name)}</h3>
                <span class="badge">${esc(member.role)}</span>
                <p style="font-size:0.9rem;margin-top:4px;">${esc(member.task)}</p>
              </article>
            `;
          })
          .join("")
      : `<div class="empty-state" style="grid-column:1/-1;">لم تتم إضافة أعضاء بعد. يمكنك إضافتهم من صفحة الإعدادات.</div>`;

    window.UXUI.initRevealObserver();
  }
});
