# SCORMLab

Catalogue de cinq ressources pédagogiques interactives de Bertrand Mocquet et des auteurs identifiés dans les packages.

## Consulter et télécharger

Le site statique comprend des fiches de présentation, la possibilité de tester chaque module et les cinq ZIP SCORM 1.2 originaux. Les chemins de téléchargement sont normalisés ; le contenu binaire de chaque package est conservé sans modification. Les empreintes SHA-256 et noms d'origine sont indiqués dans packages/integrite.json.

Le lecteur de démonstration simule une partie de l'API SCORM 1.2 en mémoire, sans backend, compte apprenant, carnet de notes ou collecte centralisée. Certains modules utilisent le stockage local du navigateur ; éviter les identités réelles lors de la simulation. Ce lecteur n'est pas un LMS certifié.

Pour Moodle, importer chaque ZIP original en tant qu'activité SCORM : ne pas décompresser ni reconditionner.

## Publication GitHub Pages

Dans Settings → Pages, choisir Deploy from a branch, main, / (root), puis Save. Le site sera alors accessible sur https://bertrandmocquetpro.github.io/scormlab/ après déploiement.

## Attribution et licences

- Cartes à penser — Dans la peau d'un VP-Num : créé par l'Amue, CC BY-NC 4.0, comme indiqué dans le module.
- Diagnostic Mintzberg DSI : attribution Bertrand Mocquet – Ambre dans le package.
- Horizon 2027 et Tuteur DSCG UE 5 : packages fournis par Bertrand Mocquet.
- Auto-positionnement DSI-DSIN ESR : conversion SCORM 1.2 du [projet de Bertrand Mocquet](https://github.com/bertrandmocquetpro/dsi-positionnement). Suivi de complétion sans note ; l'impression PDF est effectuée dans le navigateur.
- Aucune licence générale nouvelle n'est attribuée aux quatre derniers modules. Leurs conditions de redistribution/adaptation restent à préciser auprès de l'auteur.

Toutes les références et attributions d'origine sont conservées. Les modules sont partagés pour consultation et téléchargement à la demande de leur déposant.

## Arborescence

- index.html : catalogue
- player.html / player.js : démonstration SCORM
- modules/ : versions extraites, sans modification des fichiers
- packages/ : archives ZIP originales
- style.css : présentation du portail
