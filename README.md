# 📱 LostCall - Mini Carnet de Secours Imprimable

**LostCall** est un outil web moderne, rapide et 100% confidentiel qui transforme votre répertoire téléphonique (exporté depuis votre smartphone ou votre ordinateur) en un **carnet d'urgence physique ultra-compact**, optimisé pour être imprimé et gardé sur soi en permanence (portefeuille, boîte à gants, sac à dos, passeport).

---

## ✨ Fonctionnalités Principales

### 🔒 100% Hors-ligne & Respect de la Vie Privée
- Vos contacts ne quittent **JAMAIS** votre machine : tout le traitement et la mise en page se font localement dans votre navigateur web.
- Fonctionne hors-ligne, sans base de données, sans cookies, sans tracking.

### 📥 Import Universel de Répertoire
- **vCard (.vcf)** : Support complet des versions 2.1, 3.0 et 4.0 (format standard iPhone iOS, Android Google Contacts, macOS Contacts).
- **CSV (.csv)** : Reconnaissance automatique des exports Google Contacts, Outlook et formats tabulaires standards.
- Décodage des caractères accentués (UTF-8, Quoted-Printable).
- Bouton **"Charger Démo"** pour tester instantanément sans avoir de fichier sous la main.

### 📐 Formats de Découpe & Pliage
1. **Pleine page A4 (1/1)** : Remplissage maximal multi-colonnes. Idéal pour un affichage mural ou dans un classeur.
2. **1/2 Feuille (A5)** : 2 volets par page avec repère central de pliure ou de coupe.
3. **1/4 Feuille (A6 - Format Poche)** : 4 volets de poche par feuille A4, parfait pour glisser dans un passeport ou un carnet.
4. **Mini-Livret Plié (Origami / PocketMod)** : 8 volets répartis sur une seule feuille A4 pliable en un livret miniature sans agrafe ni colle, avec page de couverture !
5. **Mode Recto-Verso (Duplex)** : Organisation des pages pensée pour l'impression double-face.
6. **Repères de coupe & pliage** : Traits de ciseaux et pointillés pour un pliage net.

### 🔠 Typographie & Compacité Extrême (Micro-Print)
- **Taille de police ajustable de 4 pt à 11 pt** : Permet de faire tenir jusqu'à une centaine de contacts sur un seul quart de feuille.
- **Polices optimisées** : Police condensée (*Roboto Condensed* pour un maximum d'informations par ligne), moderne (*Inter*) ou monospace (*JetBrains Mono*).
- **Nombre de colonnes configurable** : Auto, 1, 2, 3 ou 4 colonnes.
- **Densité des lignes** : Mode ultra-serré ou aéré.
- **Index alphabétique** (A, B, C...) et lignes séparatrices discrètes.

### 🎯 Sélection Précise des Champs
- Vous choisissez exactement ce qui s'affiche :
  - **Nom & Prénom**
  - **Numéro principal** (en gras haute visibilité)
  - **Numéros secondaires** (fixe, professionnel, etc.)
  - **Notes & Urgence ICE** (In Case of Emergency, groupe sanguin, contacts clés)
  - **Entreprise / Métier** (optionnel)
  - **Adresse email** (optionnel)
  - **Adresse postale** (optionnel)
  - **Anniversaire expressément exclu par défaut** (activable si souhaité)
- **Mode "Ultra-Essentiel"** en 1 clic (Uniquement Nom + Numéro principal).

### 📖 Guides d'Export Pas à Pas avec Schémas Visuels
Onglet dédié avec explications et maquettes visuelles d'écran pour :
- **iPhone / iPad (iOS)** : Via l'application native Contacts ou iCloud.
- **Android** : Via l'application Google Contacts ou Samsung Contacts.
- **Google Contacts (Web)** : Export direct depuis *contacts.google.com*.
- **Mac (macOS)** : Export vCard en 2 clics.
- **Windows / Outlook** : Export CSV depuis Outlook.

---

## 🚀 Comment Lancer l'Application ?

### Méthode 1 : Double-clic direct (Windows)
Double-cliquez simplement sur le fichier **`start.bat`**.  
Il démarrera le serveur local et ouvrira automatiquement LostCall dans votre navigateur.

### Méthode 2 : Sans aucune installation (Fichier HTML direct)
Double-cliquez directement sur **`index.html`** dans l'explorateur de fichiers.  
L'application fonctionne à 100% de manière autonome dans n'importe quel navigateur moderne (Chrome, Edge, Firefox, Safari).

### Méthode 3 : Ligne de commande Python
```bash
python serve.py
```
Puis accédez à [http://localhost:8080](http://localhost:8080).

---

## 🖨️ Conseils pour une Impression Parfaite

1. Cliquez sur le bouton vert **"Imprimer / PDF"** dans l'application (ou `Ctrl + P`).
2. Dans la boîte de dialogue d'impression de votre navigateur :
   - **Destination** : Choisissez votre imprimante ou **"Enregistrer au format PDF"**.
   - **Marges** : Choisissez **"Aucune"** ou **"Personnalisées (minimales)"**.
   - **Mise à l'échelle** : Laissez à **100%**.
   - **Graphiques d'arrière-plan** : Cochez cette case pour conserver les bordures et fonds contrastés.
   - Si vous avez choisi le mode **Recto-Verso**, activez le recto-verso dans les paramètres de votre imprimante (retourner sur le bord long).
