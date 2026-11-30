# MobileSec Explorer

**Comparateur interactif de la sécurité des réseaux mobiles 2G–5G.**

Projet de sécurité des réseaux mobiles présenté par **Abdallah Dridi**. L'application compare GSM, UMTS, LTE/EPC et 5G NR/5GC selon six critères : architecture, authentification, chiffrement, vulnérabilités, attaques et contre-mesures.

## Lancer le projet

Prérequis : **Node.js 22.12 ou supérieur** et npm (Node 22 recommandé, voir `.nvmrc`).

```bash
npm ci
npm run dev
```

Ouvrir l'adresse locale affichée dans le terminal. Aucun compte, backend, secret, fichier de cours ou autre dépôt n'est nécessaire. Après installation des dépendances, l'application fonctionne sans Internet; seuls les liens bibliographiques nécessitent une connexion.

Pour vérifier la version de production :

```bash
npm run build
npm run preview
```

Le dossier `dist/` contient le site statique. La base relative permet de le servir à la racine ou dans un sous-dossier. Utiliser un serveur HTTP plutôt que d'ouvrir `index.html` en `file://`.

## Fonctionnalités

- Le comparateur s’ouvre sur les quatre générations. Les filtres restent actifs pendant la consultation des autres rubriques.
- Séquences d'authentification expliquées pas à pas, avec animation, pause et remise à zéro.
- Scénarios pédagogiques avec réponse correcte ou incorrecte et explication.
- Schémas d'architecture avec composants et liaisons sélectionnables.
- Vue des risques et contre-mesures par génération.
- Tableau comparatif : sélection des générations et filtrage des six critères.
- Bibliographie cliquable et indication des sources de la génération active.

Les séquences et incidents sont des illustrations pédagogiques : aucune attaque n'est exécutée et aucun réseau mobile n'est connecté. Les schémas regroupent certaines fonctions. La vue 5G décrit le mode SA; le mode NSA conserve des dépendances LTE. SUCI ne protège l'identité qu'avec un schéma de dissimulation non nul. Le chiffrement radio n'est pas un chiffrement de bout en bout.

## Organisation du code

```text
src/App.tsx          Navigation, séquences, scénarios, schémas SVG
src/Comparison.tsx   Tableau comparatif et bibliographie
src/data.ts          Fiches 2G, 3G, 4G, 5G et scénarios d'attaque
src/learningData.ts  Étapes d'authentification et questions pédagogiques
src/types.ts         Modèle TypeScript
src/App.css          Styles et adaptation aux petits écrans
```

React 19, TypeScript, Vite et Lucide React; données locales, pas de télémétrie. Les dépendances sont figées dans `package-lock.json` et la CI vérifie l'installation et la compilation à chaque push/PR.

