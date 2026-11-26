# Belle d'Ivoire — Perruques 100 % cheveux humains

Site vitrine et boutique (front-end statique) pour une marque de perruques premium à Abidjan, Côte d'Ivoire.

**En ligne :** https://elnino1er.github.io/Perruque/

## Pages

| Page | Contenu |
|---|---|
| `index.html` | Accueil : hero animé, textures, collection, meilleures ventes, vidéo, newsletter |
| `boutique.html` | Catalogue avec filtres (texture, couleur, budget) et tri |
| `produit.html?id=…` | Fiche produit : galerie + vidéo, couleurs, longueurs, densités, ajout au panier |
| `panier.html` | Panier, livraison par commune, paiement mobile money, commande via WhatsApp |
| `aide.html` | FAQ, livraison, retours, entretien (vidéo), contact |

## Structure

```
assets/
  css/style.css      styles + animations
  js/data.js         catalogue produits, couleurs, zones de livraison
  js/app.js          en-tête, pied de page, panier, devise, recherche, transitions
  js/home.js         accueil
  js/shop.js         boutique
  js/product.js      fiche produit
  js/checkout.js     commande
  img/, video/       médias
```

Aucun outil de build : ouvrez `index.html` via un serveur local (WAMP, `python -m http.server`, etc.).

## À personnaliser

- Numéro WhatsApp `2250700000000` (dans `app.js`, `product.js`, `checkout.js`, `aide.html`)
- E-mail et adresse du showroom
- Produits et prix dans `assets/js/data.js`

## Crédits médias

- Photos : [Unsplash](https://unsplash.com) (licence Unsplash)
- Vidéos : [Mixkit](https://mixkit.co) (licence Mixkit, usage commercial gratuit)
