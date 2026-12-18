# Visualiseur de transformations matricielles en 2D

Deuxième livrable : application web qui affiche un polygone dans un repère cartésien et lui applique des transformations géométriques représentées par des matrices (coordonnées homogènes 3x3).

## 1. Lancer l'application

Les fichiers JavaScript sont des modules ES (`import` / `export`). Le navigateur les bloque si on ouvre `index.html` en double-cliquant (protocole `file://`). Il faut donc passer par un petit serveur local :

- Extension **Live Server** de VS Code (clic droit sur `index.html` puis "Open with Live Server"), ou
- en ligne de commande, dans le dossier du projet : `python -m http.server 8000`, puis ouvrir http://localhost:8000

## 2. Utilisation

1. **Mon polygone** : saisir les coordonnées (x, y) des sommets. Les boutons "+ Ajouter" et "− Retirer" changent le nombre de points (minimum 3). Cliquer sur "Afficher le polygone". Les points sont reliés dans l'ordre de saisie.
2. **Transformations** : choisir une transformation dans le menu, renseigner son paramètre si besoin (k pour les échelles et l'homothétie, (a, b) pour la translation), puis cliquer sur "Appliquer la transformation". On peut en appliquer plusieurs à la suite.
3. **Historique** : liste des transformations appliquées, dans l'ordre.
4. **Matrice composée** : affichée sous le repère. Elle résume toutes les transformations en une seule matrice.
5. **Réinitialiser** : revient au polygone original.

Le polygone original est en bleu (P1, P2, ...), le polygone transformé en rouge (P'1, P'2, ...). Le repère s'ajuste automatiquement pour que les deux polygones restent visibles.

## 3. Organisation du code

```
index.html            structure de la page
css/style.css         mise en forme
js/matrices.js        calcul matriciel (logique métier)
js/transformations.js une fonction par matrice de transformation
js/canvas.js          dessin du repère et des polygones (affichage)
js/main.js            interface : lecture des champs, historique, événements
```

La logique de calcul (`matrices.js`, `transformations.js`) ne dépend pas de l'affichage (`canvas.js`).

## 4. Implémentation mathématique

### Points et coordonnées homogènes

Un point (x, y) est représenté par un vecteur colonne de 3 composantes (x, y, 1). La troisième composante permet d'écrire la translation comme une multiplication matricielle.

```
[x']   [m11 m12 m13]   [x]
[y'] = [m21 m22 m23] * [y]
[1 ]   [ 0   0   1 ]   [1]
```

`multiplyMatrixVector` fait ce produit, `applyMatrixToPoints` l'applique à chaque sommet.

### Matrices utilisées (`transformations.js`)

```
Échelle horizontale k    Échelle verticale k     Translation (a, b)
[k 0 0]                  [1 0 0]                 [1 0 a]
[0 1 0]                  [0 k 0]                 [0 1 b]
[0 0 1]                  [0 0 1]                 [0 0 1]

Symétrie axe X           Symétrie axe Y          Homothétie k
[1  0 0]                 [-1 0 0]                [k 0 0]
[0 -1 0]                 [ 0 1 0]                [0 k 0]
[0  0 1]                 [ 0 0 1]                [0 0 1]

Rotation 90°             Rotation 180°           Rotation 270°
[0 -1 0]                 [-1  0 0]               [ 0 1 0]
[1  0 0]                 [ 0 -1 0]               [-1 0 0]
[0  0 1]                 [ 0  0 1]               [ 0 0 1]
```

Les rotations sont antihoraires et centrées à l'origine.

### Composition

Appliquer T1 puis T2 revient à multiplier : **T2 x T1** (la première transformation est la plus à droite). Dans `main.js`, la matrice composée est mise à jour ainsi :

```js
const newMatrix = multiplyMatrices(transformation.matrix, composedMatrix);
```

Le polygone transformé est toujours calculé en appliquant la matrice composée au polygone **original**, ce qui évite d'accumuler des erreurs d'arrondi.

## 5. Démonstrations

### Exemple 1 : triangle, trois transformations

Triangle P1(1, 1), P2(4, 1), P3(2, 3). Transformations : échelle horizontale k = 2, puis rotation de 90°, puis translation (3, -2).

| Étape | P1 | P2 | P3 |
|---|---|---|---|
| Départ | (1, 1) | (4, 1) | (2, 3) |
| Échelle horizontale k = 2 | (2, 1) | (8, 1) | (4, 3) |
| Rotation 90° | (-1, 2) | (-1, 8) | (-3, 4) |
| Translation (3, -2) | (2, 0) | (2, 6) | (0, 2) |

Matrice composée (T x R x S) :

```
[0 -1  3]
[2  0 -2]
[0  0  1]
```

![Exemple 1 : triangle](exemple1-triangle.png)

### Exemple 2 : quadrilatère, deux transformations

Rectangle (0, 0), (3, 0), (3, 2), (0, 2). Transformations : symétrie par rapport à l'axe X, puis homothétie k = 2.

Résultat : (0, 0), (6, 0), (6, -4), (0, -4).

Matrice composée :

```
[2  0 0]
[0 -2 0]
[0  0 1]
```

![Exemple 2 : quadrilatère](exemple2-quadrilatere.png)

### Exemple 3 : translation et rotation (l'ordre compte)

Triangle (1, 0), (2, 0), (1, 1).

| Ordre | Résultat | Matrice composée (lignes) |
|---|---|---|
| Translation (2, 0) puis rotation 90° | (0, 3), (0, 4), (-1, 3) | `[0 -1 0] [1 0 2] [0 0 1]` |
| Rotation 90° puis translation (2, 0) | (2, 1), (2, 2), (1, 1) | `[0 -1 2] [1 0 0] [0 0 1]` |

Les deux résultats sont différents : la composition de transformations n'est pas commutative.

Translation puis rotation :

![Translation puis rotation](exemple3a-translation-puis-rotation.png)

Rotation puis translation :

![Rotation puis translation](exemple3b-rotation-puis-translation.png)
