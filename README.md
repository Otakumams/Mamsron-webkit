# Mamsron-webkit

**Mamsron-webkit** est un projet expérimental d’hébergement et de développement d’une interface WebKit destinée à la PlayStation 5.

## Compatibilité des firmwares

Mamsron-webkit intègre les données de firmware de la chaîne WebKit **ElNino**, développée par **BreadJS, Ascend et GK1899**. ElNino annonce la prise en charge des versions suivantes :

| Firmware | Statut annoncé par ElNino | Contrôle local Mamsron |
|:---:|:---:|:---:|
| **14.00** | Supporté | Données marquées calibrées |
| **14.10** | Supporté | Exécution bloquée : offsets non calibrés |
| **14.20** | Supporté | Offsets et calibration marqués calibrés |
| **14.22** | Supporté | Exécution bloquée : données candidates non calibrées |
| **14.23** | Supporté | Exécution bloquée : données candidates non calibrées |

**Référence :** [Dépôt officiel ElNino](https://github.com/BreadJS/elnino).

La compatibilité annoncée par ElNino ne constitue pas une validation automatique de l’intégration Mamsron-webkit. Le contrôle local exige des offsets et une calibration correspondants marqués comme vérifiés avant d’autoriser le lancement. La présence des fichiers ne garantit pas à elle seule la réussite de la chaîne.

## État du développement

Mamsron-webkit reste en phase expérimentale. Les firmwares détectés, les données importées et les exécutions effectivement validées sont des états distincts.

Aucun firmware n’est déclaré stable ou entièrement validé par Mamsron-webkit à ce stade.

## Accès à l’hébergement

Ouvrez directement l’adresse GitHub Pages de votre dépôt depuis le navigateur de la PlayStation 5.

L’accès direct à cette page hébergée sur GitHub Pages ne nécessite pas de DNS tiers.

En cas d’échec du chargement d’une ressource locale, le site affiche une erreur plutôt que de charger automatiquement du code depuis un autre hébergeur.

## Sécurité et précautions

- La détection d’un firmware compatible ne garantit pas la réussite du jailbreak.
- Effectuez les tests uniquement après avoir sauvegardé vos données importantes.
- Un blocage, un kernel panic ou un redémarrage inattendu reste possible avec une chaîne expérimentale.
- Vérifiez la provenance et la compatibilité des composants avant leur utilisation.

## Crédits et attributions

Merci aux développeurs et contributeurs des projets d’origine, notamment **BreadJS, Ascend et GK1899** pour ElNino.

Les crédits, licences et attributions des composants utilisés doivent être conservés dans les fichiers sources correspondants.

---

**Mamsron-webkit — Experimental PlayStation 5 WebKit Project.**

*Projet indépendant consacré au développement, à l’intégration et aux tests expérimentaux.*