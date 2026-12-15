// transformations.js : une fonction par matrice de transformation
// Toutes les matrices sont en 3x3 (coordonnées homogènes)


// Échelle horizontale : x devient k*x, y ne bouge pas
export function scaleX(k) {   // k = facteur donné par l'utilisateur

    return [
        [k, 0, 0],   // ligne 1 : x' = k*x
        [0, 1, 0],   // ligne 2 : y' = y
        [0, 0, 1]    // ligne 3 : toujours 0 0 1 pour garder le "1" homogène
    ];

}


// Échelle verticale : y devient k*y, x ne bouge pas
export function scaleY(k) {

    return [
        [1, 0, 0],   // x' = x
        [0, k, 0],   // y' = k*y
        [0, 0, 1]
    ];

}


// Translation de vecteur (a, b) : on déplace de a en x et de b en y
export function translation(a, b) {

    return [
        [1, 0, a],   // x' = x + a  (le a est multiplié par le 1 du vecteur)
        [0, 1, b],   // y' = y + b
        [0, 0, 1]
    ];

}


// Symétrie par rapport à l'axe x : on inverse y
export function symmetryX() {

    return [
        [1, 0, 0],    // x' = x
        [0, -1, 0],   // y' = -y
        [0, 0, 1]
    ];

}


// Symétrie par rapport à l'axe y : on inverse x
export function symmetryY() {

    return [
        [-1, 0, 0],   // x' = -x
        [0, 1, 0],    // y' = y
        [0, 0, 1]
    ];

}


// Rotation de 90° antihoraire autour de l'origine
// (cos 90° = 0 et sin 90° = 1 dans la matrice de rotation)
export function rotation90() {

    return [
        [0, -1, 0],   // x' = -y
        [1, 0, 0],    // y' = x
        [0, 0, 1]
    ];

}


// Rotation de 180° antihoraire (cos = -1, sin = 0)
export function rotation180() {

    return [
        [-1, 0, 0],   // x' = -x
        [0, -1, 0],   // y' = -y
        [0, 0, 1]
    ];

}


// Rotation de 270° antihoraire (cos = 0, sin = -1)
export function rotation270() {

    return [
        [0, 1, 0],    // x' = y
        [-1, 0, 0],   // y' = -x
        [0, 0, 1]
    ];

}


// Homothétie de rapport k centrée à l'origine
// = on multiplie x ET y par k (agrandissement ou réduction)
export function homothety(k) {

    return [
        [k, 0, 0],   // x' = k*x
        [0, k, 0],   // y' = k*y
        [0, 0, 1]
    ];

}