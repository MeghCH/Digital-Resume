// Icon white and dark mode
(function () {
  const root = document.documentElement;
  const sun = document.getElementById("Sun");
  const moon = document.getElementById("Moon");

  try {
    const saved = localStorage.getItem("theme");
    if (saved === "dark" || saved === "light")
      root.setAttribute("data-theme", saved);
  } catch {}

  function syncIcons() {
    const isDark = root.getAttribute("data-theme") === "dark";
    if (sun && moon) {
      sun.hidden = !isDark;
      moon.hidden = isDark;
    }
  }
  syncIcons();

  window.toggleDarkMode = function toggleDarkMode() {
    const current = root.getAttribute("data-theme") || "light";
    const next = current === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch {}
    syncIcons();
  };
})();

// Requete fetch JSON avec gestion d'erreurs
async function fetchJSON(url, options) {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
  const ct = res.headers.get("content-type") || "";
  if (!ct.includes("application/json")) {
    const body = await res.text();
    throw new Error(`Expected JSON, got ${ct}. Body: ${body.slice(0, 120)}`);
  }
  return res.json();
}
function el(id) {
  return document.getElementById(id);
}
function setText(id, value) {
  const n = el(id);
  if (n) n.textContent = value ?? "—";
}
function setImg(id, src) {
  const n = el(id);
  if (!n) return;
  if (src) {
    n.src = src;
    n.style.display = "block";
  } else {
    n.removeAttribute("src");
    n.style.display = "none";
  }
}

function renderProfile(owner) {
  const fullname =
    `${owner.firstname ?? ""} ${owner.lastname ?? ""}`.trim() || "—";
  setText("profile_name", fullname);
  setText("profile_email", owner.email || "—");
  setText("profile_phone", owner.phone || "—");
  setImg("profile_picture", owner.picture || "");

  document.title = `CV — ${fullname}`;
}

function renderExperiences(experiences) {
  const wrap = el("experiences_list");
  if (!wrap) return;
  wrap.innerHTML = "";
  if (!experiences || experiences.length === 0) {
    wrap.innerHTML = `<div class="card opacity-70">Aucune expérience pour le moment.</div>`;
    return;
  }
  for (const x of experiences) {
    const div = document.createElement("article");
    div.className = "card";
    div.innerHTML = `
      <p class="font-bold">${escapeHTML(x.name || "—")}</p>
      <p class="opacity-70">${escapeHTML(x.startdate || "—")} — ${escapeHTML(
      x.enddate || "Présent"
    )}</p>
      ${
        x.description
          ? `<p class="mt-1 whitespace-pre-line">${escapeHTML(
              x.description
            )}</p>`
          : ""
      }
    `;
    wrap.appendChild(div);
  }
}

function renderEducations(educations) {
  const wrap = el("educations_list");
  if (!wrap) return;
  wrap.innerHTML = "";
  if (!educations || educations.length === 0) {
    wrap.innerHTML = `<div class="card opacity-70">Aucune formation pour le moment.</div>`;
    return;
  }
  for (const ed of educations) {
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `
      <p class="font-bold">${escapeHTML(ed.name || "—")}</p>
      <p class="opacity-70">${escapeHTML(ed.startdate || "—")} — ${escapeHTML(
      ed.enddate || "—"
    )}</p>
      ${
        ed.description
          ? `<p class="mt-1 whitespace-pre-line">${escapeHTML(
              ed.description
            )}</p>`
          : ""
      }
    `;
    wrap.appendChild(div);
  }
}

function renderSkills(skills) {
  const wrap = el("skills_list");
  if (!wrap) return;
  wrap.innerHTML = "";
  if (!skills || skills.length === 0) {
    wrap.innerHTML = `<div class="card opacity-70">Aucune compétence pour le moment.</div>`;
    return;
  }
  for (const s of skills) {
    const div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `
      <p class="font-bold">${escapeHTML(s.name || "—")}</p>
      <p class="opacity-70">${escapeHTML(s.level || "")}</p>
    `;
    wrap.appendChild(div);
  }
}

function escapeHTML(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// Button chevron display and hide
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-collapse]");
  if (!btn) return;

  const selector = btn.getAttribute("data-collapse");
  const target = document.querySelector(selector);
  if (!target) return;

  const expanded = btn.getAttribute("aria-expanded") === "true";
  btn.setAttribute("aria-expanded", String(!expanded));
  target.classList.toggle("hidden", expanded);

  const icon = btn.querySelector("svg.chevron-down");
  if (icon) {
    icon.style.transform = expanded ? "rotate(0deg)" : "rotate(180deg)";
  }
});

async function loadResume(userId = 1) {
  try {
    const data = await fetchJSON(
      `/php/read.php?user_id=${encodeURIComponent(userId)}`
    );
    renderProfile(data.owner || {});
    renderExperiences(data.experiences || []);
    renderEducations(data.educations || []);
    renderSkills(data.skills || []);
  } catch (err) {
    console.error("loadResume()", err);
    const p = document.createElement("p");
    p.className = "card bg-red-50 text-red-700";
    p.textContent = "Erreur de chargement des données.";
    document.body.prepend(p);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  loadResume(1);
});

// Curseur fleur
const cursor = document.getElementById("custom-cursor");

function onMove(event) {
  const { clientX, clientY } = event;
  cursor.animate(
    {
      left: clientX + "px",
      top: clientY + "px",
    },
    { duration: 1000, fill: "forwards" }
  );
}

function cursorAnimation() {
  if (document.body.clientWidth >= 1024) {
    document.body.addEventListener("pointermove", onMove, { passive: true });
  } else {
    document.body.removeEventListener("pointermove", onMove);
    const animations = cursor.getAnimations();
    animations.forEach((element) => {
      element.cancel();
    });
  }
}

addEventListener("resize", cursorAnimation);
addEventListener("load", cursorAnimation);
