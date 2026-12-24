# Référence amont — ElNino

Mamsron-webkit utilise le dépôt [BreadJS/elnino](https://github.com/BreadJS/elnino) comme référence technique.

- Dépôt amont : https://github.com/BreadJS/elnino
- Branche consultée : main
- Projet amont : ElNino
- Auteurs crédités en amont : BreadJS, Ascend et GK1899

## Politique de synchronisation

1. Le dépôt Mamsron reste le dépôt de travail.
2. Le dépôt ElNino original n'est pas modifié.
3. Les fichiers déjà identiques à l'amont ne sont pas recopiés sans raison.
4. Les offsets et calibrations doivent conserver leurs indicateurs de validation d'origine. Une valeur candidate ne doit jamais être présentée comme testée.
5. Toute mise à jour amont doit être comparée avant intégration, puis vérifiée dans Mamsron.
6. Conserver les crédits et licences attachés aux composants réutilisés.

## État de la comparaison

La comparaison de l'arborescence montre que plusieurs modules partagés sous `src/` ont exactement les mêmes empreintes Git que ceux d'ElNino. Les principales différences se trouvent dans l'interface, le point d'entrée Mamsron et certaines données firmware. Les fichiers firmware divergents doivent être examinés individuellement avant synchronisation.

Ce document identifie la provenance du code ; il ne certifie pas le fonctionnement sur console.
