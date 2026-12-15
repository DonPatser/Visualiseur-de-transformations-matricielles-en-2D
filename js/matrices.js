// matrices.js : tout le calcul matriciel, sans HTML ni dessin

// Fonction qui renvoie la matrice identité 3x3
// "export" = on pourra l'importer dans un autre fichier
export function identityMatrix() {

    // La matrice identité : des 1 sur la diagonale, des 0 ailleurs
    // Elle ne change rien quand on multiplie (M x I = M)
    return [
        [1, 0, 0],   // ligne 1
        [0, 1, 0],   // ligne 2
        [0, 0, 1]    // ligne 3
    ];

}


// Multiplie deux matrices 3x3 : A x B
export function multiplyMatrices(A, B) {

    // On crée la matrice résultat remplie de 0 (on va additionner dedans)
    const result = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0]
    ];

    // i parcourt les lignes du résultat (0, 1, 2)
    for (let i = 0; i < 3; i++) {

        // j parcourt les colonnes du résultat (0, 1, 2)
        for (let j = 0; j < 3; j++) {

            // k parcourt les 3 produits à additionner pour une case
            for (let k = 0; k < 3; k++) {

                // formule du cours : ligne i de A fois colonne j de B
                // le += additionne les 3 produits dans la case [i][j]
                result[i][j] += A[i][k] * B[k][j];

            }

        }

    }

    // on renvoie la matrice calculée
    return result;

}


// Multiplie une matrice 3x3 par un vecteur colonne de 3 valeurs
export function multiplyMatrixVector(matrix, vector) {

    // vecteur résultat avec 3 cases à 0
    const result = [0, 0, 0];

    // i = chaque ligne de la matrice
    for (let i = 0; i < 3; i++) {

        // j = chaque colonne de la matrice (et chaque valeur du vecteur)
        for (let j = 0; j < 3; j++) {

            // produit scalaire de la ligne i avec le vecteur
            result[i] += matrix[i][j] * vector[j];

        }

    }

    // on renvoie le nouveau vecteur
    return result;

}


// Applique une matrice à tous les points d'un polygone
export function applyMatrixToPoints(matrix, points) {

    // .map() fait une fonction sur chaque point et renvoie un nouveau tableau
    return points.map(point => {

        // On transforme le point {x, y} en vecteur colonne homogène (x, y, 1)
        // Le 1 sert pour que la translation marche avec une multiplication
        const vector = [
            point.x,
            point.y,
            1
        ];

        // matrice x vecteur = nouveau vecteur
        const result = multiplyMatrixVector(matrix, vector);

        // On repasse en 2D : on prend x et y, divisés par la 3e valeur
        // (ici elle vaut toujours 1, donc ça ne change rien en pratique)
        return {
            x: result[0] / result[2],
            y: result[1] / result[2]
        };

    });

}