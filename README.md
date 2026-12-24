# Mamsron-webkit

**Mamsron** est un projet indépendant d'hébergement expérimental PS5. Son intégration technique suit désormais la chaîne **ElNino** de BreadJS, Ascend et GK1899. Le dépôt Mamsron reste le projet principal ; le dépôt ElNino est utilisé comme référence amont. Aucun changement n'est effectué dans le dépôt original ElNino.

## Base technique

- Projet Mamsron : interface, configuration et adaptations propres à ce dépôt.
- Référence amont : [BreadJS/elnino](https://github.com/BreadJS/elnino).
- Les modules partagés déjà identiques à l'amont sont conservés sans duplication inutile.
- Les modifications spécifiques à Mamsron (lancement depuis le bouton, affichage français et contrôles de validation) restent distinctes.
- Le projet Kraken n'est pas utilisé comme base.

## Firmwares

La liste de détection reprend les versions annoncées par ElNino : **14.00, 14.10, 14.20, 14.22 et 14.23**. La détection d'une version ne signifie pas que ses données locales sont validées.

| Firmware | État des données locales Mamsron |
|:---:|:---|
| **14.00** | Exécution bloquée : offsets amont marqués non validés |
| **14.10** | Exécution bloquée : données non validées |
| **14.20** | Offsets et calibration marqués validés dans ce dépôt |
| **14.22** | Exécution bloquée : données candidates non validées |
| **14.23** | Exécution bloquée : données candidates non validées |

Le contrôle de lancement exige des fichiers correspondant exactement au firmware détecté et des indicateurs de validation positifs. Les statuts du tableau décrivent les métadonnées du dépôt, pas une garantie de réussite sur chaque console. Les tests réels restent nécessaires.

## Interface et lancement

- L'interface porte le nom **Mamsron**.
- Le lancement se fait avec le bouton de la page.
- Les journaux d'exécution sont affichés dans la zone Logs.
- Le menu **Payload** reste visible avant le jailbreak ; les actions de payload ne sont pas déclarées opérationnelles tant que le chargeur ELF et les fichiers requis ne sont pas intégrés et vérifiés.
- Une page web statique ne peut pas, à elle seule, déclencher une notification système native PS5.

## Hébergement

Le dépôt est prévu pour GitHub Pages. Ouvrir la page publiée depuis le navigateur de la PS5. Le chargement des dépendances doit rester cohérent avec l'origine de la page ; ne pas ajouter de fallback externe non vérifié.

## Précautions

Ce projet est expérimental. Un firmware détecté comme pris en charge par l'amont n'est pas automatiquement validé par Mamsron. Sauvegardez les données importantes et vérifiez chaque composant avant les essais. Des erreurs, blocages ou redémarrages inattendus restent possibles.

## Crédits et attribution

- **BreadJS, Ascend et GK1899** — projet amont ElNino et chaîne technique.
- **SSN (Jaden Miller)** — contribution userland R/W, créditée par ElNino.
- **TFujiwara** et **discodrew** — crédits repris du projet amont.
- **UnknownLabs community** — remerciements repris du projet amont.
- **n13ldo** — correctifs 14.00 mentionnés dans les crédits de pull request d'ElNino.

Consulter le dépôt amont et conserver ses licences, crédits et notices pour tout composant réutilisé.

---

**Mamsron-webkit — projet indépendant et expérimental.**
