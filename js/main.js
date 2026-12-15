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

// Éléments HTML
const canvas = document.getElementById("canvas");
const pointsContainer = document.getElementById("pointsContainer");
const transformationSelect = document.getElementById("transformation");
const parameters = document.getElementById("parameters");
const historyList = document.getElementById("historyList");
const matrixDisplay = document.getElementById("matrixDisplay");
const message = document.getElementById("message");

// Variables principales
let originalPoints = [];
let transformedPoints = [];
let composedMatrix = identityMatrix();
let history = [];

// Ajouter une ligne de coordonnées
function addPoint(x = 0, y = 0) {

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

// Retirer la dernière ligne (minimum 3 points)
function removePoint() {

    if (pointsContainer.children.length <= 3) {
        alert("Un polygone doit contenir au moins trois points.");
        return;
    }

    pointsContainer.removeChild(pointsContainer.lastElementChild);
}

// Lire les coordonnées
function readPoints() {

    const rows = document.querySelectorAll(".point-row");

    const points = [];

    rows.forEach(row => {

        const xInput = row.querySelector(".point-x");
        const yInput = row.querySelector(".point-y");

        if (xInput.value.trim() === "" || yInput.value.trim() === "") {
            throw new Error("Veuillez compléter toutes les coordonnées.");
        }

        const x = Number(xInput.value);
        const y = Number(yInput.value);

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

// Initialiser le polygone
function initializePolygon() {

    try {

        originalPoints = readPoints();

        transformedPoints = originalPoints.map(point => ({ ...point }));

        composedMatrix = identityMatrix();
        history = [];

        updateHistory();
        updateMatrixDisplay();
        refreshCanvas();

        message.textContent = "Polygone créé avec succès.";

    } catch (error) {

        alert(error.message);
    }
}

// Actualiser le graphique
function refreshCanvas() {

    drawCanvas(
        canvas,
        originalPoints,
        transformedPoints
    );
}

// Afficher les paramètres nécessaires
function updateParameters() {

    const type = transformationSelect.value;

    parameters.innerHTML = "";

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

// Récupérer la matrice de transformation
function getTransformationMatrix() {

    const type = transformationSelect.value;

    const kInput = document.getElementById("valueK");
    const aInput = document.getElementById("valueA");
    const bInput = document.getElementById("valueB");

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

// Appliquer une transformation
function applyTransformation() {

    if (originalPoints.length < 3) {

        alert("Veuillez d'abord créer un polygone.");
        return;
    }

    try {

        const transformation = getTransformationMatrix();

        // Composition : T2 × T1
        const newMatrix = multiplyMatrices(
            transformation.matrix,
            composedMatrix
        );

        const newPoints = applyMatrixToPoints(
            newMatrix,
            originalPoints
        );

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

// Afficher l'historique
function updateHistory() {

    historyList.innerHTML = "";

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

// Afficher la matrice composée
function updateMatrixDisplay() {

    matrixDisplay.innerHTML = "";

    const table = document.createElement("table");

    table.className = "matrix";

    composedMatrix.forEach(row => {

        const tr = document.createElement("tr");

        row.forEach(value => {

            const td = document.createElement("td");

            td.textContent = Number(value.toFixed(4));

            tr.appendChild(td);
        });

        table.appendChild(tr);
    });

    matrixDisplay.appendChild(table);
}

// Réinitialiser le polygone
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

// Événements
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

transformationSelect.addEventListener(
    "change",
    updateParameters
);

// Démarrage
addPoint(-2, -1);
addPoint(2, -1);
addPoint(0, 2);

updateParameters();
updateHistory();
updateMatrixDisplay();
initializePolygon();