# LostCall

Tes numéros de téléphone sur une feuille à plier dans ton portefeuille, pour le jour où le téléphone est perdu ou vide.

1. **Choisir mes contacts** : l'application demande l'accès au répertoire (iPhone et Android). Un fichier `.vcf` ou `.csv` reste possible.
2. Choisir le format : **Livret** (une feuille pliée en 8), **Poche** (coupée en 4) ou **Page A4**. La taille du texte s'ajuste seule pour tenir sur une feuille.
3. **Imprimer** : un PDF s'ouvre dans la feuille de partage (imprimante, Fichiers, AirDrop).

Rien ne quitte le téléphone : pas de compte, pas de réseau, aucun contact enregistré par l'application.

- `core.js` : lecture des contacts, mise en page, PDF. `app.js` : écrans. Tests : `node --test tests/core.test.js`
- IPA et APK : workflow `.github/workflows/mobile.yml`
