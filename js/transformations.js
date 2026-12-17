// ============================================================
// transformations.js : une fonction pour chaque transformation possible
// ============================================================
// Mots utiles pour comprendre ce fichier :
// - Une transformation = une action qui modifie une figure : l'agrandir, la déplacer,
//   la retourner, la faire tourner...
// - Chaque transformation est représentée par une matrice 3x3, c'est-à-dire un tableau
//   de nombres à 3 lignes et 3 colonnes.
// - Quand on multiplie cette matrice par un point (x, y), on obtient le point transformé.
// - Une fonction = un petit bloc de code qui fait une tâche précise et renvoie un résultat.
// - "export" devant une fonction = on la rend utilisable dans les autres fichiers.
// - Le point (x, y) est écrit (x, y, 1) : ce 1 en plus permet de faire aussi les déplacements.
// - x' se lit "x prime" : c'est la nouvelle valeur de x après la transformation.
// - Les matrices sont toujours terminées par la ligne [0, 0, 1] pour garder ce 1 intact.


// ------------------------------------------------------------
// 1) Échelle horizontale (étirer ou écraser dans le sens gauche-droite)
// ------------------------------------------------------------

// k = le facteur choisi par l'utilisateur. Exemple : k = 2 rend la figure 2 fois plus large.
export function scaleX(k) {   // le paramètre k est donné quand on appelle la fonction

    // "return" = on renvoie la matrice à celui qui a appelé la fonction.
    return [
        [k, 0, 0],   // ligne 1 : x' = k * x (on multiplie x par k)
        [0, 1, 0],   // ligne 2 : y' = y (y ne change pas)
        [0, 0, 1]    // ligne 3 : toujours 0, 0, 1 pour garder le "1" du point
    ];

}   // fin de la fonction scaleX


// ------------------------------------------------------------
// 2) Échelle verticale (étirer ou écraser dans le sens haut-bas)
// ------------------------------------------------------------

// Même idée que juste au-dessus, mais cette fois on agit sur y.
export function scaleY(k) {

    return [
        [1, 0, 0],   // ligne 1 : x' = x (x ne change pas)
        [0, k, 0],   // ligne 2 : y' = k * y (on multiplie y par k)
        [0, 0, 1]    // ligne 3 : toujours 0, 0, 1
    ];

}   // fin de la fonction scaleY


// ------------------------------------------------------------
// 3) Translation (déplacer la figure sans la déformer)
// ------------------------------------------------------------

// a = de combien on déplace vers la droite (si a est négatif : vers la gauche).
// b = de combien on déplace vers le haut (si b est négatif : vers le bas).
export function translation(a, b) {

    return [
        [1, 0, a],   // ligne 1 : x' = x + a (on ajoute a à x grâce au "1" du point)
        [0, 1, b],   // ligne 2 : y' = y + b (on ajoute b à y)
        [0, 0, 1]    // ligne 3 : toujours 0, 0, 1
    ];

}   // fin de la fonction translation


// ------------------------------------------------------------
// 4) Symétrie par rapport à l'axe X (effet miroir : le haut passe en bas)
// ------------------------------------------------------------

// L'axe X est la ligne horizontale qui passe par le centre du repère.
// Cette fonction n'a pas de paramètre : une symétrie est toujours la même.
export function symmetryX() {

    return [
        [1, 0, 0],    // ligne 1 : x' = x (x ne change pas)
        [0, -1, 0],   // ligne 2 : y' = -y (on change le signe de y : le haut devient le bas)
        [0, 0, 1]     // ligne 3 : toujours 0, 0, 1
    ];

}   // fin de la fonction symmetryX


// ------------------------------------------------------------
// 5) Symétrie par rapport à l'axe Y (effet miroir : la gauche passe à droite)
// ------------------------------------------------------------

// L'axe Y est la ligne verticale qui passe par le centre du repère.
export function symmetryY() {

    return [
        [-1, 0, 0],   // ligne 1 : x' = -x (on change le signe de x : la gauche devient la droite)
        [0, 1, 0],    // ligne 2 : y' = y (y ne change pas)
        [0, 0, 1]     // ligne 3 : toujours 0, 0, 1
    ];

}   // fin de la fonction symmetryY


// ------------------------------------------------------------
// 6) Rotation de 90 degrés (un quart de tour)
// ------------------------------------------------------------

// "Antihoraire" = dans le sens inverse des aiguilles d'une montre.
// La rotation se fait autour du centre du repère (le point (0, 0)).
// Pour tourner d'un angle donné, une matrice de rotation utilise le cosinus (cos)
// et le sinus (sin) de cet angle. Pour 90° : cos = 0 et sin = 1.
export function rotation90() {

    return [
        [0, -1, 0],   // ligne 1 : x' = -y (le nouveau x est l'ancien y avec le signe changé)
        [1, 0, 0],    // ligne 2 : y' = x (le nouveau y est l'ancien x)
        [0, 0, 1]     // ligne 3 : toujours 0, 0, 1
    ];

}   // fin de la fonction rotation90


// ------------------------------------------------------------
// 7) Rotation de 180 degrés (un demi-tour)
// ------------------------------------------------------------

// Pour 180° : cos = -1 et sin = 0.
export function rotation180() {

    return [
        [-1, 0, 0],   // ligne 1 : x' = -x (on change le signe de x)
        [0, -1, 0],   // ligne 2 : y' = -y (on change le signe de y)
        [0, 0, 1]     // ligne 3 : toujours 0, 0, 1
    ];

}   // fin de la fonction rotation180


// ------------------------------------------------------------
// 8) Rotation de 270 degrés (trois quarts de tour)
// ------------------------------------------------------------

// Pour 270° : cos = 0 et sin = -1.
export function rotation270() {

    return [
        [0, 1, 0],    // ligne 1 : x' = y (le nouveau x est l'ancien y)
        [-1, 0, 0],   // ligne 2 : y' = -x (le nouveau y est l'ancien x avec le signe changé)
        [0, 0, 1]     // ligne 3 : toujours 0, 0, 1
    ];

}   // fin de la fonction rotation270


// ------------------------------------------------------------
// 9) Homothétie (agrandir ou réduire la figure dans toutes les directions)
// ------------------------------------------------------------

// k = le rapport choisi. Exemple : k = 2 double la taille, k = 0.5 la divise par 2.
// Différence avec l'échelle : ici x ET y sont multipliés par k en même temps,
// donc la figure garde sa forme et change seulement de taille.
// Le centre de l'agrandissement est le centre du repère (0, 0).
export function homothety(k) {

    return [
        [k, 0, 0],   // ligne 1 : x' = k * x
        [0, k, 0],   // ligne 2 : y' = k * y
        [0, 0, 1]    // ligne 3 : toujours 0, 0, 1
    ];

}   // fin de la fonction homothety