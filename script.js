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

// Mail to
const contactLink = document.getElementById("contactLink");

function setActiveButton(userId) {
  document.querySelectorAll(".user-switch[data-user-id]").forEach((btn) => {
    const active = btn.getAttribute("data-user-id") === String(userId);
    btn.classList.toggle("bg-neutral-500", active);
    btn.classList.toggle("text-neutral-100", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
  });
}

function buildMailto(name, email) {
  const subject = "Contact from your resume";
  const body = `Hello ${name || ""},`;
  return `mailto:${encodeURIComponent(
    email || ""
  )}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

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

  if (contactLink) {
    contactLink.href = buildMailto(fullname, owner.email || "");
  }

  document.title = `CV — ${fullname}`;
}

function renderExperiences(experiences) {
  const wrap = el("experiences_list");
  if (!wrap) return;
  wrap.innerHTML = "";
  if (!experiences || experiences.length === 0) {
    wrap.innerHTML = `<div class="card opacity-70">No experience at this time.</div>`;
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
    wrap.innerHTML = `<div class="card opacity-70">No training courses available at this time.</div>`;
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
    wrap.innerHTML = `<div class="card opacity-70">No skills at this time.</div>`;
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

const API_BASE = "";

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

// Button change user
async function loadResume(userId = 1, { pushState = true } = {}) {
  try {
    const uid = Number(userId);
    setActiveButton(uid);
    setText("profile_name", "Chargement…");

    const data = await fetchJSON(`view.php?user_id=${uid}&format=json`);

    renderProfile(data.owner || {});
    renderExperiences(data.experiences || []);
    renderEducations(data.educations || []);
    renderSkills(data.skills || []);

    if (pushState && window.history && history.pushState) {
      const url = new URL(window.location.href);
      url.searchParams.set("user_id", String(uid));
      history.pushState({ user_id: uid }, "", url.toString());
    }
  } catch (err) {
    console.error("loadResume()", err);
    const p = document.createElement("p");
    p.className = "card bg-red-50 text-red-700";
    p.textContent = "Error loading data.";
    document.body.prepend(p);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const url = new URL(location.href);
  const initialUserId = url.searchParams.get("user_id") || "1";
  loadResume(initialUserId, { pushState: false });
});

window.addEventListener("popstate", (e) => {
  const uid =
    (e.state && e.state.user_id) ||
    new URL(location.href).searchParams.get("user_id") ||
    "1";
  loadResume(uid, { pushState: false });
});

const isEditPage =
  !!window.__EDIT_MODE__ || location.pathname.endsWith("/edit.php");
let currentUserId =
  Number(new URL(location.href).searchParams.get("user_id")) || 1;

// Afficher/masquer les 3 boutons selon la page
function applyEditVisibility() {
  const ids = ["xp", "ed", "sk"];
  ids.forEach((ns) => {
    ["create", "update", "delete"].forEach((kind) => {
      const b = document.getElementById(`${ns}-${kind}`);
      if (b) b.style.display = isEditPage ? "inline-flex" : "none";
    });
  });
}
document.addEventListener("DOMContentLoaded", applyEditVisibility);

function pickIdFrom(list, label) {
  if (!list?.length) {
    alert(`No element in ${label}.`);
    return null;
  }
  const lines = list
    .map((x, i) => `${i + 1}. [${x.id}] ${x.name ?? x.level ?? ""}`)
    .join("\n");
  const input = prompt(
    `${label}\n${lines}\n\nEnter the NUMBER to modify/delete :`
  );
  const idx = Number(input) - 1;
  if (!(idx >= 0 && idx < list.length)) return null;
  return list[idx].id;
}

document.addEventListener("click", (e) => {
  const btn = e.target.closest(".user-switch[data-user-id]");
  if (!btn) return;
  e.preventDefault();
  const uid = Number(btn.getAttribute("data-user-id"));
  if (!uid) return;
  currentUserId = uid;
  loadResume(uid, { pushState: true });
});

// Create experience
document.getElementById("xp-create")?.addEventListener("click", async (e) => {
  e.preventDefault();
  e.stopPropagation();

  const name = prompt("Name ?");
  if (!name) return;
  const description = prompt("Description (optional)") || null;

  const startdate = prompt("Start (YYYY-MM-DD) ?");
  if (!startdate) return;
  const enddate = prompt("End (YYYY-MM-DD, empty if in progress)") || null;

  try {
    await fetchJSON(`${API_BASE}/add_experience.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: currentUserId,
        name,
        description,
        startdate,
        enddate,
      }),
    });
    await loadResume(currentUserId, { pushState: false });
  } catch (err) {
    console.error("XP create error:", err);
    alert("Error adding experience: " + err.message);
  }
});

// modif experience
document.getElementById("xp-update")?.addEventListener("click", async (e) => {
  e.preventDefault();
  e.stopPropagation();
  try {
    const data = await fetchJSON(
      `view.php?user_id=${currentUserId}&format=json&t=${Date.now()}`
    );
    const id = pickIdFrom(data.experiences, "Experiences");
    if (!id) return;

    const name = prompt("New name ?");
    if (!name) return;
    const description = prompt("Description (optional)") || null;

    const startdate = prompt("Start (YYYY-MM-DD) ?");
    if (!startdate) return;
    const enddate = prompt("End (YYYY-MM-DD, empty if in progress)") || null;

    await fetchJSON(`${API_BASE}/update_experience.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        user_id: currentUserId,
        name,
        description,
        startdate,
        enddate,
      }),
    });

    await loadResume(currentUserId, { pushState: false });
    alert("Updated experience !");
  } catch (err) {
    console.error("XP update error:", err);
    alert("Modification error: " + err.message);
  }
});

// Delete experience
document.getElementById("xp-delete")?.addEventListener("click", async (e) => {
  e.preventDefault();
  e.stopPropagation();
  try {
    const data = await fetchJSON(
      `view.php?user_id=${currentUserId}&format=json&t=${Date.now()}`
    );
    const id = pickIdFrom(data.experiences, "Experiences");
    if (!id) return;
    if (!confirm("Delete this experience?")) return;

    await fetchJSON(`${API_BASE}/delete_experience.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, user_id: currentUserId }),
    });

    await loadResume(currentUserId, { pushState: false });
  } catch (err) {
    console.error("XP delete error:", err);
    alert("Delete error: " + err.message);
  }
});

// Create education
document.getElementById("ed-create")?.addEventListener("click", async (e) => {
  e.preventDefault();
  e.stopPropagation();

  const name = prompt("Name ?");
  if (!name) return;
  const description = prompt("Description (optional)") || null;

  const startdate = prompt("Start (YYYY-MM-DD) ?");
  if (!startdate) return;
  const enddate = prompt("End (YYYY-MM-DD, empty if in progress)") || null;

  try {
    await fetchJSON(`${API_BASE}/add_education.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: currentUserId,
        name,
        description,
        startdate,
        enddate,
      }),
    });
    await loadResume(currentUserId, { pushState: false });
  } catch (err) {
    console.error("EDU create error:", err);
    alert("Error adding formation: " + err.message);
  }
});

// Modif education
document.getElementById("ed-update")?.addEventListener("click", async (e) => {
  e.preventDefault();
  e.stopPropagation();
  try {
    const data = await fetchJSON(
      `view.php?user_id=${currentUserId}&format=json&t=${Date.now()}`
    );
    const id = pickIdFrom(data.educations, "Formations");
    if (!id) return;

    const name = prompt("Name ?");
    if (!name) return;
    const description = prompt("Description (optional)") || null;

    const startdate = prompt("Start (YYYY-MM-DD) ?");
    if (!startdate) return;
    const enddate = prompt("End (YYYY-MM-DD, empty if in progress)") || null;

    await fetchJSON(`${API_BASE}/update_education.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        user_id: currentUserId,
        name,
        description,
        startdate,
        enddate,
      }),
    });

    await loadResume(currentUserId, { pushState: false });
    alert("Formation updated!");
  } catch (err) {
    console.error("EDU update error:", err);
    alert("Error modifying formation  : " + err.message);
  }
});

// Delete education
document.getElementById("ed-delete")?.addEventListener("click", async (e) => {
  e.preventDefault();
  e.stopPropagation();
  try {
    const data = await fetchJSON(
      `view.php?user_id=${currentUserId}&format=json&t=${Date.now()}`
    );
    const id = pickIdFrom(data.educations, "Formations");
    if (!id) return;
    if (!confirm("Delete this formation ?")) return;

    await fetchJSON(`${API_BASE}/delete_education.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, user_id: currentUserId }),
    });

    await loadResume(currentUserId, { pushState: false });
    alert("Formation deleted !");
  } catch (err) {
    console.error("EDU delete error:", err);
    alert("Error deleting formation  : " + err.message);
  }
});

// Create skills
document.getElementById("sk-create")?.addEventListener("click", async (e) => {
  e.preventDefault();
  e.stopPropagation();

  const name = prompt("Skill name ?");
  if (!name) return;
  const level = prompt("Level (optional)") || null;

  try {
    await fetchJSON(`${API_BASE}/add_skill.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: currentUserId, name, level }),
    });
    await loadResume(currentUserId, { pushState: false });
  } catch (err) {
    console.error("SKILL create error:", err);
    alert("Error adding skill: " + err.message);
  }
});

// Modif skills
document.getElementById("sk-update")?.addEventListener("click", async (e) => {
  e.preventDefault();
  e.stopPropagation();
  try {
    const data = await fetchJSON(
      `view.php?user_id=${currentUserId}&format=json&t=${Date.now()}`
    );
    const id = pickIdFrom(data.skills, "Skills");
    if (!id) return;

    const name = prompt("Skill name ?");
    if (!name) return;
    const level = prompt("Level (optional)") || null;

    await fetchJSON(`${API_BASE}/update_skill.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, user_id: currentUserId, name, level }),
    });

    await loadResume(currentUserId, { pushState: false });
    alert("Skills updated !");
  } catch (err) {
    console.error("SKILL update error:", err);
    alert("Error modifying competency : " + err.message);
  }
});

// Delete skills
document.getElementById("sk-delete")?.addEventListener("click", async (e) => {
  e.preventDefault();
  e.stopPropagation();
  try {
    const data = await fetchJSON(
      `view.php?user_id=${currentUserId}&format=json&t=${Date.now()}`
    );
    const id = pickIdFrom(data.skills, "Skills");
    if (!id) return;
    if (!confirm("Delete this skill ?")) return;

    await fetchJSON(`${API_BASE}/delete_skill.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, user_id: currentUserId }),
    });

    await loadResume(currentUserId, { pushState: false });
    alert("Deleted skill !");
  } catch (err) {
    console.error("SKILL delete error:", err);
    alert("Error deleting skill : " + err.message);
  }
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
