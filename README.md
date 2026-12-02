# ATELIER — Fashion Store (projet pédagogique)

Boutique web de démonstration construite avec Python, Flask, HTML, CSS et JavaScript.

## Fonctionnalités
- Catalogue de produits chargé depuis DummyJSON API
- Catégories, recherche et affichage des images/prix
- Panier côté navigateur (ajout, retrait, quantité)
- Commande enregistrée dans SQLite
- Paiement **simulé** : aucune carte bancaire n'est demandée

## Installation (Windows)
1. Installer Python 3.
2. Ouvrir le dossier dans VS Code.
3. Ouvrir Terminal > New Terminal.
4. Créer un environnement virtuel (facultatif mais conseillé) :
   ```bash
   python -m venv venv
   ```
5. L'activer :
   ```bash
   venv\Scripts\activate
   ```
6. Installer les bibliothèques :
   ```bash
   pip install -r requirements.txt
   ```
7. Lancer :
   ```bash
   python app.py
   ```
8. Ouvrir dans le navigateur : http://127.0.0.1:5000

## API utilisée
- Liste des produits : `https://dummyjson.com/products/category/mens-shirts`
- Recherche : `https://dummyjson.com/products/search?q=...`
- Détails pour vérifier le prix au checkout : `https://dummyjson.com/products/<id>`

Documentation : https://dummyjson.com/docs/products

## À savoir
DummyJSON contient des données fictives de démonstration : ce ne sont pas les stocks ni les prix réels de Pull&Bear ou d'une autre boutique. Les requêtes POST/PUT/DELETE de cette API sont simulées et ne conservent pas les modifications côté serveur. Les commandes de ce projet sont sauvegardées localement dans `fashion_store.db`.

Pour une vraie boutique, il faudra une API de catalogue autorisée, un serveur hébergé, des comptes sécurisés, et une intégration de paiement conforme. Ne collecte jamais de données bancaires dans cette version pédagogique.
