// Échelle horizontale
export function scaleX(k) {

    return [
        [k, 0, 0],
        [0, 1, 0],
        [0, 0, 1]
    ];

}


// Échelle verticale
export function scaleY(k) {

    return [
        [1, 0, 0],
        [0, k, 0],
        [0, 0, 1]
    ];

}


// Translation
export function translation(a, b) {

    return [
        [1, 0, a],
        [0, 1, b],
        [0, 0, 1]
    ];

}


// Symétrie par rapport à l'axe X
export function symmetryX() {

    return [
        [1, 0, 0],
        [0, -1, 0],
        [0, 0, 1]
    ];

}


// Symétrie par rapport à l'axe Y
export function symmetryY() {

    return [
        [-1, 0, 0],
        [0, 1, 0],
        [0, 0, 1]
    ];

}


// Rotation de 90 degrés
export function rotation90() {

    return [
        [0, -1, 0],
        [1, 0, 0],
        [0, 0, 1]
    ];

}


// Rotation de 180 degrés
export function rotation180() {

    return [
        [-1, 0, 0],
        [0, -1, 0],
        [0, 0, 1]
    ];

}


// Rotation de 270 degrés
export function rotation270() {

    return [
        [0, 1, 0],
        [-1, 0, 0],
        [0, 0, 1]
    ];

}


// Homothétie
export function homothety(k) {

    return [
        [k, 0, 0],
        [0, k, 0],
        [0, 0, 1]
    ];

}