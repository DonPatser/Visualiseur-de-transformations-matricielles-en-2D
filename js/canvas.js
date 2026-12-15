export function drawCanvas(canvas, originalPoints, transformedPoints) {

    const ctx = canvas.getContext("2d");

    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    const margin = 65;

    // Déterminer les limites des coordonnées
    const allPoints = [
        ...originalPoints,
        ...transformedPoints
    ];

    let maxX = 5;
    let minX = -5;
    let maxY = 5;
    let minY = -5;

    allPoints.forEach(point => {

        maxX = Math.max(maxX, point.x + 1);
        minX = Math.min(minX, point.x - 1);

        maxY = Math.max(maxY, point.y + 1);
        minY = Math.min(minY, point.y - 1);

    });

    const rangeX = maxX - minX;
    const rangeY = maxY - minY;

    const scale = Math.min(
        (width - 2 * margin) / rangeX,
        (height - 2 * margin) / rangeY
    );

    const centerX = width / 2 - ((maxX + minX) / 2) * scale;
    const centerY = height / 2 + ((maxY + minY) / 2) * scale;

    // Conversion des coordonnées mathématiques en pixels
    function toCanvas(point) {

        return {
            x: centerX + point.x * scale,
            y: centerY - point.y * scale
        };

    }


    // Dessiner la grille
    ctx.strokeStyle = "#e5e7eb";
    ctx.lineWidth = 1;

    const startX = Math.floor(minX);
    const endX = Math.ceil(maxX);

    const startY = Math.floor(minY);
    const endY = Math.ceil(maxY);

    for (let x = startX; x <= endX; x++) {

        const pos = toCanvas({ x, y: 0 });

        ctx.beginPath();
        ctx.moveTo(pos.x, 0);
        ctx.lineTo(pos.x, height);
        ctx.stroke();

    }

    for (let y = startY; y <= endY; y++) {

        const pos = toCanvas({ x: 0, y });

        ctx.beginPath();
        ctx.moveTo(0, pos.y);
        ctx.lineTo(width, pos.y);
        ctx.stroke();

    }


    // Dessiner les axes
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 2;

    const origin = toCanvas({ x: 0, y: 0 });

    ctx.beginPath();
    ctx.moveTo(0, origin.y);
    ctx.lineTo(width, origin.y);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(origin.x, 0);
    ctx.lineTo(origin.x, height);
    ctx.stroke();


    // Graduation et nombres
    ctx.fillStyle = "#374151";
    ctx.font = "12px Arial";

    ctx.textAlign = "center";

    for (let x = startX; x <= endX; x++) {

        if (x === 0) continue;

        const pos = toCanvas({ x, y: 0 });

        ctx.fillText(x, pos.x, origin.y + 17);

    }

    ctx.textAlign = "right";

    for (let y = startY; y <= endY; y++) {

        if (y === 0) continue;

        const pos = toCanvas({ x: 0, y });

        ctx.fillText(y, origin.x - 8, pos.y + 4);

    }


    // Dessiner un polygone
    function drawPolygon(points, color, fillColor) {

        if (points.length < 3) return;

        ctx.beginPath();

        const first = toCanvas(points[0]);

        ctx.moveTo(first.x, first.y);

        for (let i = 1; i < points.length; i++) {

            const position = toCanvas(points[i]);

            ctx.lineTo(position.x, position.y);

        }

        ctx.closePath();

        ctx.fillStyle = fillColor;
        ctx.fill();

        ctx.strokeStyle = color;
        ctx.lineWidth = 3;

        ctx.stroke();


        // Afficher les sommets
        points.forEach((point, index) => {

            const position = toCanvas(point);

            ctx.beginPath();

            ctx.arc(position.x, position.y, 5, 0, Math.PI * 2);

            ctx.fillStyle = color;

            ctx.fill();

            ctx.fillText(
                `P${index + 1}`,
                position.x + 9,
                position.y - 9
            );

        });

    }


    // Polygone original
    drawPolygon(
        originalPoints,
        "#2563eb",
        "rgba(37,99,235,0.12)"
    );


    // Polygone transformé
    drawPolygon(
        transformedPoints,
        "#ef4444",
        "rgba(239,68,68,0.18)"
    );

}