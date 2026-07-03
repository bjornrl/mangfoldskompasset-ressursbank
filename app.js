/* Ressursbanken — enkel presentasjon + filtrering.
   Data redigeres i data/ressurser.json. */

const FILTERS = [
  { key: "kategori", label: "Kategori", icon: "layers" },
  { key: "sektor", label: "Sektor", icon: "grid" },
  { key: "type", label: "Type produkt", icon: "type" },
  { key: "relevans", label: "Relevansvurdering", icon: "star" },
  { key: "lhbt", label: "LHBT+-spesifikk", icon: "heart" },
  { key: "utgiver", label: "Utgiver", icon: "building" },
];

const ICONS = {
  layers: '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path fill="currentColor" d="M9 1.5L1.5 5.25 9 9l7.5-3.75L9 1.5zm0 7.5L3.75 6.75 9 9.75l5.25-3-5.25 2.25zm0 3.75L3.75 10.5 9 13.5l5.25-3-5.25 2.25z"/></svg>',
  grid: '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path fill="currentColor" d="M2 2h5v5H2V2zm9 0h5v5h-5V2zM2 11h5v5H2v-5zm9 0h5v5h-5v-5z"/></svg>',
  type: '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><rect x="2" y="3" width="10" height="12" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="6" y="5" width="10" height="12" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
  star: '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path fill="currentColor" d="M9 1.5l2.1 4.3 4.7.7-3.4 3.3.8 4.7L9 12.3l-4.2 2.2.8-4.7-3.4-3.3 4.7-.7L9 1.5z"/></svg>',
  heart: '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path fill="currentColor" d="M9 15.5S2 10.5 2 6.25C2 4.18 3.68 2.5 5.75 2.5c1.24 0 2.42.57 3.25 1.5.83-.93 2.01-1.5 3.25-1.5C14.32 2.5 16 4.18 16 6.25 16 10.5 9 15.5 9 15.5z"/></svg>',
  building: '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path fill="currentColor" d="M3 16V4.5h5V3h7v13H3zm2-2h2v-2H5v2zm0-3h2V9H5v2zm0-3h2V6H5v2zm3 6h2v-2H8v2zm0-3h2V9H8v2zm0-3h2V6H8v2zm3 6h3v-2h-3v2zm0-3h3V9h-3v2zm0-3h3V6h-3v2z"/></svg>',
};

let DATA = [];
const active = {};
const pending = {};
let query = "";

const $ = (sel) => document.querySelector(sel);

fetch("data/ressurser.json")
  .then((r) => r.json())
  .then((data) => {
    DATA = data;
    FILTERS.forEach(({ key }) => {
      active[key] = new Set();
      pending[key] = new Set();
    });
    buildFilterModal();
    render();
  })
  .catch(() => {
    $("#cards").innerHTML =
      "<p>Kunne ikke laste data/ressurser.json. Hvis du åpner filen lokalt, kjør en enkel server, f.eks. <code>python3 -m http.server</code>.</p>";
  });

function getFilterValues(key) {
  return [...new Set(DATA.map((d) => d[key] || "ukjent"))].sort((a, b) =>
    a.localeCompare(b, "nb")
  );
}

function visibleFilters() {
  return FILTERS.filter(({ key }) => getFilterValues(key).length >= 2);
}

function buildFilterModal() {
  const nav = $("#filter-nav");
  const content = $("#filter-content");
  nav.innerHTML = "";
  content.innerHTML = "";

  visibleFilters().forEach(({ key, label, icon }, i) => {
    const values = getFilterValues(key);
    const sectionId = `filter-section-${key}`;

    const navBtn = document.createElement("button");
    navBtn.type = "button";
    navBtn.className = "filter-nav-item" + (i === 0 ? " active" : "");
    navBtn.dataset.target = sectionId;
    navBtn.innerHTML = `${ICONS[icon] || ""}<span>${esc(label)}</span>`;
    navBtn.addEventListener("click", () => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
      nav.querySelectorAll(".filter-nav-item").forEach((el) => el.classList.remove("active"));
      navBtn.classList.add("active");
    });
    nav.appendChild(navBtn);

    const section = document.createElement("section");
    section.className = "filter-section";
    section.id = sectionId;
    section.innerHTML = `<h3 class="filter-section-title">${esc(label)}</h3>`;

    const chips = document.createElement("div");
    chips.className = "filter-chips";
    chips.dataset.key = key;

    values.forEach((v) => {
      const n = DATA.filter((d) => (d[key] || "ukjent") === v).length;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-chip";
      btn.dataset.key = key;
      btn.dataset.value = v;
      btn.setAttribute("aria-pressed", "false");
      btn.innerHTML = `${esc(v)} <span class="filter-chip-count">${n}</span>`;
      btn.addEventListener("click", () => togglePending(key, v, btn));
      chips.appendChild(btn);
    });

    section.appendChild(chips);
    content.appendChild(section);
  });

  setupModalScrollSpy();
}

function setupModalScrollSpy() {
  const content = $("#filter-content");
  const navItems = () => [...$("#filter-nav").querySelectorAll(".filter-nav-item")];

  content.addEventListener("scroll", () => {
    const sections = [...content.querySelectorAll(".filter-section")];
    const contentTop = content.getBoundingClientRect().top;
    let current = sections[0]?.id;

    sections.forEach((section) => {
      if (section.getBoundingClientRect().top - contentTop <= 48) {
        current = section.id;
      }
    });

    navItems().forEach((item) => {
      item.classList.toggle("active", item.dataset.target === current);
    });
  });
}

function togglePending(key, value, btn) {
  pending[key].has(value) ? pending[key].delete(value) : pending[key].add(value);
  btn.classList.toggle("active");
  btn.setAttribute("aria-pressed", btn.classList.contains("active"));
  updateApplyButton();
}

function syncModalChips() {
  document.querySelectorAll(".filter-chip").forEach((btn) => {
    const isActive = pending[btn.dataset.key]?.has(btn.dataset.value);
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });
  updateApplyButton();
}

function applyPendingTo(source, target) {
  FILTERS.forEach(({ key }) => {
    target[key] = new Set(source[key] || []);
  });
}

function openFilterModal() {
  applyPendingTo(active, pending);
  syncModalChips();
  $("#filter-modal").showModal();
  $("#filter-content").scrollTop = 0;
}

function closeFilterModal() {
  $("#filter-modal").close();
}

function applyFilters() {
  applyPendingTo(pending, active);
  closeFilterModal();
  render();
}

function clearPendingFilters() {
  FILTERS.forEach(({ key }) => pending[key].clear());
  syncModalChips();
}

function countActiveSelections(state = active) {
  return FILTERS.reduce((sum, { key }) => sum + (state[key]?.size || 0), 0);
}

function updateApplyButton() {
  const n = countHits(pending);
  $("#filter-apply").textContent = `Bruk (${n}) resultater`;
}

function updateFilterBadge() {
  const n = countActiveSelections();
  const badge = $("#filter-badge");
  if (n > 0) {
    badge.textContent = n;
    badge.hidden = false;
    badge.setAttribute("aria-hidden", "false");
  } else {
    badge.hidden = true;
    badge.setAttribute("aria-hidden", "true");
  }
}

$("#filter-open").addEventListener("click", openFilterModal);
$("#filter-close").addEventListener("click", closeFilterModal);
$("#filter-cancel").addEventListener("click", closeFilterModal);
$("#filter-apply").addEventListener("click", applyFilters);
$("#filter-clear").addEventListener("click", clearPendingFilters);

$("#filter-modal").addEventListener("click", (e) => {
  if (e.target === $("#filter-modal")) closeFilterModal();
});

$("#search").addEventListener("input", (e) => {
  query = e.target.value.trim().toLowerCase();
  render();
});

$("#reset").addEventListener("click", () => {
  FILTERS.forEach(({ key }) => active[key].clear());
  query = "";
  $("#search").value = "";
  render();
});

function matches(d, state = active) {
  for (const { key } of FILTERS) {
    const sel = state[key];
    if (sel && sel.size && !sel.has(d[key] || "ukjent")) return false;
  }
  if (query) {
    const hay = [d.tittel, d.utgiver, d.kommentar, d.type, d.sektor, d.format]
      .join(" ")
      .toLowerCase();
    if (!hay.includes(query)) return false;
  }
  return true;
}

function countHits(state = active) {
  return DATA.filter((d) => matches(d, state)).length;
}

function kritDot(status) {
  if (status === "oppfylt") return "ok";
  if (status === "ikke oppfylt") return "nei";
  return "tja";
}

function render() {
  const hits = DATA.filter((d) => matches(d));
  $("#count").textContent = `Viser ${hits.length} av ${DATA.length} ressurser`;
  $("#empty").hidden = hits.length > 0;
  updateFilterBadge();

  $("#cards").innerHTML = hits
    .map((d) => {
      const relClass = "relevans-" + (d.relevans || "ukjent").split(" ")[0].toLowerCase();
      const tittel = d.lenke
        ? `<a href="${esc(d.lenke)}" target="_blank" rel="noopener">${esc(d.tittel)}</a>`
        : esc(d.tittel);
      return `
      <article class="card">
        <div class="top">
          <span class="utgiver">${esc(d.utgiver)}</span>
          <span class="aar">${esc(d.aar)}</span>
        </div>
        <h2>${tittel}</h2>
        <div class="meta">
          <span class="badge kategori">${esc(d.kategori)}</span>
          <span class="badge">${esc(d.type)}</span>
          <span class="badge">${esc(d.sektor)}</span>
          ${d.relevans ? `<span class="badge ${relClass}">Relevans: ${esc(d.relevans)}</span>` : ""}
          ${d.lhbt !== "ukjent" ? `<span class="badge">lhbt+: ${esc(d.lhbt)}</span>` : ""}
        </div>
        ${d.kommentar ? `<p class="kommentar">${esc(d.kommentar)}</p>` : ""}
        ${!d.lenke ? `<p class="ingen-lenke">Lenke mangler</p>` : ""}
        <div class="krit-row">
          <span class="krit"><span class="dot ${kritDot(d.krit_statlig)}"></span>Statlig aktør: ${esc(d.krit_statlig)}</span>
          <span class="krit"><span class="dot ${kritDot(d.krit_aktualitet)}"></span>Siste 10 år: ${esc(d.krit_aktualitet)}</span>
        </div>
      </article>`;
    })
    .join("");
}

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}
