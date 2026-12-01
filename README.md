# MAB — Portfolio

Portfolio de Mohamed-Ali BELYAZID, data scientist et ingénieur logiciel.
Site statique (HTML, CSS, JS vanilla), sans build et sans dépendance.

## Déployer sur GitHub Pages

1. Crée un dépôt sur GitHub. Si tu le nommes `<ton-pseudo>.github.io`, le site sera à la racine de cette adresse.
2. Pousse les fichiers :
   ```bash
   git init
   git add .
   git commit -m "Portfolio"
   git branch -M main
   git remote add origin https://github.com/<ton-pseudo>/<repo>.git
   git push -u origin main
   ```
3. Sur GitHub : **Settings → Pages → Build and deployment → Source : Deploy from a branch**, branche `main`, dossier `/ (root)`.
4. Le site est en ligne au bout d'une minute environ.

## Structure

```
index.html            contenu de toutes les sections
assets/css/style.css  design et animations CSS
assets/js/main.js     animations liées au scroll, canvas, compteurs, curseur
assets/img/favicon.svg
.nojekyll             empêche GitHub Pages de passer par Jekyll
```

## Tester en local

```bash
python3 -m http.server 8000
```
Puis ouvre http://localhost:8000

## Personnaliser

- **Textes** : tout est dans `index.html`.
- **Couleurs** : variables `--accent`, `--accent-2`, `--accent-3` en haut de `style.css`.
- **Chiffres animés** : attribut `data-count` dans la section stats.
- **Ajouter un CV** : dépose `cv.pdf` dans `assets/` et ajoute un bouton `<a href="assets/cv.pdf" class="btn btn-ghost" download>CV</a>` dans la section contact.
- **Domaine perso** : ajoute un fichier `CNAME` contenant le domaine, puis configure-le dans Settings → Pages.

Les animations sont désactivées automatiquement si le système demande à réduire les mouvements (`prefers-reduced-motion`).
