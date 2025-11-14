// --- Images associées aux ingrédients ---
const images = {
    "Bun brioché": "bun.png",
    "Mini bun long": "bun.png",
    "Sauce Nola": "nola.png",
    "Mayonnaise": "mayo.png",
    "Spicy Mayo": "mayo.png",
    "Sucrine": "salade.png",
    "Tomate": "tomate.png",
    "Pickles": "pickles.png",
    "Vegan Bean": "bean.png",
    "Filet de poulet": "tender.png",
    "Tender": "tender.png",
    "Cheddar": "cheddar.png",
    "Cantal": "cantal.png",
    "Oignons frits": "oignons.png",
    "Tortilla": "tortilla.png",
    "Bacon": "bacon.png"
};

// --- Données des sandwichs ---
const sandwiches = {
    cajun: [
        "Bun brioché – couronne",
        "Sauce Nola – 14 g",
        "Sucrine – 2 feuilles",
        "Tomate – 2 tranches",
        "Vegan Bean – 1 pièce",
        "Pickles – 2 pièces",
        "Sauce Nola – 14 g",
        "Bun brioché – talon"
    ],
    chicken: [
        "Bun brioché – couronne",
        "Mayonnaise ou Spicy Mayo – 14 g",
        "Filet de poulet – 1 pièce",
        "Pickles – 2 pièces",
        "Mayonnaise ou Spicy Mayo – 14 g",
        "Bun brioché – talon"
    ],
    cs_deluxe: [
        "Bun brioché – couronne",
        "Mayonnaise ou Spicy Mayo – 14 g",
        "Sucrine – 2 feuilles",
        "Cantal – 1 tranche",
        "Filet de poulet – 1 pièce",
        "Pickles – 2 pièces",
        "Mayonnaise ou Spicy Mayo – 14 g",
        "Bun brioché – talon"
    ],
    cs_deluxe_bacon: [
        "Bun brioché – couronne",
        "Mayonnaise ou Spicy Mayo – 14 g",
        "Sucrine – 2 feuilles",
        "Cantal – 1 tranche",
        "Filet de poulet – 1 pièce",
        "Bacon – 2 tranches pliées en deux",
        "Pickles – 2 pièces",
        "Mayonnaise ou Spicy Mayo – 14 g",
        "Bun brioché – talon"
    ],
    cruncher: [
        "Mini bun long – couronne",
        "Sauce cheddar – 7 g",
        "Sucrine – 1 feuille",
        "Pickles – 2 pièces",
        "Tender mild ou spicy – 1 pièce",
        "Pickles – 2 pièces",
        "Sauce cheddar – 7 g",
        "Mini bun long – talon"
    ],
    kids: [
        "Mini bun long – couronne",
        "Sauce cheddar – 7 g",
        "Tender mild – 1 pièce",
        "Sauce cheddar – 7 g",
        "Mini bun long – talon"
    ],
    chicken_wrap: [
        "Tenders mild ou spicy – 2 pièces",
        "Sucrine – 2 feuilles",
        "Cantal – 1 tranche coupée en deux",
        "Oignons frits – 7 g",
        "Sauce Nola – 25 g",
        "Tortilla – 1 pièce"
    ],
    mini_wrap: [
        "Tender de poulet pané – 1 pièce",
        "Sucrine – 1 feuille",
        "Tomate – 1 tranche",
        "Sauce Nola – 10 g",
        "Mini tortilla – 1 pièce"
    ]
};

// --- Sélecteurs ---
const choix = document.getElementById("choixSandwich");
const zone = document.getElementById("zone");
const recapDiv = document.getElementById("recap");

let score = 0;
let examActive = false;
let examResults = [];
let examRemaining = 0;
let examScore = 0;

// --- Remplir le menu déroulant ---
function remplirMenu() {
    choix.innerHTML = "";
    Object.keys(sandwiches).forEach(key => {
        const opt = document.createElement("option");
        opt.value = key;
        opt.textContent = key.toUpperCase();
        choix.appendChild(opt);
    });
}

// --- Trouver l'image associée à un ingrédient ---
function extractImageName(ingredient) {
    for (const key in images) {
        if (ingredient.toLowerCase().includes(key.toLowerCase())) return images[key];
    }
    return null;
}

// --- Affichage du sandwich avec ingrédients mélangés ---
function afficherSandwich() {
    zone.innerHTML = "";
    recapDiv.innerHTML = "";

    const liste = sandwiches[choix.value];
    const melange = [...liste].sort(() => Math.random() - 0.5);

    melange.forEach(item => {
        const el = document.createElement("div");
        el.classList.add("item");
        el.draggable = true;
        const imgName = extractImageName(item);
        if (imgName) el.innerHTML = `<img src="img/${imgName}"> ${item}`;
        else el.textContent = item;

        el.addEventListener("dragstart", () => el.classList.add("dragging"));
        el.addEventListener("dragend", () => el.classList.remove("dragging"));
        zone.appendChild(el);
    });
}

// --- Drag & Drop ---
zone.addEventListener("dragover", e => {
    e.preventDefault();
    const dragging = document.querySelector(".dragging");
    const after = Array.from(zone.children).find(el => e.clientY <= el.getBoundingClientRect().top + el.offsetHeight / 2);
    if (!after) zone.appendChild(dragging);
    else zone.insertBefore(dragging, after);
});

// --- Vérification ---
document.getElementById("valider").onclick = () => {
    const correct = sandwiches[choix.value];
    const items = Array.from(zone.children);
    let bon = 0;

    items.forEach((el, i) => {
        const txt = el.textContent.trim();
        el.classList.remove("correct", "incorrect");
        if (txt === correct[i]) {
            bon++;
            el.classList.add("correct");
        } else el.classList.add("incorrect");
    });

    if (examActive) {
        const userOrder = items.map(el => el.textContent.trim());
        if (bon === correct.length) examScore++;
        else examResults.push({ name: choix.value, user: userOrder, correct: correct });
        examRemaining--;
        lancerExamen();
    } else {
        score += bon;
        document.getElementById("scoreBox").textContent = "Score : " + score;
    }
};

// --- Mode Examen ---
document.getElementById("examMode").onclick = () => {
    examActive = true;
    examRemaining = 10;
    examScore = 0;
    examResults = [];
    recapDiv.innerHTML = "";
    lancerExamen();
};

function lancerExamen() {
    if (examRemaining <= 0) {
        afficherRecap();
        examActive = false;
        examRemaining = 0;
        return;
    }
    const keys = Object.keys(sandwiches);
    choix.value = keys[Math.floor(Math.random() * keys.length)];
    afficherSandwich();
}

// --- Affichage du récap en HTML ---
function afficherRecap() {
    let html = `<h3>Récapitulatif de l'examen</h3>
                <p>Score final : ${examScore}/10</p>`;

    if (examResults.length === 0) {
        html += "<p>Aucune erreur : bravo ! 🎉</p>";
    } else {
        html += "<p>Erreurs :</p><ol>";
        examResults.forEach(r => {
            html += `<li><strong>${r.name.toUpperCase()}</strong><br>`;
            html += "<em>Votre ordre :</em><ul>";
            r.user.forEach(l => { html += `<li>${l}</li>`; });
            html += "</ul><em>Bon ordre :</em><ul>";
            r.correct.forEach(l => { html += `<li>${l}</li>`; });
            html += "</ul></li>";
        });
        html += "</ol>";
    }
    recapDiv.innerHTML = html;
}

// --- Mode Aléatoire ---
document.getElementById("randomMode").onclick = () => {
    const keys = Object.keys(sandwiches);
    choix.value = keys[Math.floor(Math.random() * keys.length)];
    afficherSandwich();
};

// --- Changement manuel de sandwich ---
choix.onchange = afficherSandwich;

// --- Initialisation ---
remplirMenu();
afficherSandwich();
