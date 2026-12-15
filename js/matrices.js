// ============================================================
// matrices.js : tout le calcul matriciel (la "logique métier")
// Ici on ne touche ni au HTML ni au canvas, que des maths.
// ============================================================

// Matrice identité 3x3
// C'est l'élément neutre : M x I = M. On s'en sert comme point de départ
// quand aucune transformation n'a encore été appliquée.
export function identityMatrix() {

    return [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1]
    ];

}


// Multiplication de deux matrices 3x3 : result = A x B
// Formule du cours : result[i][j] = somme sur k de A[i][k] * B[k][j]
// (on prend la ligne i de A et la colonne j de B, et on fait le produit scalaire)
// L'ordre est important : A x B n'est pas égal à B x A en général.
export function multiplyMatrices(A, B) {

    // on part d'une matrice remplie de zéros, on va additionner dedans
    const result = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0]
    ];

    for (let i = 0; i < 3; i++) {          // i = numéro de ligne

        for (let j = 0; j < 3; j++) {      // j = numéro de colonne

            for (let k = 0; k < 3; k++) {  // k = on additionne les 3 produits

                result[i][j] += A[i][k] * B[k][j];

            }

        }

    }

    return result;

}


// Multiplication matrice x vecteur colonne (3x3 fois 3x1)
// Même principe que juste au-dessus, mais avec une seule colonne :
// result[i] = somme sur j de matrix[i][j] * vector[j]
export function multiplyMatrixVector(matrix, vector) {

    const result = [0, 0, 0];

    for (let i = 0; i < 3; i++) {

        for (let j = 0; j < 3; j++) {

            result[i] += matrix[i][j] * vector[j];

        }

    }

    return result;

}


// Applique une matrice à tous les points du polygone
// Chaque point (x, y) devient le vecteur colonne (x, y, 1) : ce sont les
// coordonnées homogènes. Le "1" en bas permet de faire la translation avec
// une multiplication de matrices (sans lui, ce ne serait pas possible).
export function applyMatrixToPoints(matrix, points) {

    return points.map(point => {

        // point sous forme de vecteur colonne homogène
        const vector = [
            point.x,
            point.y,
            1
        ];

        const result = multiplyMatrixVector(matrix, vector);

        // On divise par la 3e composante pour revenir en 2D.
        // Avec nos transformations elle vaut toujours 1, donc ça ne change rien,
        // mais c'est la façon correcte de repasser des coordonnées homogènes au plan.
        return {
            x: result[0] / result[2],
            y: result[1] / result[2]
        };

    });

}