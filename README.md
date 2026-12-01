# Who Influences Me?

Cartographie interactive et sourcée de la propriété des médias d'information français — pour voir qui, in fine, influence ce que vous lisez, regardez et écoutez.

D'après l'infographie **« Médias français : qui possède quoi ? »** du [Monde diplomatique](https://www.monde-diplomatique.fr/) et d'[Acrimed](https://www.acrimed.org/), édition d'avril 2025 (mise à jour décembre 2025), vérifiée et complétée au 1er décembre 2026.

## Stack

- HTML / CSS / JavaScript vanilla
- [D3.js v7](https://d3js.org/) pour la visualisation (force-directed graph, liens courbés)
- [Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/) (sans cookie)
- Favicons via [Google S2](https://www.google.com/s2/favicons)
- Polices [Fraunces](https://fonts.google.com/specimen/Fraunces) & [Inter](https://fonts.google.com/specimen/Inter)

## Structure

```
index.html      — page unique
style.css       — design system complet
script.js       — logique graphe + interactions
data.js         — données actionnariales (chargées sans fetch)
data.json       — même données en JSON pour portabilité
```

Les données `data.js` sont générées à partir de `data.json`. Pour régénérer après édition du JSON :

```powershell
$json = [System.IO.File]::ReadAllText("data.json", [System.Text.Encoding]::UTF8)
$utf8NoBom = New-Object System.Text.UTF8Encoding $false
[System.IO.File]::WriteAllText("data.js", "window.GRAPH_DATA = $json;", $utf8NoBom)
```

## Développement local

```powershell
python -m http.server 8000
# puis http://localhost:8000
```

## Déploiement

Site statique, publiable sur n'importe quel hébergeur statique :
Cloudflare Pages, GitHub Pages, Netlify, Vercel…

## Licence

- **Code** : MIT
- **Données** : sources publiques (AMF, rapports annuels, communiqués). Attribution Le Monde diplomatique & Acrimed.
- **Design** : Creative Commons BY-NC-SA 4.0
