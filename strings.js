const STRINGS = {
  en: {
    brand: "Job tracker",
    heroTitleCustomer: "Track your repair",
    heroSubCustomer: "Enter the tracking code you received to see live progress on your device.",
    trackingCodePlaceholder: "e.g. SLO-1023",
    track: "Track",
    notFound: "No job found with that code. Check it and try again.",
    complete: "complete",
    customer: "Customer",
    device: "Device / issue",
    dataNotice: "Anyone with this job code can view this page — it isn't a private account login.",
    heroTitleAdmin: "Admin panel",
    heroSubAdmin: "Sign in to update job progress.",
    email: "Email",
    password: "Password",
    signIn: "Sign in",
    signOut: "Sign out",
    wrongLogin: "Couldn't sign in — check your email and password.",
    jobs: "Jobs",
    newJob: "New job",
    jobCode: "Job code",
    jobCodePlaceholder: "e.g. SLO-1024",
    customerName: "Customer name",
    deviceDesc: "Device / issue",
    createJob: "Create job",
    codeTaken: "That job code already exists.",
    fillRequired: "Job code and customer name are required.",
    selectJobHint: "Select a job on the left, or create a new one.",
    setProgress: "Set progress",
    percent: "Percent",
    time: "Update time",
    useCurrentTime: "Now",
    setCustomTime: "Custom",
    statusTitleEn: "Status — English",
    statusTitleFi: "Status — Finnish",
    commentEn: "Comment — English (optional)",
    commentFi: "Comment — Finnish (optional)",
    addUpdate: "Add update",
    updateAdded: "Update added.",
    statusRequired: "Enter a status in both languages before adding an update.",
    timeline: "Timeline",
    noUpdatesYet: "No updates yet.",
    delete: "Delete job",
    confirmDelete: "Delete this job and its whole history? This can't be undone.",
    loading: "Loading…",
    back: "Back",
    lastUpdated: "Last updated",
  },
  fi: {
    brand: "Työseuranta",
    heroTitleCustomer: "Seuraa huoltoasi",
    heroSubCustomer: "Anna saamasi seurantakoodi nähdäksesi laitteesi edistymisen reaaliajassa.",
    trackingCodePlaceholder: "esim. SLO-1023",
    track: "Hae",
    notFound: "Koodilla ei löytynyt työtä. Tarkista koodi ja yritä uudelleen.",
    complete: "valmis",
    customer: "Asiakas",
    device: "Laite / vika",
    dataNotice: "Kuka tahansa työkoodin tietävä voi nähdä tämän sivun — se ei ole yksityinen tili.",
    heroTitleAdmin: "Ylläpito",
    heroSubAdmin: "Kirjaudu sisään päivittääksesi työn edistymistä.",
    email: "Sähköposti",
    password: "Salasana",
    signIn: "Kirjaudu",
    signOut: "Kirjaudu ulos",
    wrongLogin: "Kirjautuminen epäonnistui — tarkista sähköposti ja salasana.",
    jobs: "Työt",
    newJob: "Uusi työ",
    jobCode: "Työkoodi",
    jobCodePlaceholder: "esim. SLO-1024",
    customerName: "Asiakkaan nimi",
    deviceDesc: "Laite / vika",
    createJob: "Luo työ",
    codeTaken: "Työkoodi on jo käytössä.",
    fillRequired: "Työkoodi ja asiakkaan nimi vaaditaan.",
    selectJobHint: "Valitse työ vasemmalta tai luo uusi.",
    setProgress: "Aseta edistyminen",
    percent: "Prosentti",
    time: "Päivityksen aika",
    useCurrentTime: "Nyt",
    setCustomTime: "Oma aika",
    statusTitleEn: "Tila — englanti",
    statusTitleFi: "Tila — suomi",
    commentEn: "Kommentti — englanti (valinnainen)",
    commentFi: "Kommentti — suomi (valinnainen)",
    addUpdate: "Lisää päivitys",
    updateAdded: "Päivitys lisätty.",
    statusRequired: "Kirjoita tila molemmilla kielillä ennen päivityksen lisäämistä.",
    timeline: "Aikajana",
    noUpdatesYet: "Ei päivityksiä vielä.",
    delete: "Poista työ",
    confirmDelete: "Poistetaanko tämä työ ja koko historia? Tätä ei voi perua.",
    loading: "Ladataan…",
    back: "Takaisin",
    lastUpdated: "Viimeksi päivitetty",
  },
};

function getLang() {
  return localStorage.getItem("tracker_lang") || "fi";
}
function setLang(lang) {
  localStorage.setItem("tracker_lang", lang);
}
function tier(pct) {
  if (pct >= 75) return { fill: "var(--green)" };
  if (pct >= 50) return { fill: "var(--yellow)" };
  if (pct >= 25) return { fill: "var(--orange)" };
  return { fill: "var(--red)" };
}
function fmtDateTime(iso, lang) {
  try {
    const d = new Date(iso);
    return d.toLocaleString(lang === "fi" ? "fi-FI" : "en-GB", {
      year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
    });
  } catch { return iso; }
}
function nowLocalInputValue() {
  const d = new Date();
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
}
function renderLangToggle(container, onChange) {
  const lang = getLang();
  container.innerHTML = `
    <div class="pill-toggle">
      <button data-l="fi" class="${lang === "fi" ? "active" : ""}">FI</button>
      <button data-l="en" class="${lang === "en" ? "active" : ""}">EN</button>
    </div>`;
  container.querySelectorAll("button").forEach((b) => {
    b.addEventListener("click", () => {
      setLang(b.dataset.l);
      onChange(b.dataset.l);
    });
  });
}
function renderProgressBar(pct, t) {
  const c = tier(pct);
  return `
    <div class="pct-row">
      <span class="pct-num" style="color:${c.fill}">${pct}%</span>
      <span class="pct-label">${t.complete}</span>
    </div>
    <div class="bar-track">
      <div class="bar-zones">
        <span style="background:var(--red)"></span>
        <span style="background:var(--orange)"></span>
        <span style="background:var(--yellow)"></span>
        <span style="background:var(--green)"></span>
      </div>
      <div class="bar-fill" style="width:${pct}%; background:${c.fill}"></div>
    </div>`;
}
function renderTimeline(entries, lang, t) {
  if (!entries || entries.length === 0) {
    return `<p class="hint-text" style="margin-top:1rem;">${t.noUpdatesYet}</p>`;
  }
  const sorted = [...entries].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  const items = sorted
    .map((e, i) => {
      const title = lang === "fi" ? e.titleFi : e.titleEn;
      const comment = lang === "fi" ? e.commentFi : e.commentEn;
      return `
      <div class="tl-item ${i === 0 ? "latest" : ""}">
        <div class="tl-dot"></div>
        <div class="tl-time">${fmtDateTime(e.timestamp, lang)}</div>
        <div class="tl-title">${escapeHtml(title || "")}</div>
        ${comment ? `<div class="tl-comment">${escapeHtml(comment)}</div>` : ""}
      </div>`;
    })
    .join("");
  return `
    <div class="timeline">
      <div class="timeline-label">${t.timeline}</div>
      <div class="timeline-list">${items}</div>
    </div>`;
}
function escapeHtml(str) {
  const d = document.createElement("div");
  d.innerText = str;
  return d.innerHTML;
}
