// ============================================================
// main.js : fait le lien entre la page HTML et les calculs.
// Il lit ce que l'utilisateur tape, appelle les fonctions de matrices,
// puis demande à canvas.js de redessiner.
// ============================================================

import {
    identityMatrix,
    multiplyMatrices,
    applyMatrixToPoints
} from "./matrices.js";

import {
    scaleX,
    scaleY,
    translation,
    symmetryX,
    symmetryY,
    rotation90,
    rotation180,
    rotation270,
    homothety
} from "./transformations.js";

import { drawCanvas } from "./canvas.js";

// On récupère les éléments de la page une seule fois (via leur id dans le HTML)
const canvas = document.getElementById("canvas");
const pointsContainer = document.getElementById("pointsContainer");
const transformationSelect = document.getElementById("transformation");
const parameters = document.getElementById("parameters");
const historyList = document.getElementById("historyList");
const matrixDisplay = document.getElementById("matrixDisplay");
const message = document.getElementById("message");

// ---------- Variables principales (l'état de l'application) ----------
let originalPoints = [];       // le polygone de départ, il ne change jamais
let transformedPoints = [];    // le polygone après toutes les transformations
let composedMatrix = identityMatrix();   // la matrice qui résume toutes les transformations
let history = [];              // les noms des transformations appliquées (pour l'affichage)


// ---------- Saisie des points ----------

// Ajoute une ligne avec 2 champs (x et y) pour un nouveau sommet
function addPoint(x = 0, y = 0) {

    // le numéro du sommet = nombre de lignes déjà présentes + 1
    const index = pointsContainer.children.length + 1;

    const row = document.createElement("div");
    row.className = "point-row";

    row.innerHTML = `
        <span>P${index}</span>
        <input type="number" step="any" class="point-x" value="${x}">
        <input type="number" step="any" class="point-y" value="${y}">
    `;

    pointsContainer.appendChild(row);
}

// Retire la dernière ligne, mais on garde toujours 3 points minimum
// (sinon ce n'est plus un polygone)
function removePoint() {

    if (pointsContainer.children.length <= 3) {
        alert("Un polygone doit contenir au moins trois points.");
        return;
    }

    pointsContainer.removeChild(pointsContainer.lastElementChild);
}

// Lit les champs et renvoie un tableau de points {x, y}
// Si un champ est vide ou bizarre, on lance une erreur (elle est attrapée plus loin
// avec un try/catch pour afficher un message à l'utilisateur)
function readPoints() {

    const rows = document.querySelectorAll(".point-row");

    const points = [];

    rows.forEach(row => {

        const xInput = row.querySelector(".point-x");
        const yInput = row.querySelector(".point-y");

        // champ vide
        if (xInput.value.trim() === "" || yInput.value.trim() === "") {
            throw new Error("Veuillez compléter toutes les coordonnées.");
        }

        // les inputs renvoient du texte, on le convertit en nombre
        const x = Number(xInput.value);
        const y = Number(yInput.value);

        // Number.isFinite écarte NaN et Infinity
        if (!Number.isFinite(x) || !Number.isFinite(y)) {
            throw new Error("Coordonnées invalides.");
        }

        points.push({ x, y });
    });

    if (points.length < 3) {
        throw new Error("Un polygone doit contenir au moins trois points.");
    }

    return points;
}

// Crée le polygone de départ à partir des champs et remet tout à zéro
function initializePolygon() {

    try {

        originalPoints = readPoints();

        // On copie chaque point avec {...point}. Sans ça, les deux tableaux
        // pointeraient vers les mêmes objets et ils seraient liés.
        transformedPoints = originalPoints.map(point => ({ ...point }));

        // nouvelle figure, donc on repart de zéro
        composedMatrix = identityMatrix();
        history = [];

        updateHistory();
        updateMatrixDisplay();
        refreshCanvas();

        message.textContent = "Polygone créé avec succès.";

    } catch (error) {

        alert(error.message);   // affiche le message de l'erreur lancée plus haut
    }
}

// Redessine le repère avec les points actuels
function refreshCanvas() {

    drawCanvas(
        canvas,
        originalPoints,
        transformedPoints
    );
}


// ---------- Paramètres des transformations ----------

// Affiche les bons champs selon la transformation choisie dans le menu :
// un champ k pour les échelles/homothétie, deux champs a et b pour la translation,
// rien pour les symétries et rotations
function updateParameters() {

    const type = transformationSelect.value;

    parameters.innerHTML = "";   // on vide d'abord

    if (["scaleX", "scaleY", "homothety"].includes(type)) {

        parameters.innerHTML = `
            <label for="valueK">Facteur k</label>
            <input type="number" step="any" id="valueK" value="2">
        `;
    }

    if (type === "translation") {

        parameters.innerHTML = `
            <label for="valueA">Déplacement horizontal (a)</label>
            <input type="number" step="any" id="valueA" value="2">

            <label for="valueB">Déplacement vertical (b)</label>
            <input type="number" step="any" id="valueB" value="2">
        `;
    }
}

// Renvoie { name, matrix } pour la transformation choisie.
// "name" sert pour l'historique, "matrix" pour le calcul.
function getTransformationMatrix() {

    const type = transformationSelect.value;

    // Ces éléments n'existent que si le champ est affiché, donc ils peuvent être null
    const kInput = document.getElementById("valueK");
    const aInput = document.getElementById("valueA");
    const bInput = document.getElementById("valueB");

    // valeur par défaut 0 si le champ n'existe pas
    const k = kInput ? Number(kInput.value) : 0;
    const a = aInput ? Number(aInput.value) : 0;
    const b = bInput ? Number(bInput.value) : 0;

    switch (type) {

        case "scaleX":

            if (!kInput || kInput.value.trim() === "" || !Number.isFinite(k)) {
                throw new Error("Facteur k invalide.");
            }

            return {
                name: `Échelle horizontale (k=${k})`,
                matrix: scaleX(k)
            };

        case "scaleY":

            if (!kInput || kInput.value.trim() === "" || !Number.isFinite(k)) {
                throw new Error("Facteur k invalide.");
            }

            return {
                name: `Échelle verticale (k=${k})`,
                matrix: scaleY(k)
            };

        case "translation":

            // on vérifie les deux champs a et b
            if (
                !aInput || !bInput ||
                aInput.value.trim() === "" ||
                bInput.value.trim() === "" ||
                !Number.isFinite(a) || !Number.isFinite(b)
            ) {
                throw new Error("Valeurs de translation invalides.");
            }

            return {
                name: `Translation (${a}, ${b})`,
                matrix: translation(a, b)
            };

        // Les 5 cas suivants n'ont pas de paramètre, donc pas de vérification

        case "symmetryX":

            return {
                name: "Symétrie par rapport à l'axe X",
                matrix: symmetryX()
            };

        case "symmetryY":

            return {
                name: "Symétrie par rapport à l'axe Y",
                matrix: symmetryY()
            };

        case "rotation90":

            return {
                name: "Rotation 90° antihoraire",
                matrix: rotation90()
            };

        case "rotation180":

            return {
                name: "Rotation 180° antihoraire",
                matrix: rotation180()
            };

        case "rotation270":

            return {
                name: "Rotation 270° antihoraire",
                matrix: rotation270()
            };

        case "homothety":

            if (!kInput || kInput.value.trim() === "" || !Number.isFinite(k)) {
                throw new Error("Facteur k invalide.");
            }

            return {
                name: `Homothétie (k=${k})`,
                matrix: homothety(k)
            };

        default:

            throw new Error("Transformation inconnue.");
    }
}


// ---------- Application d'une transformation ----------

function applyTransformation() {

    // sécurité : il faut un polygone avant de le transformer
    if (originalPoints.length < 3) {

        alert("Veuillez d'abord créer un polygone.");
        return;
    }

    try {

        const transformation = getTransformationMatrix();

        // COMPOSITION : on multiplie la nouvelle matrice à GAUCHE de l'ancienne.
        // Si on a déjà appliqué T1 (composedMatrix) et qu'on ajoute T2,
        // le résultat est T2 x T1 (on applique T1 d'abord, puis T2).
        // Si on inversait l'ordre, on obtiendrait un autre résultat,
        // car la multiplication de matrices n'est pas commutative.
        const newMatrix = multiplyMatrices(
            transformation.matrix,
            composedMatrix
        );

        // On applique la matrice composée au polygone ORIGINAL (pas au polygone
        // déjà transformé). Comme ça on n'accumule pas d'erreurs d'arrondi
        // et la matrice affichée correspond exactement à ce qu'on voit.
        const newPoints = applyMatrixToPoints(
            newMatrix,
            originalPoints
        );

        // on met à jour l'état seulement si tout s'est bien passé
        composedMatrix = newMatrix;
        transformedPoints = newPoints;

        history.push(transformation.name);

        updateHistory();
        updateMatrixDisplay();
        refreshCanvas();

        message.textContent = "Transformation appliquée avec succès.";

    } catch (error) {

        alert(error.message);
    }
}


// ---------- Affichage ----------

// Met à jour la liste des transformations appliquées
function updateHistory() {

    historyList.innerHTML = "";

    // cas où il n'y a encore rien
    if (history.length === 0) {

        historyList.innerHTML =
            "<li>Aucune transformation appliquée.</li>";

        return;
    }

    history.forEach((item, index) => {

        const li = document.createElement("li");

        li.textContent = `${index + 1}. ${item}`;

        historyList.appendChild(li);
    });
}

// Affiche la matrice composée dans un tableau HTML 3x3
function updateMatrixDisplay() {

    matrixDisplay.innerHTML = "";

    const table = document.createElement("table");

    table.className = "matrix";

    composedMatrix.forEach(row => {

        const tr = document.createElement("tr");

        row.forEach(value => {

            const td = document.createElement("td");

            // toFixed(4) arrondit à 4 décimales, et Number(...) enlève les zéros
            // inutiles à la fin (2.0000 devient 2)
            td.textContent = Number(value.toFixed(4));

            tr.appendChild(td);
        });

        table.appendChild(tr);
    });

    matrixDisplay.appendChild(table);
}

// Revient au polygone original (efface l'historique et la matrice composée)
function resetPolygon() {

    if (originalPoints.length === 0) return;

    transformedPoints = originalPoints.map(point => ({ ...point }));

    composedMatrix = identityMatrix();

    history = [];

    updateHistory();
    updateMatrixDisplay();
    refreshCanvas();

    message.textContent = "Polygone réinitialisé.";
}


// ---------- Événements (ce qui se passe quand on clique) ----------

document.getElementById("addPoint")
    .addEventListener("click", () => addPoint());

document.getElementById("removePoint")
    .addEventListener("click", removePoint);

document.getElementById("drawPolygon")
    .addEventListener("click", initializePolygon);

document.getElementById("applyTransformation")
    .addEventListener("click", applyTransformation);

document.getElementById("resetPolygon")
    .addEventListener("click", resetPolygon);

// quand on change de transformation dans le menu, on met à jour les champs
transformationSelect.addEventListener(
    "change",
    updateParameters
);


// ---------- Démarrage de la page ----------

// Un triangle par défaut pour ne pas avoir un écran vide
addPoint(-2, -1);
addPoint(2, -1);
addPoint(0, 2);

updateParameters();
updateHistory();
updateMatrixDisplay();
initializePolygon();