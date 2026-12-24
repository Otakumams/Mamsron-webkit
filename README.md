# Mamsron-webkit

Hébergement expérimental du projet Mamsron-webkit pour PS5.

## État actuel

Le dépôt contient des fichiers d'offsets et de calibration pour certaines versions,
mais leur présence ne signifie pas que la chaîne complète est validée.

| Firmware | État dans ce dépôt |
| :------: | :----------------- |
| 14.00 | Fichiers présents ; offsets non calibrés ; exécution bloquée |
| 14.10 | Calibration présente, offsets manquants |
| 14.20 | Fichiers manquants |
| 14.22 | Fichiers manquants |
| 14.23 | Fichiers manquants |

**Aucun firmware n'est actuellement déclaré stable par ce dépôt.**
Le contrôle de lancement bloque volontairement le firmware 14.00 tant que ses
offsets ne sont pas marqués comme calibrés et vérifiés.

## Utilisation du site

Ouvre directement l'adresse GitHub Pages de ton propre dépôt dans le navigateur
de la PS5. Aucun DNS tiers n'est requis par cette page.

En cas d'échec de chargement du script local, le site affiche une erreur au lieu
de charger automatiquement le code d'un autre hébergeur.

## Sécurité et tests

- Ne considère pas la détection du firmware comme une preuve de jailbreak réussi.
- Ne lance pas de tests avec des données non sauvegardées.
- Un kernel panic ou un redémarrage reste possible avec un exploit expérimental.

## Crédits

Les crédits des composants et travaux d'origine doivent être conservés dans les
fichiers sources correspondants.
