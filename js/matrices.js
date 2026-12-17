// ============================================================
// matrices.js : tous les calculs avec des matrices
// ============================================================
// Mots utiles pour comprendre ce fichier :
// - Une matrice = un tableau de nombres rangés en lignes et en colonnes.
//   Ici, toutes les matrices ont 3 lignes et 3 colonnes (matrice 3x3).
// - Une fonction = un petit bloc de code qui fait une tâche précise.
//   On lui donne des valeurs (les "paramètres") et elle renvoie un résultat.
// - "export" devant une fonction = on la rend utilisable dans les autres fichiers.
// - Ce fichier ne dessine rien et ne touche pas à la page web : il calcule seulement.


// ------------------------------------------------------------
// 1) La matrice identité
// ------------------------------------------------------------

// On crée une fonction nommée identityMatrix. Elle n'a pas de paramètre (parenthèses vides).
export function identityMatrix() {

    // "return" = la fonction s'arrête et renvoie ce résultat à celui qui l'a appelée.
    // La matrice identité a des 1 sur la diagonale et des 0 ailleurs.
    // Elle ne change rien quand on multiplie, comme multiplier un nombre par 1.
    // [ ... ] = un tableau (une liste de valeurs). Ici, un tableau de 3 lignes
    // et chaque ligne est elle-même un tableau de 3 nombres.
    return [
        [1, 0, 0],   // ligne 1 de la matrice
        [0, 1, 0],   // ligne 2 de la matrice
        [0, 0, 1]    // ligne 3 de la matrice
    ];

}   // fin de la fonction identityMatrix


// ------------------------------------------------------------
// 2) Multiplication de deux matrices
// ------------------------------------------------------------

// Fonction qui multiplie la matrice A par la matrice B.
// A et B sont les deux "paramètres" : les deux matrices qu'on donne à la fonction.
export function multiplyMatrices(A, B) {

    // On crée la matrice qui contiendra le résultat.
    // "const" = une variable (une boîte qui garde une valeur) qui ne sera plus remplacée.
    // On la remplit de 0 au départ car on va additionner des valeurs dedans.
    const result = [
        [0, 0, 0],   // ligne 1 du résultat
        [0, 0, 0],   // ligne 2 du résultat
        [0, 0, 0]    // ligne 3 du résultat
    ];

    // Boucle "for" = répète un bloc de code plusieurs fois.
    // Ici i prend les valeurs 0, puis 1, puis 2 (en informatique, on compte à partir de 0).
    // i représente le numéro de ligne du résultat.
    for (let i = 0; i < 3; i++) {

        // Même principe : j prend les valeurs 0, 1, 2. j représente le numéro de colonne.
        for (let j = 0; j < 3; j++) {

            // Troisième boucle : k prend aussi les valeurs 0, 1, 2.
            // Elle sert à additionner les 3 petits produits qui forment une case du résultat.
            for (let k = 0; k < 3; k++) {

                // Règle de la multiplication de matrices :
                // on multiplie la case [i][k] de A par la case [k][j] de B,
                // et on ajoute (+=) ce produit à ce qu'il y a déjà dans la case [i][j] du résultat.
                // A[i][k] veut dire "case de la ligne i et de la colonne k de A".
                result[i][j] += A[i][k] * B[k][j];

            }   // fin de la boucle sur k

        }   // fin de la boucle sur j

    }   // fin de la boucle sur i

    // On renvoie la matrice résultat à celui qui a appelé la fonction.
    return result;

}   // fin de la fonction multiplyMatrices


// ------------------------------------------------------------
// 3) Multiplication d'une matrice par un vecteur
// ------------------------------------------------------------

// Un vecteur ici = une liste de 3 nombres. Ça représente un point : (x, y, 1).
// Cette fonction multiplie une matrice 3x3 par un vecteur de 3 valeurs.
export function multiplyMatrixVector(matrix, vector) {

    // Le vecteur résultat contient 3 cases, toutes à 0 au départ.
    const result = [0, 0, 0];

    // i = numéro de ligne de la matrice (0, 1, 2).
    for (let i = 0; i < 3; i++) {

        // j = numéro de colonne de la matrice, et aussi numéro de la valeur dans le vecteur.
        for (let j = 0; j < 3; j++) {

            // On multiplie la case [i][j] de la matrice par la valeur numéro j du vecteur,
            // et on l'ajoute à la case numéro i du résultat.
            result[i] += matrix[i][j] * vector[j];

        }   // fin de la boucle sur j

    }   // fin de la boucle sur i

    // On renvoie le nouveau vecteur (le point après transformation).
    return result;

}   // fin de la fonction multiplyMatrixVector


// ------------------------------------------------------------
// 4) Transformer tous les points d'un polygone
// ------------------------------------------------------------

// Cette fonction applique une matrice à une liste de points.
// "points" est un tableau de points, chaque point ressemble à { x: 2, y: 3 }.
export function applyMatrixToPoints(matrix, points) {

    // .map() prend chaque point du tableau, lui applique le petit bloc de code ci-dessous,
    // et construit un nouveau tableau avec tous les résultats.
    // "point => { ... }" se lit : "pour chaque point, fais ceci".
    return points.map(point => {

        // On transforme le point en un vecteur de 3 valeurs : x, y et un 1.
        // Le 1 en plus (coordonnées homogènes) permet de faire aussi les translations
        // avec une multiplication de matrice.
        const vector = [
            point.x,   // la valeur x du point
            point.y,   // la valeur y du point
            1          // le 1 qu'on ajoute
        ];

        // On multiplie la matrice par ce vecteur : on obtient le point transformé.
        const result = multiplyMatrixVector(matrix, vector);

        // On renvoie un nouveau point { x, y }.
        // On divise par la 3e valeur pour revenir à 2 dimensions.
        // Dans notre cas cette 3e valeur vaut toujours 1, donc la division ne change rien.
        return {
            x: result[0] / result[2],   // nouvelle valeur de x
            y: result[1] / result[2]    // nouvelle valeur de y
        };

    });   // fin du .map()

}   // fin de la fonction applyMatrixToPoints