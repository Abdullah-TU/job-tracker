let lang = getLang();
let jobsCache = {};
let selectedCode = null;

function applyStaticText() {
  const t = STRINGS[lang];
  document.getElementById("brandLabel").textContent = t.brand;
  document.getElementById("backLink").textContent = t.heroTitleCustomer;
  document.getElementById("eyebrow").textContent = t.heroTitleAdmin;
  document.getElementById("heroTitle").textContent = t.heroTitleAdmin;
  document.getElementById("heroSub").textContent = t.heroSubAdmin;
  document.getElementById("emailLabel").textContent = t.email;
  document.getElementById("passLabel").textContent = t.password;
  document.getElementById("loginBtn").textContent = t.signIn;
  document.getElementById("eyebrow2").textContent = t.heroTitleAdmin;
  document.getElementById("heroTitle2").textContent = t.jobs;
  document.getElementById("logoutBtn").textContent = t.signOut;
  document.getElementById("selectHint").textContent = t.selectJobHint;
  document.getElementById("newCode").placeholder = t.jobCodePlaceholder;
  document.getElementById("newName").placeholder = t.customerName;
  document.getElementById("newDevice").placeholder = t.deviceDesc;
  document.getElementById("createJobBtn").textContent = t.createJob;
  document.getElementById("cancelNewJobBtn").textContent = t.back;
  document.getElementById("showNewJobBtn").textContent = "+ " + t.newJob;
  document.title = t.heroTitleAdmin + " — " + t.brand;
  renderLangToggle(document.getElementById("langToggle"), (l) => {
    lang = l;
    applyStaticText();
    renderJobList();
    if (selectedCode) renderJobDetail(selectedCode);
  });
}
applyStaticText();
document.getElementById("footYear").textContent = new Date().getFullYear();

// ---------- Auth ----------
document.getElementById("loginBtn").addEventListener("click", async () => {
  const t = STRINGS[lang];
  const email = document.getElementById("emailInput").value.trim();
  const pass = document.getElementById("passInput").value;
  const errEl = document.getElementById("loginError");
  errEl.style.display = "none";
  try {
    await firebase.auth().signInWithEmailAndPassword(email, pass);
  } catch (err) {
    errEl.textContent = t.wrongLogin;
    errEl.style.display = "block";
  }
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  firebase.auth().signOut();
});

firebase.auth().onAuthStateChanged((user) => {
  if (user) {
    document.getElementById("loginView").style.display = "none";
    document.getElementById("adminView").style.display = "block";
    loadJobs();
  } else {
    document.getElementById("loginView").style.display = "block";
    document.getElementById("adminView").style.display = "none";
  }
});

// ---------- Jobs list ----------
async function loadJobs() {
  const snap = await db.collection("jobs").get();
  jobsCache = {};
  snap.forEach((doc) => (jobsCache[doc.id] = doc.data()));
  renderJobList();
}

function renderJobList() {
  const el = document.getElementById("jobList");
  const codes = Object.keys(jobsCache).sort();
  el.innerHTML = codes
    .map(
      (c) => `
    <button data-code="${c}" class="${c === selectedCode ? "active" : ""}">
      <span class="code">${c}</span>
      <span class="meta">${escapeHtml(jobsCache[c].customerName || "")} · ${jobsCache[c].percent || 0}%</span>
    </button>`
    )
    .join("");
  el.querySelectorAll("button").forEach((b) => {
    b.addEventListener("click", () => {
      selectedCode = b.dataset.code;
      renderJobList();
      renderJobDetail(selectedCode);
    });
  });
}

// ---------- New job form ----------
document.getElementById("showNewJobBtn").addEventListener("click", () => {
  document.getElementById("newJobForm").style.display = "block";
  document.getElementById("showNewJobBtn").style.display = "none";
});
document.getElementById("cancelNewJobBtn").addEventListener("click", () => {
  document.getElementById("newJobForm").style.display = "none";
  document.getElementById("showNewJobBtn").style.display = "block";
});
document.getElementById("createJobBtn").addEventListener("click", async () => {
  const t = STRINGS[lang];
  const code = document.getElementById("newCode").value.trim().toUpperCase();
  const name = document.getElementById("newName").value.trim();
  const device = document.getElementById("newDevice").value.trim();
  const errEl = document.getElementById("newJobError");
  errEl.style.display = "none";
  if (!code || !name) {
    errEl.textContent = t.fillRequired;
    errEl.style.display = "block";
    return;
  }
  const existing = await db.collection("jobs").doc(code).get();
  if (existing.exists) {
    errEl.textContent = t.codeTaken;
    errEl.style.display = "block";
    return;
  }
  const data = {
    customerName: name,
    device: device,
    percent: 0,
    updatedAt: new Date().toISOString(),
    timeline: [],
  };
  await db.collection("jobs").doc(code).set(data);
  jobsCache[code] = data;
  document.getElementById("newCode").value = "";
  document.getElementById("newName").value = "";
  document.getElementById("newDevice").value = "";
  document.getElementById("newJobForm").style.display = "none";
  document.getElementById("showNewJobBtn").style.display = "block";
  selectedCode = code;
  renderJobList();
  renderJobDetail(code);
});

// ---------- Job detail / editor ----------
function renderJobDetail(code) {
  const t = STRINGS[lang];
  const job = jobsCache[code];
  const el = document.getElementById("jobDetail");
  const pct = job.percent || 0;
  el.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:1rem;">
      <div>
        <div style="font-family:'DM Mono',monospace; font-size:0.7rem; color:var(--teal);">${code}</div>
        <div style="font-size:1.15rem; font-weight:600; color:var(--white);">${escapeHtml(job.customerName || "")}</div>
        ${job.device ? `<div style="font-size:0.85rem; color:var(--text2);">${escapeHtml(job.device)}</div>` : ""}
      </div>
      <button class="btn danger" id="deleteJobBtn" style="font-size:0.72rem; padding:0.5rem 0.9rem;">${t.delete}</button>
    </div>

    <div class="card" style="margin-bottom:1.2rem;">
      ${renderProgressBar(pct, t)}
    </div>

    <div class="card">
      <div class="timeline-label">${t.setProgress}</div>
      <div class="field-row" style="display:flex; align-items:center; gap:0.8rem;">
        <input type="range" id="pctSlider" min="0" max="100" step="5" value="${pct}" style="flex:1;">
        <input type="number" id="pctNumber" min="0" max="100" step="5" value="${pct}" style="width:70px;">
        <span style="color:var(--muted); font-size:0.85rem;">%</span>
      </div>

      <div class="field-row">
        <label class="field-label">${t.time}</label>
        <div class="time-toggle">
          <button class="chip active" id="chipNow">${t.useCurrentTime}</button>
          <button class="chip" id="chipCustom">${t.setCustomTime}</button>
          <input type="datetime-local" id="customTime" style="display:none; width:auto; flex:1;" value="${nowLocalInputValue()}">
        </div>
      </div>

      <div class="two-col">
        <div class="field-row">
          <label class="field-label">${t.statusTitleEn}</label>
          <input type="text" id="titleEn">
        </div>
        <div class="field-row">
          <label class="field-label">${t.statusTitleFi}</label>
          <input type="text" id="titleFi">
        </div>
        <div class="field-row">
          <label class="field-label">${t.commentEn}</label>
          <input type="text" id="commentEn">
        </div>
        <div class="field-row">
          <label class="field-label">${t.commentFi}</label>
          <input type="text" id="commentFi">
        </div>
      </div>

      <p id="formMsg" style="display:none; margin-bottom:0.8rem;"></p>
      <button class="btn" id="addUpdateBtn">${t.addUpdate}</button>
    </div>

    ${renderTimeline(job.timeline, lang, t)}
  `;

  const slider = document.getElementById("pctSlider");
  const number = document.getElementById("pctNumber");
  slider.addEventListener("input", () => (number.value = slider.value));
  number.addEventListener("input", () => {
    let v = Math.max(0, Math.min(100, Number(number.value) || 0));
    number.value = v;
    slider.value = v;
  });

  let useNow = true;
  const chipNow = document.getElementById("chipNow");
  const chipCustom = document.getElementById("chipCustom");
  const customTime = document.getElementById("customTime");
  chipNow.addEventListener("click", () => {
    useNow = true;
    chipNow.classList.add("active");
    chipCustom.classList.remove("active");
    customTime.style.display = "none";
  });
  chipCustom.addEventListener("click", () => {
    useNow = false;
    chipCustom.classList.add("active");
    chipNow.classList.remove("active");
    customTime.style.display = "block";
  });

  document.getElementById("deleteJobBtn").addEventListener("click", async () => {
    if (!confirm(t.confirmDelete)) return;
    await db.collection("jobs").doc(code).delete();
    delete jobsCache[code];
    selectedCode = null;
    renderJobList();
    document.getElementById("jobDetail").innerHTML = `<p class="hint-text">${t.selectJobHint}</p>`;
  });

  document.getElementById("addUpdateBtn").addEventListener("click", async () => {
    const titleEn = document.getElementById("titleEn").value.trim();
    const titleFi = document.getElementById("titleFi").value.trim();
    const commentEn = document.getElementById("commentEn").value.trim();
    const commentFi = document.getElementById("commentFi").value.trim();
    const msgEl = document.getElementById("formMsg");
    if (!titleEn || !titleFi) {
      msgEl.textContent = t.statusRequired;
      msgEl.className = "error-text";
      msgEl.style.display = "block";
      return;
    }
    const timestamp = useNow ? new Date().toISOString() : new Date(customTime.value).toISOString();
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp, titleEn, titleFi, commentEn, commentFi,
    };
    const newPct = Number(number.value);
    const nextTimeline = [...(job.timeline || []), entry];
    await db.collection("jobs").doc(code).update({
      percent: newPct,
      updatedAt: timestamp,
      timeline: nextTimeline,
    });
    jobsCache[code] = { ...job, percent: newPct, updatedAt: timestamp, timeline: nextTimeline };
    renderJobList();
    renderJobDetail(code);
    setTimeout(() => {
      const m = document.getElementById("formMsg");
      if (m) { m.textContent = t.updateAdded; m.className = "success-text"; m.style.display = "block"; }
    }, 0);
  });
}
