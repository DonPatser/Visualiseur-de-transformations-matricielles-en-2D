// ============================================================
// canvas.js : s'occupe uniquement du DESSIN (repère + polygones)
// Il ne fait aucun calcul de transformation, il reçoit juste les points
// déjà calculés et les affiche.
// ============================================================

export function drawCanvas(canvas, originalPoints, transformedPoints) {

    const ctx = canvas.getContext("2d");   // "pinceau" pour dessiner

    const width = canvas.width;
    const height = canvas.height;

    // on efface tout avant de redessiner, sinon les anciens dessins restent
    ctx.clearRect(0, 0, width, height);

    const margin = 65;   // marge en pixels pour que rien ne touche le bord

    // ---------- 1. Trouver la zone du plan à afficher ----------
    // On regroupe tous les points (originaux + transformés) pour être sûr
    // que les deux polygones restent visibles après une transformation.
    const allPoints = [
        ...originalPoints,
        ...transformedPoints
    ];

    // Par défaut le repère va au moins de -5 à 5
    let maxX = 5;
    let minX = -5;
    let maxY = 5;
    let minY = -5;

    // Si un point dépasse, on agrandit la zone (avec 1 unité de marge en plus)
    allPoints.forEach(point => {

        maxX = Math.max(maxX, point.x + 1);
        minX = Math.min(minX, point.x - 1);

        maxY = Math.max(maxY, point.y + 1);
        minY = Math.min(minY, point.y - 1);

    });

    const rangeX = maxX - minX;   // largeur de la zone en unités mathématiques
    const rangeY = maxY - minY;   // hauteur de la zone

    // scale = nombre de pixels pour 1 unité mathématique.
    // On prend le plus petit des deux pour que tout rentre en largeur ET en hauteur.
    const scale = Math.min(
        (width - 2 * margin) / rangeX,
        (height - 2 * margin) / rangeY
    );

    // Position de l'origine (0,0) en pixels, pour que le milieu de la zone
    // soit au milieu du canvas
    const centerX = width / 2 - ((maxX + minX) / 2) * scale;
    const centerY = height / 2 + ((maxY + minY) / 2) * scale;

    // ---------- 2. Choisir l'espacement de la grille ----------
    // Si les valeurs sont très grandes (ex : 1000), une ligne par unité
    // serait illisible. On choisit donc un pas "propre" : 1, 2, 5, 10, 20, 50...
    function niceStep(range) {

        const rough = range / 12;   // on vise environ 12 graduations
        const power = Math.pow(10, Math.floor(Math.log10(rough)));   // puissance de 10 en dessous
        const ratio = rough / power;

        if (ratio <= 1) return power;
        if (ratio <= 2) return 2 * power;
        if (ratio <= 5) return 5 * power;
        return 10 * power;

    }

    const step = Math.max(1, niceStep(Math.max(rangeX, rangeY)));

    // ---------- 3. Conversion maths -> pixels ----------
    // Attention : dans un canvas l'axe y va vers le BAS, alors qu'en maths
    // il va vers le HAUT. C'est pour ça qu'on fait "centerY - y * scale".
    function toCanvas(point) {

        return {
            x: centerX + point.x * scale,
            y: centerY - point.y * scale
        };

    }


    // ---------- 4. Grille ----------
    ctx.strokeStyle = "#e5e7eb";   // gris clair
    ctx.lineWidth = 1;

    // premier et dernier multiple du pas qui rentre dans la zone
    const startX = Math.ceil(minX / step) * step;
    const endX = Math.floor(maxX / step) * step;

    const startY = Math.ceil(minY / step) * step;
    const endY = Math.floor(maxY / step) * step;

    // lignes verticales
    for (let x = startX; x <= endX; x += step) {

        const pos = toCanvas({ x, y: 0 });

        ctx.beginPath();
        ctx.moveTo(pos.x, 0);
        ctx.lineTo(pos.x, height);
        ctx.stroke();

    }

    // lignes horizontales
    for (let y = startY; y <= endY; y += step) {

        const pos = toCanvas({ x: 0, y });

        ctx.beginPath();
        ctx.moveTo(0, pos.y);
        ctx.lineTo(width, pos.y);
        ctx.stroke();

    }


    // ---------- 5. Axes (plus épais et plus foncés que la grille) ----------
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 2;

    const origin = toCanvas({ x: 0, y: 0 });

    // axe x
    ctx.beginPath();
    ctx.moveTo(0, origin.y);
    ctx.lineTo(width, origin.y);
    ctx.stroke();

    // axe y
    ctx.beginPath();
    ctx.moveTo(origin.x, 0);
    ctx.lineTo(origin.x, height);
    ctx.stroke();


    // ---------- 6. Graduations (les nombres sur les axes) ----------
    ctx.fillStyle = "#374151";
    ctx.font = "12px Arial";

    ctx.textAlign = "center";

    for (let x = startX; x <= endX; x += step) {

        if (x === 0) continue;   // on n'écrit pas le 0 (c'est l'origine)

        const pos = toCanvas({ x, y: 0 });

        ctx.fillText(x, pos.x, origin.y + 17);   // sous l'axe x

    }

    ctx.textAlign = "right";

    for (let y = startY; y <= endY; y += step) {

        if (y === 0) continue;

        const pos = toCanvas({ x: 0, y });

        ctx.fillText(y, origin.x - 8, pos.y + 4);   // à gauche de l'axe y

    }


    // ---------- 7. Dessin d'un polygone ----------
    // prefix = "P" pour l'original et "P'" pour le transformé (étiquettes des sommets)
    function drawPolygon(points, color, fillColor, prefix) {

        if (points.length < 3) return;   // il faut au moins 3 points

        ctx.beginPath();

        // on se place sur le 1er sommet puis on relie les suivants dans l'ordre de saisie
        const first = toCanvas(points[0]);

        ctx.moveTo(first.x, first.y);

        for (let i = 1; i < points.length; i++) {

            const position = toCanvas(points[i]);

            ctx.lineTo(position.x, position.y);

        }

        ctx.closePath();   // on relie le dernier sommet au premier

        // intérieur du polygone (couleur transparente)
        ctx.fillStyle = fillColor;
        ctx.fill();

        // contour
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;

        ctx.stroke();


        // un rond + une étiquette (P1, P2...) sur chaque sommet
        points.forEach((point, index) => {

            const position = toCanvas(point);

            ctx.beginPath();

            ctx.arc(position.x, position.y, 5, 0, Math.PI * 2);   // cercle de rayon 5 px

            ctx.fillStyle = color;

            ctx.fill();

            ctx.textAlign = "left";
            ctx.fillStyle = color;
            ctx.fillText(
                `${prefix}${index + 1}`,   // +1 parce que l'index commence à 0
                position.x + 9,
                position.y - 9
            );

        });

    }


    // Polygone original en bleu
    drawPolygon(
        originalPoints,
        "#2563eb",
        "rgba(37,99,235,0.12)",
        "P"
    );


    // Polygone transformé en rouge (dessiné après, donc par-dessus)
    drawPolygon(
        transformedPoints,
        "#ef4444",
        "rgba(239,68,68,0.18)",
        "P'"
    );

}