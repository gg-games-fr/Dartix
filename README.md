# Dartix – comptage automatique de fléchettes

Application web (HTML/JS, sans serveur) : la caméra du téléphone détecte les fléchettes et compte les points (301/501/701, double-out, 1 à 4 joueurs). Installable comme une application (PWA).

## Mettre en ligne sur GitHub Pages
1. Crée un dépôt GitHub (par ex. `dartix`), public.
2. Envoie **tout le contenu de ce dossier** à la racine du dépôt (tous les fichiers à plat (sans sous-dossiers)) : bouton *Add file > Upload files*.
3. *Settings > Pages* : Source = `Deploy from a branch`, branche `main`, dossier `/ (root)`.
4. Ouvre `https://TON-NOM.github.io/dartix/` sur le téléphone (https obligatoire pour la caméra).
5. Menu du navigateur > « Ajouter à l'écran d'accueil » pour l'installer avec l'icône.

## Mise à jour
Après chaque modification, change `CACHE = 'dartix-v1'` dans `sw.js` (v2, v3…) pour forcer les téléphones à recharger.

## Utilisation
Fixer le téléphone (trépied) de côté ou en biais (30–45°), calibrer les 5 points une fois (mémorisé), puis lancer. Retirer les fléchettes en fin de tour.

## Animation d'intro « GG Games »
Pour l'afficher avant l'écran d'accueil : crée `gg-intro.js` définissant `window.ggIntro = (conteneur) => Promise` (résolue à la fin de l'animation), et ajoute `<script src="gg-intro.js"></script>` dans `index.html` avant le dernier `<script>`.

## Afficheur ESP32 (plus tard)
L'application émet des événements `flechettes` (`window.addEventListener('flechettes', e => …)` ou `window.onFlechettes`) pour piloter une matrice LED.

## Version 3 – cible lointaine
- Calibration : zoom (pince, molette, curseur), « Cadrer sur la cible », flèches de déplacement, zoom caméra matériel si le téléphone le permet.
- Caméra en 1920×1080 si possible ; la détection travaille sur la zone zoomée.
- Détection : seuil de mouvement adaptatif au bruit (faible lumière), image de référence remise à jour automatiquement après 2 grosses variations.

## Version 4
- Calibration : le zoom se fait autour du point actif ; bouton « Déplacer l'image » pour décaler la vue au doigt (ou pince à deux doigts, flèches).
- Stabilisation : l'application suit les petits déplacements du téléphone (jusqu'à environ 4 % de l'image) et les compense avant de chercher les fléchettes.

## Version 5
- Flèches de déplacement plus fines (2 % de la vue par appui, maintien = déplacement continu).

## Version 6 – détection en vue très oblique
- Comparaison tolérante aux petits décalages (fils de la cible, légère dérive) : le bruit ne se fond plus avec la fléchette.
- Mode « Auto » : la pointe est l'extrémité la plus éloignée de la caméra (direction déduite de la calibration), puis l'acier fin est suivi jusqu'au bout.

## Version 7 – calibration
- Bouton « Figer l'image » : place les points sur une image arrêtée (plus de problème de vibration), l'image figée sert ensuite de référence.
- Zone de calibration plus grande ; pince, glissement et molette fonctionnent aussi sur les bandes noires.

## Version 8
- Les tolérances de détection (dilatation, bande de croissance, couloir de pointe, recalage anti-tremblement) sont maintenant proportionnelles au zoom numérique.
- Nouveau **mode enregistrement** (Menu) : pour chaque fléchette, sauvegarde de la photo avant/après, du score détecté et du score confirmé (ou corrigé au clavier). Bouton « Exporter » = fichier JSON à m'envoyer pour mesurer la fiabilité réelle. Les données restent sur le téléphone (IndexedDB).
