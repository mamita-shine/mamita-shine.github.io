# Shadows Map

Carte interactive des zones à l'ombre et au soleil créées par le relief, partout dans le monde, à n'importe quelle date et heure.

## Fonctions

- Choix de la date (calendrier, barre des jours centrée sur le jour choisi qu'on fait défiler au doigt, −1 j / +1 j, Aujourd'hui) et de l'heure (curseur sur la journée). Lecture animée de la journée ou de l'année. Sur la barre des heures, les heures où il fait nuit toute l'année au lieu suivi sont resserrées.
- Ombres portées par le relief et versants dos au soleil, calculées en direct sur la carte graphique (WebGL). L'icône ⚙ sur la carte règle le rendu (ombre nette ou nuancée) et l'opacité.
- Effet de nuit progressif suivant la hauteur du soleil : crépuscules civil (0 à −6°), nautique (−6 à −12°) et astronomique (−12 à −18°). La durée de la transition dépend donc de la latitude et de la saison.
- Lieu suivi : recherche par nom, position GPS ou clic sur la carte. L'app affiche le soleil ou l'ombre à l'heure choisie, l'altitude et la durée de soleil direct sur la journée, relief compris. Les heures sont données dans le fuseau du lieu. Sur téléphone, le champ de recherche se détache du panneau pendant la saisie et reste juste au-dessus du clavier.
- Favoris : ★ pour enregistrer un lieu. Un appui va au lieu, un appui long le renomme, un glisser change l'ordre et ✕ le supprime. Ils sont enregistrés dans le navigateur.
- Fonds de carte, au choix par l'icône des calques sur la carte : OpenTopoMap, OpenStreetMap, satellite Esri, et cartes officielles de France (IGN), Suisse (swisstopo, dont la carte au 1:10'000), Autriche (basemap.at), Allemagne et Europe (BKG TopPlusOpen), Espagne (IGN), Belgique (NGI), Norvège (Kartverket), États-Unis (USGS) et Japon (GSI).
- Itinéraires à cocher dans la même liste, sous les fonds de carte, par-dessus n'importe quel fond : sentiers de randonnée OpenStreetMap (Waymarked Trails), chemins de randonnée suisses (swisstopo), itinéraires SuisseMobile (dessinés sous les chemins suisses), et en hiver les itinéraires suisses de ski de randonnée et de raquettes (swisstopo / CAS) ainsi que les pistes de ski du monde entier (OpenSnowMap). Ils passent au-dessus des ombres. Quand au moins un est coché, l'icône ⚙ montre aussi leur opacité (60 % par défaut) et leur légende.

## Deux sites, un seul fichier

Les mêmes fichiers servent deux sites : https://shadows-map.github.io/ (« Shadows Map ») et https://mamita-shine.github.io/ (« Mamita Shine », pour randonner au soleil). Le nom, la favicon, l'icône de raccourci et le manifeste sont choisis selon l'adresse. Les fichiers `mamita-shine-*` et `mamita-shine.webmanifest` sont ceux de Mamita Shine. `mamita-shine-flyer.png` (2048 px) est la même icône en grand, pour les flyers ; le site ne l'utilise pas. Pour tester ailleurs, ajouter `?app=mamita-shine` ou `?app=shadows-map` à l'adresse.

## Utilisation

L'app tient dans une seule page statique, sans compilation ni clé d'API. Ouvre `index.html` via un serveur web, par exemple GitHub Pages ou `python -m http.server`.

## Limites

- Ni les bâtiments ni la végétation ne sont pris en compte.
- Le relief a une résolution d'environ 10 à 30 m par pixel selon le zoom. Les ombres sont prises en compte jusqu'à environ 12 km.
- La position du soleil est calculée au centre de la vue (précision d'environ 0,1°).

## Sources de données

- Relief : [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (AWS Open Data, Mapzen), format Terrarium.
- Géocodage : [Open-Meteo](https://open-meteo.com/) (recherche, fuseau horaire) et [Nominatim](https://nominatim.org/) / OpenStreetMap (nom d'un point).
- Fonds de carte : voir les attributions affichées sur la carte.
- Carte : [Leaflet](https://leafletjs.com/).
