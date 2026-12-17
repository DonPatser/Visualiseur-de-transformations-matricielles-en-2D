// ============================================================
// main.js : le chef d'orchestre du programme
// ============================================================
// Ce fichier fait le lien entre la page web (ce que l'utilisateur voit et clique),
// les calculs (matrices.js, transformations.js) et le dessin (canvas.js).
// Il lit ce que l'utilisateur tape, demande les calculs, puis demande de redessiner.
//
// Mots utiles pour comprendre ce fichier :
// - Une variable = une boîte qui garde une valeur. "const" = la valeur ne sera plus remplacée,
//   "let" = elle pourra changer plus tard.
// - Une fonction = un petit bloc de code qui fait une tâche précise.
// - Un tableau = une liste de valeurs rangées dans l'ordre. Un point s'écrit { x: 2, y: 3 }.
// - Le "HTML" est le texte qui décrit la page web (les boutons, les champs, les titres).
//   Chaque élément du HTML peut recevoir un nom, appelé "id", pour qu'on puisse le retrouver.
// - Un "événement" = une action de l'utilisateur, par exemple un clic sur un bouton.
// - Une "erreur" peut être déclenchée volontairement quand quelque chose ne va pas
//   (par exemple un champ vide). On les attrape ensuite pour prévenir l'utilisateur.


// ------------------------------------------------------------
// Les imports : on va chercher des outils dans les autres fichiers
// ------------------------------------------------------------

// On récupère trois fonctions de calcul sur les matrices.
// "import" = aller chercher quelque chose dans un autre fichier.
import {
    identityMatrix,         // renvoie la matrice qui ne change rien
    multiplyMatrices,       // multiplie deux matrices (pour combiner deux transformations)
    applyMatrixToPoints     // applique une matrice à tous les points d'un polygone
} from "./matrices.js";

// On récupère une fonction par transformation possible.
import {
    scaleX,         // étirer horizontalement
    scaleY,         // étirer verticalement
    translation,    // déplacer
    symmetryX,      // miroir par rapport à l'axe X
    symmetryY,      // miroir par rapport à l'axe Y
    rotation90,     // tourner de 90°
    rotation180,    // tourner de 180°
    rotation270,    // tourner de 270°
    homothety       // agrandir ou réduire
} from "./transformations.js";

// On récupère la fonction qui dessine.
import { drawCanvas } from "./canvas.js";


// ------------------------------------------------------------
// On retrouve les éléments de la page grâce à leur id
// ------------------------------------------------------------

// document = la page web entière. getElementById cherche l'élément qui porte cet id.
// On le fait une seule fois ici, au début, pour pouvoir les réutiliser partout ensuite.
const canvas = document.getElementById("canvas");                           // la zone de dessin
const pointsContainer = document.getElementById("pointsContainer");         // la zone où s'affichent les lignes de points
const transformationSelect = document.getElementById("transformation");     // le menu déroulant des transformations
const parameters = document.getElementById("parameters");                   // la zone des champs k, a, b
const historyList = document.getElementById("historyList");                 // la liste de l'historique
const matrixDisplay = document.getElementById("matrixDisplay");             // la zone où s'affiche la matrice
const message = document.getElementById("message");                         // le petit message sous le dessin


// ------------------------------------------------------------
// Les variables qui retiennent l'état du programme
// ------------------------------------------------------------

// Ces 4 variables sont la "mémoire" du programme. On utilise "let" car elles vont changer.
let originalPoints = [];                 // le polygone de départ : il ne change jamais ensuite
let transformedPoints = [];              // le polygone après les transformations
let composedMatrix = identityMatrix();   // la matrice qui résume toutes les transformations appliquées
let history = [];                        // la liste des noms des transformations, pour l'historique


// ------------------------------------------------------------
// Gestion des points saisis par l'utilisateur
// ------------------------------------------------------------

// Ajoute une ligne avec un nom (P1, P2...) et deux champs : x et y.
// x = 0 et y = 0 sont des valeurs par défaut, utilisées si on n'en donne pas d'autres.
function addPoint(x = 0, y = 0) {

    // Le numéro du nouveau sommet = le nombre de lignes déjà présentes + 1.
    const index = pointsContainer.children.length + 1;

    const row = document.createElement("div");   // on crée un nouveau bloc vide dans la page
    row.className = "point-row";                 // on lui donne une classe : elle sert à le mettre en forme

    // On écrit le contenu de ce bloc en HTML. Les guillemets spéciaux ` ` permettent
    // d'écrire sur plusieurs lignes, et ${...} insère la valeur d'une variable dans le texte.
    row.innerHTML = `
        <span>P${index}</span>
        <input type="number" step="any" class="point-x" value="${x}">
        <input type="number" step="any" class="point-y" value="${y}">
    `;

    pointsContainer.appendChild(row);   // on ajoute ce bloc dans la page
}   // fin de addPoint


// Retire la dernière ligne de point (mais on garde toujours au moins 3 points).
function removePoint() {

    // Si on a 3 lignes ou moins, on refuse : un polygone a au moins 3 sommets.
    if (pointsContainer.children.length <= 3) {
        alert("Un polygone doit contenir au moins trois points.");   // fenêtre d'avertissement
        return;   // on quitte la fonction sans rien supprimer
    }

    // On supprime le dernier élément de la liste.
    pointsContainer.removeChild(pointsContainer.lastElementChild);
}   // fin de removePoint


// Lit les champs de la page et renvoie les points sous forme de tableau.
function readPoints() {

    // On récupère toutes les lignes de points de la page.
    const rows = document.querySelectorAll(".point-row");

    const points = [];   // tableau vide qu'on va remplir

    // Pour chaque ligne trouvée :
    rows.forEach(row => {

        // On récupère les deux champs de cette ligne.
        const xInput = row.querySelector(".point-x");
        const yInput = row.querySelector(".point-y");

        // trim() enlève les espaces autour. Si le champ est vide, on déclenche une erreur.
        if (xInput.value.trim() === "" || yInput.value.trim() === "") {
            throw new Error("Veuillez compléter toutes les coordonnées.");
        }

        // Ce que l'utilisateur tape est du texte. Number() le transforme en vrai nombre.
        const x = Number(xInput.value);
        const y = Number(yInput.value);

        // Number.isFinite est faux si ce n'est pas un nombre valide (par exemple "abc").
        // Le "!" veut dire "pas", et "||" veut dire "ou".
        if (!Number.isFinite(x) || !Number.isFinite(y)) {
            throw new Error("Coordonnées invalides.");
        }

        points.push({ x, y });   // on ajoute le point { x, y } à la fin du tableau
    });   // fin du parcours des lignes

    // Vérification finale : il faut au moins 3 points.
    if (points.length < 3) {
        throw new Error("Un polygone doit contenir au moins trois points.");
    }

    return points;   // on renvoie le tableau de points
}   // fin de readPoints


// Crée le polygone de départ à partir des champs, et remet tout à zéro.
function initializePolygon() {

    // try / catch : on essaie d'exécuter le bloc "try".
    // Si une erreur est déclenchée à l'intérieur, on saute directement au bloc "catch".
    try {

        originalPoints = readPoints();   // on lit les points saisis

        // On fait une copie de chaque point avec { ...point }.
        // Sans copie, les deux tableaux partageraient les mêmes points
        // et modifier l'un modifierait l'autre.
        transformedPoints = originalPoints.map(point => ({ ...point }));

        composedMatrix = identityMatrix();   // on repart de la matrice qui ne change rien
        history = [];                        // on vide l'historique

        updateHistory();         // on met à jour l'affichage de l'historique
        updateMatrixDisplay();   // on met à jour l'affichage de la matrice
        refreshCanvas();         // on redessine

        message.textContent = "Polygone créé avec succès.";   // petit message de confirmation

    } catch (error) {

        alert(error.message);   // on affiche le message de l'erreur dans une fenêtre
    }
}   // fin de initializePolygon


// Redessine le repère avec les points actuels.
function refreshCanvas() {

    drawCanvas(
        canvas,             // la zone de dessin
        originalPoints,     // le polygone de départ
        transformedPoints   // le polygone transformé
    );
}   // fin de refreshCanvas


// ------------------------------------------------------------
// Les paramètres de chaque transformation
// ------------------------------------------------------------

// Affiche les bons champs selon la transformation choisie dans le menu.
function updateParameters() {

    const type = transformationSelect.value;   // la transformation choisie dans le menu

    parameters.innerHTML = "";   // on vide d'abord les anciens champs

    // Pour ces trois transformations, on demande un facteur k.
    // .includes(type) vérifie si type fait partie de cette liste.
    if (["scaleX", "scaleY", "homothety"].includes(type)) {

        parameters.innerHTML = `
            <label for="valueK">Facteur k</label>
            <input type="number" step="any" id="valueK" value="2">
        `;
    }

    // Pour la translation, on demande deux valeurs : a (horizontal) et b (vertical).
    if (type === "translation") {

        parameters.innerHTML = `
            <label for="valueA">Déplacement horizontal (a)</label>
            <input type="number" step="any" id="valueA" value="2">

            <label for="valueB">Déplacement vertical (b)</label>
            <input type="number" step="any" id="valueB" value="2">
        `;
    }
}   // fin de updateParameters


// Renvoie le nom et la matrice de la transformation choisie.
// Le "nom" sert pour l'historique, la "matrice" sert pour le calcul.
function getTransformationMatrix() {

    const type = transformationSelect.value;   // la transformation choisie

    // On cherche les champs k, a et b dans la page.
    // S'ils ne sont pas affichés, ils n'existent pas et la valeur est "null" (rien).
    const kInput = document.getElementById("valueK");
    const aInput = document.getElementById("valueA");
    const bInput = document.getElementById("valueB");

    // "condition ? si_vrai : si_faux" = une mini-question.
    // Si le champ existe, on lit sa valeur en nombre ; sinon on met 0.
    const k = kInput ? Number(kInput.value) : 0;
    const a = aInput ? Number(aInput.value) : 0;
    const b = bInput ? Number(bInput.value) : 0;

    // switch = on regarde la valeur de "type" et on va au "case" qui correspond.
    switch (type) {

        case "scaleX":

            // On refuse si le champ n'existe pas, s'il est vide, ou si ce n'est pas un vrai nombre.
            if (!kInput || kInput.value.trim() === "" || !Number.isFinite(k)) {
                throw new Error("Facteur k invalide.");
            }

            return {
                name: `Échelle horizontale (k=${k})`,   // le texte qui apparaîtra dans l'historique
                matrix: scaleX(k)                       // la matrice 3x3 de cette transformation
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

            // On vérifie les deux champs a et b.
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

        // Les cinq cas suivants n'ont pas de paramètre, donc rien à vérifier.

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

        // "default" = si aucun des cas ci-dessus ne correspond (ça ne devrait jamais arriver).
        default:

            throw new Error("Transformation inconnue.");
    }
}   // fin de getTransformationMatrix


// ------------------------------------------------------------
// Appliquer une transformation au polygone
// ------------------------------------------------------------

function applyTransformation() {

    // On vérifie qu'un polygone existe déjà avant de le transformer.
    if (originalPoints.length < 3) {

        alert("Veuillez d'abord créer un polygone.");
        return;   // on quitte la fonction
    }

    try {

        // On récupère le nom et la matrice de la transformation choisie.
        const transformation = getTransformationMatrix();

        // COMBINAISON : on multiplie la nouvelle matrice par l'ancienne.
        // La plus récente se place à GAUCHE : "T2 x T1" veut dire "d'abord T1, puis T2".
        // L'ordre compte : changer l'ordre donnerait un autre résultat.
        const newMatrix = multiplyMatrices(
            transformation.matrix,
            composedMatrix
        );

        // On applique cette matrice combinée au polygone ORIGINAL (pas au polygone déjà transformé).
        // Comme ça on n'accumule pas d'erreurs d'arrondi,
        // et la matrice affichée correspond exactement à ce qu'on voit.
        const newPoints = applyMatrixToPoints(
            newMatrix,
            originalPoints
        );

        // Tout s'est bien passé : on met à jour la mémoire du programme.
        composedMatrix = newMatrix;
        transformedPoints = newPoints;

        history.push(transformation.name);   // on ajoute le nom à la fin de l'historique

        updateHistory();         // on met à jour l'historique affiché
        updateMatrixDisplay();   // on met à jour la matrice affichée
        refreshCanvas();         // on redessine

        message.textContent = "Transformation appliquée avec succès.";

    } catch (error) {

        alert(error.message);   // par exemple : "Facteur k invalide."
    }
}   // fin de applyTransformation


// ------------------------------------------------------------
// Les affichages
// ------------------------------------------------------------

// Affiche la liste des transformations déjà appliquées.
function updateHistory() {

    historyList.innerHTML = "";   // on vide la liste

    // S'il n'y a encore rien dans l'historique, on affiche un texte par défaut.
    if (history.length === 0) {

        historyList.innerHTML =
            "<li>Aucune transformation appliquée.</li>";

        return;   // on s'arrête là
    }

    // Sinon on crée une ligne de liste pour chaque transformation.
    // "(item, index)" = le texte de la transformation et son numéro dans la liste (à partir de 0).
    history.forEach((item, index) => {

        const li = document.createElement("li");   // on crée une ligne de liste vide

        li.textContent = `${index + 1}. ${item}`;   // on écrit "1. Rotation..." (index + 1 car on compte à partir de 0)

        historyList.appendChild(li);   // on ajoute cette ligne dans la liste
    });
}   // fin de updateHistory


// Affiche la matrice composée sous forme d'un tableau 3x3.
function updateMatrixDisplay() {

    matrixDisplay.innerHTML = "";   // on vide l'ancien affichage

    const table = document.createElement("table");   // on crée un tableau vide

    table.className = "matrix";   // une classe pour le mettre en forme (avec des crochets)

    // Pour chaque ligne de la matrice :
    composedMatrix.forEach(row => {

        const tr = document.createElement("tr");   // on crée une ligne de tableau

        // Pour chaque nombre de cette ligne :
        row.forEach(value => {

            const td = document.createElement("td");   // on crée une case de tableau

            // toFixed(4) arrondit à 4 chiffres après la virgule (le résultat est du texte).
            // Number(...) le retransforme en nombre et enlève les zéros inutiles (2.0000 devient 2).
            td.textContent = Number(value.toFixed(4));

            tr.appendChild(td);   // on met la case dans la ligne
        });

        table.appendChild(tr);   // on met la ligne dans le tableau
    });

    matrixDisplay.appendChild(table);   // on affiche le tableau dans la page
}   // fin de updateMatrixDisplay


// ------------------------------------------------------------
// Remettre le polygone dans son état de départ
// ------------------------------------------------------------

function resetPolygon() {

    // Si aucun polygone n'a été créé, il n'y a rien à remettre à zéro.
    if (originalPoints.length === 0) return;

    // On repart d'une copie du polygone original.
    transformedPoints = originalPoints.map(point => ({ ...point }));

    composedMatrix = identityMatrix();   // on revient à la matrice qui ne change rien

    history = [];                        // on vide l'historique

    updateHistory();
    updateMatrixDisplay();
    refreshCanvas();

    message.textContent = "Polygone réinitialisé.";
}   // fin de resetPolygon


// ------------------------------------------------------------
// Les événements : on relie chaque bouton à sa fonction
// ------------------------------------------------------------

// addEventListener("click", fonction) = "quand on clique, exécute cette fonction".

// "() => addPoint()" est écrit ainsi pour ne pas transmettre les informations du clic
// à la place de la valeur x.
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

// "change" = quand l'utilisateur choisit une autre option dans le menu déroulant,
// on met à jour les champs affichés.
transformationSelect.addEventListener(
    "change",
    updateParameters
);


// ------------------------------------------------------------
// Démarrage : ce qui s'exécute dès l'ouverture de la page
// ------------------------------------------------------------

// On crée un triangle par défaut pour ne pas avoir un écran vide.
addPoint(-2, -1);
addPoint(2, -1);
addPoint(0, 2);

updateParameters();     // on affiche les champs de la première transformation du menu
updateHistory();        // on affiche "Aucune transformation appliquée."
updateMatrixDisplay();  // on affiche la matrice de départ (celle qui ne change rien)
initializePolygon();    // on lit les points et on dessine le triangle