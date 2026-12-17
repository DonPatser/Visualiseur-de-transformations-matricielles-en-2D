// ============================================================
// canvas.js : tout ce qui sert à DESSINER (le repère et les polygones)
// ============================================================
// Mots utiles pour comprendre ce fichier :
// - Le "canvas" est une zone rectangulaire de la page web dans laquelle on peut dessiner,
//   un peu comme une feuille blanche. On la mesure en pixels (les petits points de l'écran).
// - Le "ctx" (contexte) est le crayon : c'est lui qui trace les lignes, les cercles, le texte.
// - Une fonction = un petit bloc de code qui fait une tâche précise.
// - Une variable = une boîte qui garde une valeur. "const" = la valeur ne changera plus,
//   "let" = la valeur pourra changer plus tard.
// - Un tableau = une liste de valeurs rangées dans l'ordre. Un point s'écrit { x: 2, y: 3 }.
// - Une boucle "for" = répète un bloc de code plusieurs fois.
// - Ce fichier ne fait aucun calcul de transformation : il reçoit les points déjà calculés
//   et les affiche seulement.
// - Attention : en mathématiques l'axe y monte vers le HAUT, mais dans un canvas il descend
//   vers le BAS. On corrigera cette différence plus bas.


// ------------------------------------------------------------
// La fonction principale : elle redessine tout le repère
// ------------------------------------------------------------

// On l'appelle à chaque fois qu'il faut redessiner l'écran.
// On lui donne 3 choses : la zone de dessin, les points d'origine et les points transformés.
// "export" = on la rend utilisable dans un autre fichier (main.js).
export function drawCanvas(canvas, originalPoints, transformedPoints) {

    // On récupère le "crayon" (ctx) de la zone de dessin. "2d" = on dessine à plat.
    const ctx = canvas.getContext("2d");

    const width = canvas.width;     // largeur de la zone de dessin, en pixels
    const height = canvas.height;   // hauteur de la zone de dessin, en pixels

    // On efface tout le canvas, du coin en haut à gauche (0, 0) jusqu'au coin opposé.
    // Sans ça, les anciens dessins resteraient visibles sous les nouveaux.
    ctx.clearRect(0, 0, width, height);

    // Marge en pixels, pour que le dessin ne touche pas le bord de la zone.
    const margin = 65;


    // ----------------------------------------------------------
    // Étape 1 : décider quelle partie du plan on affiche
    // ----------------------------------------------------------

    // On regroupe tous les points (ceux d'origine et ceux transformés) dans un seul tableau,
    // pour être sûr qu'ils seront tous visibles à l'écran.
    // Les "..." recopient le contenu d'un tableau à l'intérieur d'un autre.
    const allPoints = [
        ...originalPoints,
        ...transformedPoints
    ];

    // Limites de départ du repère : de -5 à +5 horizontalement et verticalement.
    let maxX = 5;    // le x le plus grand qu'on affiche
    let minX = -5;   // le x le plus petit qu'on affiche
    let maxY = 5;    // le y le plus grand qu'on affiche
    let minY = -5;   // le y le plus petit qu'on affiche

    // Pour chaque point, on regarde s'il dépasse les limites actuelles.
    // "point => { ... }" se lit : "pour chaque point, fais ce qui est entre accolades".
    allPoints.forEach(point => {

        // Math.max garde le plus grand des deux nombres.
        // On ajoute 1 pour garder une petite marge autour du point.
        maxX = Math.max(maxX, point.x + 1);
        // Math.min garde le plus petit des deux nombres.
        minX = Math.min(minX, point.x - 1);

        // Même chose pour la hauteur (y).
        maxY = Math.max(maxY, point.y + 1);
        minY = Math.min(minY, point.y - 1);

    });   // fin du parcours des points

    const rangeX = maxX - minX;   // largeur de la zone affichée, en unités mathématiques
    const rangeY = maxY - minY;   // hauteur de la zone affichée, en unités mathématiques

    // scale = le nombre de pixels pour 1 unité mathématique.
    // On calcule la valeur qui permet de tout faire rentrer en largeur, puis en hauteur,
    // et Math.min garde la plus petite pour que ça rentre dans les deux sens.
    const scale = Math.min(
        (width - 2 * margin) / rangeX,
        (height - 2 * margin) / rangeY
    );

    // Position en pixels du point (0, 0) du repère (l'origine),
    // calculée pour que la zone affichée soit centrée dans le canvas.
    const centerX = width / 2 - ((maxX + minX) / 2) * scale;
    const centerY = height / 2 + ((maxY + minY) / 2) * scale;


    // ----------------------------------------------------------
    // Étape 2 : choisir l'espacement des lignes de la grille
    // ----------------------------------------------------------

    // Cette petite fonction choisit un écart "propre" entre deux lignes : 1, 2, 5, 10, 20, 50...
    // Si les valeurs sont grandes (par exemple 1000), une ligne par unité ferait des
    // centaines de lignes serrées et illisibles.
    function niceStep(range) {

        // On vise environ 12 lignes sur toute la largeur.
        const rough = range / 12;
        // Math.log10 donne le nombre de zéros d'un nombre. Cette ligne trouve la puissance
        // de 10 juste en dessous (1, 10, 100...).
        const power = Math.pow(10, Math.floor(Math.log10(rough)));
        // ratio = combien de fois cette puissance de 10 rentre dans l'écart voulu (entre 1 et 10).
        const ratio = rough / power;

        // On arrondit vers une valeur "jolie" : 1, 2, 5 ou 10 (multipliée par la puissance de 10).
        // "return" arrête la fonction et renvoie la valeur choisie.
        if (ratio <= 1) return power;
        if (ratio <= 2) return 2 * power;
        if (ratio <= 5) return 5 * power;
        return 10 * power;

    }   // fin de la fonction niceStep

    // Écart final entre deux lignes. On prend la plus grande des deux dimensions,
    // et Math.max assure un écart d'au moins 1 (pas de graduations en décimales).
    const step = Math.max(1, niceStep(Math.max(rangeX, rangeY)));


    // ----------------------------------------------------------
    // Étape 3 : convertir un point mathématique en position à l'écran
    // ----------------------------------------------------------

    // Cette fonction prend un point { x, y } du repère mathématique
    // et renvoie sa position en pixels dans le canvas.
    function toCanvas(point) {

        return {
            // Horizontalement : on part de l'origine et on avance de x * scale pixels.
            x: centerX + point.x * scale,
            // Verticalement : on SOUSTRAIT, car dans le canvas l'axe y descend vers le bas
            // alors qu'en mathématiques il monte vers le haut.
            y: centerY - point.y * scale
        };

    }   // fin de la fonction toCanvas


    // ----------------------------------------------------------
    // Étape 4 : dessiner la grille
    // ----------------------------------------------------------

    ctx.strokeStyle = "#e5e7eb";   // couleur des traits : gris très clair
    ctx.lineWidth = 1;             // épaisseur des traits : 1 pixel

    // Premier et dernier multiple de l'écart qui est dans la zone visible.
    // Math.ceil arrondit vers le haut, Math.floor vers le bas.
    const startX = Math.ceil(minX / step) * step;
    const endX = Math.floor(maxX / step) * step;

    const startY = Math.ceil(minY / step) * step;
    const endY = Math.floor(maxY / step) * step;

    // Lignes verticales : une pour chaque valeur de x, de startX à endX, par pas de "step".
    // "x += step" veut dire : à chaque tour, on ajoute step à x.
    for (let x = startX; x <= endX; x += step) {

        // Position en pixels de cette valeur de x (on met y à 0, il ne sert pas ici).
        const pos = toCanvas({ x, y: 0 });

        ctx.beginPath();            // on commence un nouveau tracé
        ctx.moveTo(pos.x, 0);       // on place le crayon en haut du canvas
        ctx.lineTo(pos.x, height);  // on trace une ligne jusqu'en bas
        ctx.stroke();               // on dessine vraiment la ligne

    }   // fin des lignes verticales

    // Lignes horizontales : une pour chaque valeur de y.
    for (let y = startY; y <= endY; y += step) {

        // Position en pixels de cette valeur de y.
        const pos = toCanvas({ x: 0, y });

        ctx.beginPath();            // nouveau tracé
        ctx.moveTo(0, pos.y);       // on place le crayon tout à gauche
        ctx.lineTo(width, pos.y);   // on trace une ligne jusqu'à droite
        ctx.stroke();               // on dessine la ligne

    }   // fin des lignes horizontales


    // ----------------------------------------------------------
    // Étape 5 : dessiner les deux axes (les lignes principales)
    // ----------------------------------------------------------

    ctx.strokeStyle = "#111827";   // couleur : presque noir
    ctx.lineWidth = 2;             // plus épais que la grille

    // Position en pixels du point (0, 0).
    const origin = toCanvas({ x: 0, y: 0 });

    // Axe horizontal (l'axe des x) : une ligne de gauche à droite à la hauteur de l'origine.
    ctx.beginPath();
    ctx.moveTo(0, origin.y);
    ctx.lineTo(width, origin.y);
    ctx.stroke();

    // Axe vertical (l'axe des y) : une ligne de haut en bas à l'abscisse de l'origine.
    ctx.beginPath();
    ctx.moveTo(origin.x, 0);
    ctx.lineTo(origin.x, height);
    ctx.stroke();


    // ----------------------------------------------------------
    // Étape 6 : écrire les nombres le long des axes
    // ----------------------------------------------------------

    ctx.fillStyle = "#374151";   // couleur du texte : gris foncé
    ctx.font = "12px Arial";     // taille et police du texte

    ctx.textAlign = "center";    // le texte sera centré sur la position donnée

    // Nombres de l'axe horizontal, un par ligne verticale.
    for (let x = startX; x <= endX; x += step) {

        // "continue" = on saute ce tour de boucle. On n'écrit pas le 0 (c'est l'origine).
        if (x === 0) continue;

        const pos = toCanvas({ x, y: 0 });

        // On écrit le nombre sous l'axe (17 pixels plus bas).
        ctx.fillText(x, pos.x, origin.y + 17);

    }   // fin des nombres horizontaux

    ctx.textAlign = "right";   // pour l'axe vertical, le texte est collé à droite de sa position

    // Nombres de l'axe vertical, un par ligne horizontale.
    for (let y = startY; y <= endY; y += step) {

        if (y === 0) continue;   // on saute le 0

        const pos = toCanvas({ x: 0, y });

        // On écrit le nombre à gauche de l'axe (8 pixels de décalage).
        // Le +4 le descend un peu pour qu'il soit centré sur la ligne.
        ctx.fillText(y, origin.x - 8, pos.y + 4);

    }   // fin des nombres verticaux


    // ----------------------------------------------------------
    // Étape 7 : une fonction qui dessine un polygone
    // ----------------------------------------------------------

    // On lui donne : la liste des points, la couleur du contour,
    // la couleur de l'intérieur, et le préfixe des noms (P pour l'original, P' pour le transformé).
    function drawPolygon(points, color, fillColor, prefix) {

        // Un polygone a au moins 3 côtés : en dessous, on ne dessine rien et on s'arrête.
        if (points.length < 3) return;

        ctx.beginPath();   // on commence un nouveau tracé

        // Position en pixels du premier sommet.
        const first = toCanvas(points[0]);

        ctx.moveTo(first.x, first.y);   // on place le crayon sur ce premier sommet

        // On relie les sommets suivants, dans l'ordre.
        // On commence à i = 1 parce que le sommet 0 est déjà fait.
        for (let i = 1; i < points.length; i++) {

            // Position en pixels du sommet numéro i.
            const position = toCanvas(points[i]);

            // On trace un trait droit jusqu'à ce sommet.
            ctx.lineTo(position.x, position.y);

        }   // fin de la liaison des sommets

        ctx.closePath();   // on relie le dernier sommet au premier pour fermer la forme

        ctx.fillStyle = fillColor;   // couleur de l'intérieur
        ctx.fill();                  // on colorie l'intérieur

        ctx.strokeStyle = color;     // couleur du contour
        ctx.lineWidth = 3;           // épaisseur du contour

        ctx.stroke();                // on dessine le contour


        // Pour chaque sommet, on dessine un petit rond et son nom.
        // "(point, index)" = le sommet lui-même et son numéro dans la liste (à partir de 0).
        points.forEach((point, index) => {

            const position = toCanvas(point);   // position en pixels de ce sommet

            ctx.beginPath();   // nouveau tracé

            // On trace un cercle : arc(centre x, centre y, rayon, angle de départ, angle de fin).
            // Math.PI * 2 = un tour complet. Le rayon est de 5 pixels.
            ctx.arc(position.x, position.y, 5, 0, Math.PI * 2);

            ctx.fillStyle = color;   // le rond a la couleur du polygone

            ctx.fill();   // on colorie le rond

            ctx.textAlign = "left";   // le texte commence à la position donnée
            ctx.fillStyle = color;    // le texte a la même couleur que le polygone
            ctx.fillText(
                `${prefix}${index + 1}`,   // le nom : "P1", "P2"... (index + 1 car on compte à partir de 0)
                position.x + 9,            // décalé de 9 pixels vers la droite
                position.y - 9             // et de 9 pixels vers le haut
            );

        });   // fin du dessin des sommets

    }   // fin de la fonction drawPolygon


    // ----------------------------------------------------------
    // Étape 8 : dessiner les deux polygones
    // ----------------------------------------------------------

    // D'abord le polygone d'origine, en bleu.
    drawPolygon(
        originalPoints,
        "#2563eb",                // couleur du contour : bleu
        "rgba(37,99,235,0.12)",   // couleur de l'intérieur : bleu très transparent
        "P"                       // les sommets s'appellent P1, P2, P3...
    );


    // Ensuite le polygone transformé, en rouge, par-dessus le premier.
    drawPolygon(
        transformedPoints,
        "#ef4444",                // couleur du contour : rouge
        "rgba(239,68,68,0.18)",   // couleur de l'intérieur : rouge transparent
        "P'"                      // les sommets s'appellent P'1, P'2, P'3...
    );

}   // fin de la fonction drawCanvas