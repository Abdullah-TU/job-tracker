let lang = getLang();

function applyText() {
  const t = STRINGS[lang];
  document.getElementById("brandLabel").textContent = t.brand;
  document.getElementById("eyebrow").textContent = lang === "fi" ? "Seuranta" : "Tracking";
  document.getElementById("heroTitle").textContent = t.heroTitleCustomer;
  document.getElementById("heroSub").textContent = t.heroSubCustomer;
  document.getElementById("codeInput").placeholder = t.trackingCodePlaceholder;
  document.getElementById("trackBtn").textContent = t.track;
  document.getElementById("dataNotice").textContent = t.dataNotice;
  document.title = t.brand;
  renderLangToggle(document.getElementById("langToggle"), (l) => {
    lang = l;
    applyText();
  });
}
applyText();
document.getElementById("footYear").textContent = new Date().getFullYear();

async function doTrack() {
  const t = STRINGS[lang];
  const code = document.getElementById("codeInput").value.trim().toUpperCase();
  const resultArea = document.getElementById("resultArea");
  if (!code) return;
  resultArea.innerHTML = `<p class="hint-text">${t.loading}</p>`;
  try {
    const doc = await db.collection("jobs").doc(code).get();
    if (!doc.exists) {
      resultArea.innerHTML = `<p class="error-text">${t.notFound}</p>`;
      return;
    }
    const job = doc.data();
    resultArea.innerHTML = `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:1.2rem;">
          <div>
            <div class="field-label">${t.customer}</div>
            <div style="font-size:1.1rem; font-weight:600; color:var(--white);">${escapeHtml(job.customerName || "")}</div>
            ${job.device ? `<div style="font-size:0.85rem; color:var(--text2); margin-top:0.2rem;">${escapeHtml(job.device)}</div>` : ""}
          </div>
          <div style="font-family:'DM Mono',monospace; font-size:0.7rem; color:var(--teal);">${code}</div>
        </div>
        ${renderProgressBar(job.percent || 0, t)}
        ${renderTimeline(job.timeline, lang, t)}
      </div>`;
  } catch (err) {
    resultArea.innerHTML = `<p class="error-text">${t.notFound}</p>`;
    console.error(err);
  }
}

document.getElementById("trackBtn").addEventListener("click", doTrack);
document.getElementById("codeInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") doTrack();
});
