// canvas.js : dessine le repère et les polygones (que de l'affichage)

// Fonction appelée à chaque fois qu'il faut redessiner
// On lui donne le canvas, les points originaux et les points transformés
export function drawCanvas(canvas, originalPoints, transformedPoints) {

    // ctx = le "pinceau" qui permet de dessiner dans le canvas
    const ctx = canvas.getContext("2d");

    const width = canvas.width;     // largeur du canvas en pixels
    const height = canvas.height;   // hauteur du canvas en pixels

    // On efface tout le canvas, sinon l'ancien dessin reste visible
    ctx.clearRect(0, 0, width, height);

    // Marge en pixels pour que la figure ne colle pas aux bords
    const margin = 65;

    // On met tous les points dans un seul tableau (original + transformé)
    // "..." recopie les éléments d'un tableau dans un autre
    const allPoints = [
        ...originalPoints,
        ...transformedPoints
    ];

    // Limites de départ du repère : de -5 à 5 dans les deux sens
    let maxX = 5;
    let minX = -5;
    let maxY = 5;
    let minY = -5;

    // Pour chaque point, on agrandit les limites si le point dépasse
    allPoints.forEach(point => {

        // +1 et -1 pour garder une petite marge autour du point
        maxX = Math.max(maxX, point.x + 1);   // garde le plus grand des deux
        minX = Math.min(minX, point.x - 1);   // garde le plus petit des deux

        maxY = Math.max(maxY, point.y + 1);
        minY = Math.min(minY, point.y - 1);

    });

    const rangeX = maxX - minX;   // largeur de la zone en unités maths
    const rangeY = maxY - minY;   // hauteur de la zone en unités maths

    // scale = combien de pixels pour 1 unité maths
    // On prend le plus petit pour que ça rentre en largeur ET en hauteur
    const scale = Math.min(
        (width - 2 * margin) / rangeX,
        (height - 2 * margin) / rangeY
    );

    // Position en pixels de l'origine (0,0) pour que la zone soit centrée
    const centerX = width / 2 - ((maxX + minX) / 2) * scale;
    const centerY = height / 2 + ((maxY + minY) / 2) * scale;

    // Choisit l'écart entre deux lignes de la grille (1, 2, 5, 10, 20...)
    // Sinon avec de grandes valeurs il y aurait des centaines de lignes
    function niceStep(range) {

        const rough = range / 12;   // on vise environ 12 lignes
        const power = Math.pow(10, Math.floor(Math.log10(rough)));   // puissance de 10 juste en dessous
        const ratio = rough / power;   // entre 1 et 10

        // on arrondit vers 1, 2, 5 ou 10 (fois la puissance de 10)
        if (ratio <= 1) return power;
        if (ratio <= 2) return 2 * power;
        if (ratio <= 5) return 5 * power;
        return 10 * power;

    }

    // Le pas final, au minimum 1 (pas de graduations en décimales)
    const step = Math.max(1, niceStep(Math.max(rangeX, rangeY)));

    // Transforme un point maths en position pixel dans le canvas
    function toCanvas(point) {

        return {
            x: centerX + point.x * scale,
            // y est inversé (moins) car dans le canvas l'axe y va vers le bas
            y: centerY - point.y * scale
        };

    }


    // ----- Grille -----
    ctx.strokeStyle = "#e5e7eb";   // couleur des lignes (gris clair)
    ctx.lineWidth = 1;             // épaisseur des lignes

    // Premier et dernier multiple du pas qui est dans la zone visible
    const startX = Math.ceil(minX / step) * step;
    const endX = Math.floor(maxX / step) * step;

    const startY = Math.ceil(minY / step) * step;
    const endY = Math.floor(maxY / step) * step;

    // Lignes verticales : une pour chaque valeur de x
    for (let x = startX; x <= endX; x += step) {

        const pos = toCanvas({ x, y: 0 });   // position pixel de cette valeur de x

        ctx.beginPath();            // on commence un nouveau tracé
        ctx.moveTo(pos.x, 0);       // on se place en haut du canvas
        ctx.lineTo(pos.x, height);  // on trace jusqu'en bas
        ctx.stroke();               // on dessine vraiment la ligne

    }

    // Lignes horizontales : une pour chaque valeur de y
    for (let y = startY; y <= endY; y += step) {

        const pos = toCanvas({ x: 0, y });

        ctx.beginPath();
        ctx.moveTo(0, pos.y);       // on se place à gauche
        ctx.lineTo(width, pos.y);   // on trace jusqu'à droite
        ctx.stroke();

    }


    // ----- Axes -----
    ctx.strokeStyle = "#111827";   // presque noir
    ctx.lineWidth = 2;             // plus épais que la grille

    // Position pixel de l'origine (0,0)
    const origin = toCanvas({ x: 0, y: 0 });

    // Axe horizontal (axe x)
    ctx.beginPath();
    ctx.moveTo(0, origin.y);
    ctx.lineTo(width, origin.y);
    ctx.stroke();

    // Axe vertical (axe y)
    ctx.beginPath();
    ctx.moveTo(origin.x, 0);
    ctx.lineTo(origin.x, height);
    ctx.stroke();


    // ----- Nombres sur les axes -----
    ctx.fillStyle = "#374151";   // couleur du texte (gris foncé)
    ctx.font = "12px Arial";     // taille et police

    ctx.textAlign = "center";    // texte centré sur sa position (pour l'axe x)

    for (let x = startX; x <= endX; x += step) {

        if (x === 0) continue;   // on saute le 0 (continue = passe au tour suivant)

        const pos = toCanvas({ x, y: 0 });

        // écrit le nombre juste sous l'axe x (17 px plus bas)
        ctx.fillText(x, pos.x, origin.y + 17);

    }

    ctx.textAlign = "right";   // texte aligné à droite (pour l'axe y)

    for (let y = startY; y <= endY; y += step) {

        if (y === 0) continue;

        const pos = toCanvas({ x: 0, y });

        // écrit le nombre à gauche de l'axe y (+4 pour le centrer en hauteur)
        ctx.fillText(y, origin.x - 8, pos.y + 4);

    }


    // Dessine un polygone
    // prefix = "P" pour l'original, "P'" pour le transformé
    function drawPolygon(points, color, fillColor, prefix) {

        if (points.length < 3) return;   // pas assez de points, on ne dessine rien

        ctx.beginPath();

        // Position pixel du premier sommet
        const first = toCanvas(points[0]);

        ctx.moveTo(first.x, first.y);   // on se place dessus

        // On relie les autres sommets dans l'ordre (i = 1 car le 0 est déjà fait)
        for (let i = 1; i < points.length; i++) {

            const position = toCanvas(points[i]);

            ctx.lineTo(position.x, position.y);   // trait jusqu'au sommet suivant

        }

        ctx.closePath();   // relie le dernier sommet au premier

        ctx.fillStyle = fillColor;   // couleur de l'intérieur (transparente)
        ctx.fill();                  // remplit le polygone

        ctx.strokeStyle = color;     // couleur du contour
        ctx.lineWidth = 3;           // épaisseur du contour

        ctx.stroke();                // dessine le contour


        // Pour chaque sommet : un petit rond + son nom
        points.forEach((point, index) => {

            const position = toCanvas(point);

            ctx.beginPath();

            // arc(x, y, rayon, angle début, angle fin) : un cercle complet de rayon 5 px
            ctx.arc(position.x, position.y, 5, 0, Math.PI * 2);

            ctx.fillStyle = color;

            ctx.fill();   // remplit le rond

            ctx.textAlign = "left";   // le texte commence à la position donnée
            ctx.fillStyle = color;    // texte de la même couleur que le polygone
            ctx.fillText(
                `${prefix}${index + 1}`,   // "P1", "P2"... (index commence à 0 donc +1)
                position.x + 9,            // décalé à droite du point
                position.y - 9             // et un peu au-dessus
            );

        });

    }


    // On dessine d'abord le polygone original en bleu
    drawPolygon(
        originalPoints,
        "#2563eb",                // contour bleu
        "rgba(37,99,235,0.12)",   // intérieur bleu très transparent
        "P"
    );


    // Puis le transformé en rouge, par-dessus
    drawPolygon(
        transformedPoints,
        "#ef4444",                // contour rouge
        "rgba(239,68,68,0.18)",   // intérieur rouge transparent
        "P'"
    );

}