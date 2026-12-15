// Matrice identité 3x3
export function identityMatrix() {

    return [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1]
    ];

}


// Multiplication de deux matrices 3x3
export function multiplyMatrices(A, B) {

    const result = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0]
    ];

    for (let i = 0; i < 3; i++) {

        for (let j = 0; j < 3; j++) {

            for (let k = 0; k < 3; k++) {

                result[i][j] += A[i][k] * B[k][j];

            }

        }

    }

    return result;

}


// Multiplication matrice-vecteur
export function multiplyMatrixVector(matrix, vector) {

    const result = [0, 0, 0];

    for (let i = 0; i < 3; i++) {

        for (let j = 0; j < 3; j++) {

            result[i] += matrix[i][j] * vector[j];

        }

    }

    return result;

}


// Appliquer une matrice à un ensemble de points
export function applyMatrixToPoints(matrix, points) {

    return points.map(point => {

        const vector = [
            point.x,
            point.y,
            1
        ];

        const result = multiplyMatrixVector(matrix, vector);

        return {
            x: result[0] / result[2],
            y: result[1] / result[2]
        };

    });

}