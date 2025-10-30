function toggleDarkMode() {
  // On recupere body.
  const body = document.body;
  // On lit la valeur de l'attribut "data-theme" pour savoir a quel theme on est.
  const bodyActualMode = body.getAttribute("data-theme");
  // Par defaut on est white mode donc new-theme passera a dark.
  let newTheme = "dark";
  if (bodyActualMode === "dark") {
    newTheme = "light";
  }
  // Application du theme.
  body.setAttribute("data-theme", newTheme);

  // Affichage de la bonne icone.
  const sunIcon = document.getElementById("Sun");
  const moonIcon = document.getElementById("Moon");
  if (newTheme === "dark") {
    sunIcon.removeAttribute("hidden");
    moonIcon.setAttribute("hidden", "");
  } else {
    sunIcon.setAttribute("hidden", "");
    moonIcon.removeAttribute("hidden");
  }
}

function toggleText() {
            var dots = document.getElementById("dots");
            var moreText = document.getElementById("more");
            var button = document.getElementById("button");

            if (dots.classList.contains("hidden")) {
                // Show the dots
                dots.classList.remove("hidden");

                // Hide the more text
                moreText.classList.add("hidden");

                // change text of the button
                button.innerHTML = "Read more";
            } else {
                // Hide the dots
                dots.classList.add("hidden");

                // hide the more text
                moreText.classList.remove("hidden");

                // change text of the button
                button.innerHTML = "Read less";
            }
        }
  
        function toggleText() {
            var dots = document.getElementById("dots_bis");
            var moreText = document.getElementById("more_bis");
            var button = document.getElementById("button_bis");

            if (dots.classList.contains("hidden")) {
                // Show the dots
                dots.classList.remove("hidden");

                // Hide the more text
                moreText.classList.add("hidden");

                // change text of the button
                button.innerHTML = "Read more";
            } else {
                // Hide the dots
                dots.classList.add("hidden");

                // hide the more text
                moreText.classList.remove("hidden");

                // change text of the button
                button.innerHTML = "Read less";
            }
        }


// https://stackoverflow.com/questions/77628677/how-do-i-make-an-element-follow-the-mouse

// Fonction pour l'animation du curseur fleur.
const cursor = document.getElementById("custom-cursor");

function onMove(event) {
  // Coordonnee du curseur sur l'ecran.
  const { clientX, clientY } = event;
  // méthode .animate() (API Web Animations) pour déplacer le curseur en douceur vers la position de la souris.
  cursor.animate(
    {
      left: clientX + "px",
      top: clientY + "px",
    },
    // forwards pour que la fleure garde sa dernière position à la fin de l’animation
    { duration: 1000, fill: "forwards" }
  );
}

// Fonction qui active l'animation onMove pour les ecrans de plus de 1024px.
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
