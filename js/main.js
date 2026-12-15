// main.js : relie le HTML (ce que l'utilisateur voit et clique)
// aux calculs (matrices.js) et au dessin (canvas.js)

// On importe les fonctions de calcul matriciel
import {
    identityMatrix,
    multiplyMatrices,
    applyMatrixToPoints
} from "./matrices.js";

// On importe une fonction par transformation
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

// On importe la fonction qui dessine
import { drawCanvas } from "./canvas.js";

// On récupère les éléments HTML grâce à leur id (une seule fois au début)
const canvas = document.getElementById("canvas");                           // la zone de dessin
const pointsContainer = document.getElementById("pointsContainer");         // où on met les lignes de points
const transformationSelect = document.getElementById("transformation");     // le menu déroulant
const parameters = document.getElementById("parameters");                   // où on met les champs k, a, b
const historyList = document.getElementById("historyList");                 // la liste de l'historique
const matrixDisplay = document.getElementById("matrixDisplay");             // où on affiche la matrice
const message = document.getElementById("message");                         // le petit message en bas

// Variables qui gardent l'état de l'appli (let = on pourra les modifier)
let originalPoints = [];                 // polygone de départ, jamais modifié
let transformedPoints = [];              // polygone après les transformations
let composedMatrix = identityMatrix();   // matrice qui regroupe toutes les transformations
let history = [];                        // noms des transformations pour l'historique

// Ajoute une ligne (nom + champ x + champ y) pour un sommet
// x = 0 et y = 0 sont des valeurs par défaut si on n'en donne pas
function addPoint(x = 0, y = 0) {

    // numéro du nouveau sommet = nombre de lignes qu'il y a déjà + 1
    const index = pointsContainer.children.length + 1;

    const row = document.createElement("div");   // on crée une div
    row.className = "point-row";                 // on lui donne sa classe CSS

    // On écrit le contenu HTML de la ligne avec des template strings (les `)
    // ${...} insère la valeur d'une variable dans le texte
    row.innerHTML = `
        <span>P${index}</span>
        <input type="number" step="any" class="point-x" value="${x}">
        <input type="number" step="any" class="point-y" value="${y}">
    `;

    pointsContainer.appendChild(row);   // on ajoute la ligne dans la page
}

// Retire la dernière ligne de point
function removePoint() {

    // Si il y en a déjà 3 ou moins, on refuse (il faut 3 points minimum)
    if (pointsContainer.children.length <= 3) {
        alert("Un polygone doit contenir au moins trois points.");
        return;   // on sort de la fonction
    }

    // on supprime le dernier enfant du conteneur
    pointsContainer.removeChild(pointsContainer.lastElementChild);
}

// Lit les champs de la page et renvoie les points sous forme de tableau
function readPoints() {

    // toutes les lignes de points de la page
    const rows = document.querySelectorAll(".point-row");

    const points = [];   // tableau qu'on va remplir

    // Pour chaque ligne
    rows.forEach(row => {

        // on récupère les deux champs de la ligne
        const xInput = row.querySelector(".point-x");
        const yInput = row.querySelector(".point-y");

        // trim() enlève les espaces : si c'est vide, on lance une erreur
        if (xInput.value.trim() === "" || yInput.value.trim() === "") {
            throw new Error("Veuillez compléter toutes les coordonnées.");
        }

        // .value est du texte, Number() le convertit en nombre
        const x = Number(xInput.value);
        const y = Number(yInput.value);

        // Number.isFinite() est faux pour NaN et Infinity
        if (!Number.isFinite(x) || !Number.isFinite(y)) {
            throw new Error("Coordonnées invalides.");
        }

        points.push({ x, y });   // on ajoute le point {x: ..., y: ...}
    });

    // Vérification finale du minimum de points
    if (points.length < 3) {
        throw new Error("Un polygone doit contenir au moins trois points.");
    }

    return points;
}

// Crée le polygone de départ et remet tout à zéro
function initializePolygon() {

    // try/catch : si readPoints() lance une erreur, on la récupère dans catch
    try {

        originalPoints = readPoints();   // on lit les points saisis

        // On copie chaque point ({ ...point }) pour avoir des objets séparés
        // Sinon modifier l'un modifierait l'autre
        transformedPoints = originalPoints.map(point => ({ ...point }));

        composedMatrix = identityMatrix();   // matrice remise à l'identité
        history = [];                        // historique vidé

        updateHistory();         // met à jour l'affichage de l'historique
        updateMatrixDisplay();   // met à jour l'affichage de la matrice
        refreshCanvas();         // redessine

        message.textContent = "Polygone créé avec succès.";

    } catch (error) {

        alert(error.message);   // affiche le message de l'erreur
    }
}

// Redessine le canvas avec les points actuels
function refreshCanvas() {

    drawCanvas(
        canvas,
        originalPoints,
        transformedPoints
    );
}

// Affiche les bons champs selon la transformation choisie
function updateParameters() {

    const type = transformationSelect.value;   // valeur de l'option choisie

    parameters.innerHTML = "";   // on vide les anciens champs

    // Pour ces 3 transformations, on demande un facteur k
    if (["scaleX", "scaleY", "homothety"].includes(type)) {

        parameters.innerHTML = `
            <label for="valueK">Facteur k</label>
            <input type="number" step="any" id="valueK" value="2">
        `;
    }

    // Pour la translation, on demande a et b
    if (type === "translation") {

        parameters.innerHTML = `
            <label for="valueA">Déplacement horizontal (a)</label>
            <input type="number" step="any" id="valueA" value="2">

            <label for="valueB">Déplacement vertical (b)</label>
            <input type="number" step="any" id="valueB" value="2">
        `;
    }
}

// Renvoie le nom et la matrice de la transformation choisie
function getTransformationMatrix() {

    const type = transformationSelect.value;

    // On cherche les champs (ils valent null s'ils ne sont pas affichés)
    const kInput = document.getElementById("valueK");
    const aInput = document.getElementById("valueA");
    const bInput = document.getElementById("valueB");

    // Si le champ existe on lit sa valeur, sinon 0 (condition ? si_vrai : si_faux)
    const k = kInput ? Number(kInput.value) : 0;
    const a = aInput ? Number(aInput.value) : 0;
    const b = bInput ? Number(bInput.value) : 0;

    // switch = on regarde la valeur de type et on prend le bon cas
    switch (type) {

        case "scaleX":

            // erreur si le champ n'existe pas, est vide, ou n'est pas un vrai nombre
            if (!kInput || kInput.value.trim() === "" || !Number.isFinite(k)) {
                throw new Error("Facteur k invalide.");
            }

            return {
                name: `Échelle horizontale (k=${k})`,   // texte pour l'historique
                matrix: scaleX(k)                       // la matrice 3x3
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

        // Les cas suivants n'ont pas de paramètre, donc pas de vérification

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

        // Si aucun cas ne correspond (ne devrait jamais arriver)
        default:

            throw new Error("Transformation inconnue.");
    }
}

// Applique la transformation choisie au polygone
function applyTransformation() {

    // On vérifie qu'un polygone existe déjà
    if (originalPoints.length < 3) {

        alert("Veuillez d'abord créer un polygone.");
        return;
    }

    try {

        // On récupère le nom et la matrice de la transformation choisie
        const transformation = getTransformationMatrix();

        // COMPOSITION : nouvelle matrice x ancienne matrice
        // La plus récente va à GAUCHE : T2 x T1 veut dire "T1 d'abord, puis T2"
        const newMatrix = multiplyMatrices(
            transformation.matrix,
            composedMatrix
        );

        // On applique la matrice composée au polygone ORIGINAL
        // (pas de cumul d'erreurs d'arrondi)
        const newPoints = applyMatrixToPoints(
            newMatrix,
            originalPoints
        );

        // Tout s'est bien passé, on peut mettre à jour l'état
        composedMatrix = newMatrix;
        transformedPoints = newPoints;

        history.push(transformation.name);   // ajoute le nom à l'historique

        updateHistory();
        updateMatrixDisplay();
        refreshCanvas();

        message.textContent = "Transformation appliquée avec succès.";

    } catch (error) {

        alert(error.message);   // ex : "Facteur k invalide."
    }
}

// Affiche la liste des transformations appliquées
function updateHistory() {

    historyList.innerHTML = "";   // on vide la liste

    // Si l'historique est vide, on affiche un texte par défaut
    if (history.length === 0) {

        historyList.innerHTML =
            "<li>Aucune transformation appliquée.</li>";

        return;   // on s'arrête là
    }

    // Sinon on crée un <li> par transformation
    history.forEach((item, index) => {

        const li = document.createElement("li");

        li.textContent = `${index + 1}. ${item}`;   // "1. Rotation..." (index + 1 car ça commence à 0)

        historyList.appendChild(li);   // on ajoute dans la liste
    });
}

// Affiche la matrice composée sous forme de tableau 3x3
function updateMatrixDisplay() {

    matrixDisplay.innerHTML = "";   // on vide l'ancien affichage

    const table = document.createElement("table");   // nouveau tableau

    table.className = "matrix";   // classe CSS pour le style (crochets)

    // Pour chaque ligne de la matrice
    composedMatrix.forEach(row => {

        const tr = document.createElement("tr");   // une ligne de tableau

        // Pour chaque valeur de la ligne
        row.forEach(value => {

            const td = document.createElement("td");   // une case

            // toFixed(4) arrondit à 4 décimales (donne du texte)
            // Number(...) enlève les zéros inutiles (2.0000 devient 2)
            td.textContent = Number(value.toFixed(4));

            tr.appendChild(td);
        });

        table.appendChild(tr);
    });

    matrixDisplay.appendChild(table);   // on met le tableau dans la page
}

// Remet le polygone dans son état original
function resetPolygon() {

    // Si aucun polygone n'a été créé, rien à faire
    if (originalPoints.length === 0) return;

    // On repart d'une copie du polygone original
    transformedPoints = originalPoints.map(point => ({ ...point }));

    composedMatrix = identityMatrix();   // matrice remise à l'identité

    history = [];                        // historique vidé

    updateHistory();
    updateMatrixDisplay();
    refreshCanvas();

    message.textContent = "Polygone réinitialisé.";
}

// ----- Événements : on branche chaque bouton sur sa fonction -----

// "click" = quand on clique, on appelle la fonction
// () => addPoint() pour ne pas passer l'événement du clic comme valeur de x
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

// "change" = quand on choisit une autre option dans le menu
transformationSelect.addEventListener(
    "change",
    updateParameters
);

// ----- Démarrage : ce qui s'exécute au chargement de la page -----

// Un triangle par défaut pour ne pas avoir un écran vide
addPoint(-2, -1);
addPoint(2, -1);
addPoint(0, 2);

updateParameters();     // affiche les champs de la 1re transformation du menu
updateHistory();        // affiche "Aucune transformation appliquée."
updateMatrixDisplay();  // affiche la matrice identité
initializePolygon();    // dessine le triangle