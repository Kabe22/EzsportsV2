# Concepteur de meubles

Application React, TypeScript et SVG pour concevoir un caisson sur mesure et générer son plan de fabrication.

## Commandes

```bash
npm install
npm run dev
npm test
npm run build
```

## Fonctionnalités

- Configuration des cotes, de l’épaisseur, des cases et des cloisons.
- Vue de face SVG avec déplacement souris ou tactile.
- Contraintes de caisson, absence de chevauchement et 150 mm minimum entre étagères.
- Cotes en temps réel pendant le déplacement.
- Liste de découpes, sens du fil, encoches et étapes de montage.
- Export CSV et PDF.

L’interface est responsive et utilise Pointer Events pour les interactions tactiles Android.
