// ============================================================
// transformations.js : une fonction = une matrice de transformation
// Toutes les matrices sont en 3x3 (coordonnées homogènes) et on
// travaille avec des vecteurs colonnes : nouveau_point = M x point
// ============================================================


// Changement d'échelle horizontal de facteur k
// x est multiplié par k, y ne bouge pas.
//   [k 0 0]   [x]   [k*x]
//   [0 1 0] x [y] = [ y ]
//   [0 0 1]   [1]   [ 1 ]
export function scaleX(k) {

    return [
        [k, 0, 0],
        [0, 1, 0],
        [0, 0, 1]
    ];

}


// Changement d'échelle vertical de facteur k
// Pareil mais c'est y qui est multiplié par k.
export function scaleY(k) {

    return [
        [1, 0, 0],
        [0, k, 0],
        [0, 0, 1]
    ];

}


// Translation de vecteur (a, b)
// C'est ici qu'on a besoin des coordonnées homogènes : a et b sont dans la
// 3e colonne, donc ils sont multipliés par le "1" du vecteur et ajoutés.
//   [1 0 a]   [x]   [x + a]
//   [0 1 b] x [y] = [y + b]
//   [0 0 1]   [1]   [  1  ]
export function translation(a, b) {

    return [
        [1, 0, a],
        [0, 1, b],
        [0, 0, 1]
    ];

}


// Symétrie par rapport à l'axe des abscisses (l'axe x)
// Le point passe de l'autre côté de l'axe x : x reste pareil, y devient -y.
export function symmetryX() {

    return [
        [1, 0, 0],
        [0, -1, 0],
        [0, 0, 1]
    ];

}


// Symétrie par rapport à l'axe des ordonnées (l'axe y)
// x devient -x, y reste pareil.
export function symmetryY() {

    return [
        [-1, 0, 0],
        [0, 1, 0],
        [0, 0, 1]
    ];

}


// Rotation de 90° dans le sens antihoraire, centrée à l'origine
// On part de la matrice de rotation générale avec l'angle t :
//   [cos(t) -sin(t)]
//   [sin(t)  cos(t)]
// Pour t = 90° : cos = 0 et sin = 1. Résultat : (x, y) devient (-y, x).
// Exemple : (1, 0) devient (0, 1), donc le point monte, c'est bien antihoraire.
export function rotation90() {

    return [
        [0, -1, 0],
        [1, 0, 0],
        [0, 0, 1]
    ];

}


// Rotation de 180° (cos = -1, sin = 0) : (x, y) devient (-x, -y)
export function rotation180() {

    return [
        [-1, 0, 0],
        [0, -1, 0],
        [0, 0, 1]
    ];

}


// Rotation de 270° (cos = 0, sin = -1) : (x, y) devient (y, -x)
export function rotation270() {

    return [
        [0, 1, 0],
        [-1, 0, 0],
        [0, 0, 1]
    ];

}


// Homothétie de rapport k, centrée à l'origine
// Contrairement à l'échelle, ici x ET y sont multipliés par k :
// la figure est agrandie (ou réduite) dans toutes les directions.
export function homothety(k) {

    return [
        [k, 0, 0],
        [0, k, 0],
        [0, 0, 1]
    ];

}