
(function () {
  const root = document.documentElement; // <html>, pas <body>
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

async function fetchJSON(url, options) {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
  const ct = res.headers.get("content-type") || "";
  if (!ct.includes("application/json")) {
    const body = await res.text();
    throw new Error(
      `Expected JSON from ${url}, got ${ct}. Body: ${body.slice(0, 120)}`
    );
  }
  return res.json();
}


const btn = document.getElementById("button");
if (btn) {
  btn.addEventListener("click", async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/php/read.php");
      if (!res.ok) throw new Error("HTTP " + res.status);
      await res.json();
    } catch (err) {
      console.error(err);
      // évite alertContainer non défini
      alert("Une erreur est survenue.");
    }
  });
}


async function loadResume(userId = 1) {
  try {
    const res = await fetch(
      `/php/get_resume.php?user_id=${encodeURIComponent(userId)}`
    );
    if (!res.ok) {
      console.error("HTTP error:", res.status);
      return;
    }
    const data = await res.json();
    const out = document.getElementById("out");
    if (out) out.textContent = JSON.stringify(data, null, 2);
  } catch (err) {
    console.error("Fetch failed:", err);
  }
}

async function addExperience() {
  const payload = {
    user_id: 1, // harmonisé: user_id (pas users_id)
    name: "Ma société",
    description: "Développement de features.",
    startdate: "2024-01-01",
    enddate: null,
  };

  const res = await fetch("/php/add_experience.php", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  });

  let data = null;
  try {
    data = await res.json();
  } catch {}
  if (!res.ok) {
    console.error("Erreur API", res.status, data);
    return;
  }

  console.log("Insert result:", data);
  await loadResume();
}


document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-collapse]");
  if (!btn) return;
  const id = btn.getAttribute("data-collapse");
  const section = document.querySelector(id);
  if (!section) return;
  const expanded = btn.getAttribute("aria-expanded") === "true";
  btn.setAttribute("aria-expanded", String(!expanded));
  section.classList.toggle("hidden", expanded);
});



function cursorAnimation() {
  if (document.body.clientWidth >= 1024) {
    document.body.addEventListener("pointermove", onMove, { passive: true });
  } else {
    // On desactive le suivi du curseur et on ne rentre pas dans la fonction onMove.
    document.body.removeEventListener("pointermove", onMove);
    // On annule les annimations du curseur en cours pour eviter qu'il reste coince a un endroit de l'ecran.
    const animations = cursor.getAnimations();
    animations.forEach((element) => {
      element.cancel();
    });
  }
}

// Active ou désactive automatiquement le curseur selon la largeur.
addEventListener("resize", cursorAnimation);
// La fonction cursorAnimation() s’exécute une première fois pour savoir si le curseur doit être actif ou non.
addEventListener("load", cursorAnimation);
