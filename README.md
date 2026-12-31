# Shadows Map

Carte interactive des zones à l'ombre et au soleil créées par le relief, partout dans le monde, à n'importe quelle date et heure.

## Fonctions

- Choix de la date (calendrier, barre des jours centrée sur le jour choisi qu'on fait défiler au doigt, −1 j / +1 j, Aujourd'hui) et de l'heure (curseur sur la journée). « Now », visible même quand le panneau est réduit, revient à la date et à l'heure actuelles au lieu suivi. Lecture animée de la journée ou de l'année. Sur la barre des heures, les heures où il fait nuit toute l'année au lieu suivi sont resserrées.
- Ombres portées par le relief et versants dos au soleil, calculées en direct sur la carte graphique (WebGL). L'icône ⚙ sur la carte règle le rendu (ombre nette ou nuancée) et l'opacité.
- Effet de nuit progressif suivant la hauteur du soleil : crépuscules civil (0 à −6°), nautique (−6 à −12°) et astronomique (−12 à −18°). La durée de la transition dépend donc de la latitude et de la saison.
- Lieu suivi : recherche par nom, position GPS ou clic sur la carte. L'app affiche le soleil ou l'ombre à l'heure choisie, l'altitude et la durée de soleil direct sur la journée, relief compris. Les heures sont données dans le fuseau du lieu. Sur téléphone, le champ de recherche se détache du panneau pendant la saisie et reste juste au-dessus du clavier. ✕ ou un appui sur la carte le ramène dans le panneau, sans choisir de lieu.
- Parcours (icône sur la carte, sous la position) : tracer un itinéraire et voir où il est au soleil ou à l'ombre à l'heure où on y passe. On trace par points ou au doigt (un doigt trace, deux doigts déplacent et zooment, la carte défile près des bords), en ligne libre, sur les chemins OpenStreetMap ou sur le réseau suisse de chemins de randonnée. On choisit l'activité, le rythme, la date et l'heure de départ, et on pose des pauses avec leur durée. Un appui sur le tracé (ou sur un « + ») ajoute un point intermédiaire. « Valider le tracé » permet de nommer et d'enregistrer le parcours, puis ouvre l'analyse : le curseur, glissé sur la carte ou sur le profil coloré selon le soleil, montre les ombres à l'heure de passage ; « Modifier » revient à l'édition. Les parcours enregistrés restent sur l'appareil. Suivre les chemins demande du réseau.
- Favoris : ★ pour enregistrer un lieu. Un appui va au lieu, un appui long le renomme, un glisser change l'ordre et ✕ le supprime. Ils sont enregistrés dans le navigateur.
- Fonds de carte, au choix par l'icône des calques sur la carte : OpenTopoMap, OpenStreetMap, satellite Esri, « OpenFreeMap (ultralight) », et cartes officielles de France (IGN), Suisse (swisstopo, dont la carte au 1:10'000), Autriche (basemap.at), Allemagne et Europe (BKG TopPlusOpen), Espagne (IGN), Belgique (NGI), Norvège (Kartverket), États-Unis (USGS) et Japon (GSI).
- Itinéraires à cocher dans la même liste, sous les fonds de carte, par-dessus n'importe quel fond : sentiers de randonnée OpenStreetMap (Waymarked Trails), chemins de randonnée suisses (swisstopo), itinéraires SuisseMobile (dessinés sous les chemins suisses), et en hiver les itinéraires suisses de ski de randonnée et de raquettes (swisstopo / CAS) ainsi que les pistes de ski du monde entier (OpenSnowMap). Ils passent au-dessus des ombres. Quand au moins un est coché, l'icône ⚙ montre aussi leur opacité (60 % par défaut) et leur légende.

- Hors ligne (⚙ › Hors ligne) : « Télécharger une zone… » grise la carte autour d'un carré clair ; on déplace et zoome la carte pour y placer la zone, puis on choisit le fond, les itinéraires et le détail max (taille estimée avant de lancer). Le relief, nécessaire aux ombres, est toujours inclus, avec 12 km de marge autour de la zone : complet (jusqu'au zoom 13, un point tous les ~20 m) ou léger (jusqu'au zoom 12, ≈ 3,5× moins lourd, ombres un peu lissées). Hors ligne, `sw.js` refait les tuiles de relief manquantes à partir des tuiles moins détaillées gardées (interpolation des altitudes). « Cartes téléchargées » liste les zones avec leurs données, les montre sur la carte et permet de les supprimer. Tout reste sur l'appareil, sans compte. Seuls les fournisseurs qui l'autorisent sont proposés (cartes officielles, itinéraires swisstopo) : OpenStreetMap, OpenTopoMap, Esri, Waymarked Trails et OpenSnowMap ne le sont pas. Il faut ouvrir l'app en https (le site en ligne).

- OpenFreeMap (ultralight), pour le monde entier : tuiles vectorielles [OpenFreeMap](https://openfreemap.org/) (données OpenStreetMap) dessinées par MapLibre, chargé seulement si on choisit ce fond. L'estompage et les courbes de niveau (module maplibre-contour) sont calculés depuis le relief Terrain Tiles déjà utilisé pour les ombres. Téléchargeable hors ligne dans les limites d'OpenFreeMap : 3 000 tuiles et 50 Mo par téléchargement, 4 requêtes à la fois (pour une grande surface, plusieurs zones).

## Stockage hors ligne

`sw.js` (service worker) garde deux réserves : « sm-app » pour les fichiers de l'app, que le bouton « ⚠ Mise à jour » vide, et « sm-tiles » pour les tuiles des zones téléchargées, que la mise à jour ne touche jamais. La liste des zones est dans IndexedDB (« shadows-map-offline »). Les tuiles OpenFreeMap sont rangées sans leur date de version (`/planet/_/`), pour rester valables quand OpenFreeMap publie une nouvelle version ; les polices et les bibliothèques MapLibre sont gardées avec la zone. Une tuile partagée par deux zones n'est effacée qu'avec la dernière. Seul l'effacement des données du site dans le navigateur (ou la désinstallation de l'app) supprime tout ; l'app demande un stockage persistant pour éviter le nettoyage automatique.

## Deux sites, un seul fichier

Les mêmes fichiers servent deux sites : https://shadows-map.github.io/ (« Shadows Map ») et https://mamita-shine.github.io/ (« Mamita Shine », pour randonner au soleil). Le nom, la favicon, l'icône de raccourci et le manifeste sont choisis selon l'adresse. Les fichiers `mamita-shine-*` et `mamita-shine.webmanifest` sont ceux de Mamita Shine, les fichiers `shadows-map-*` et `shadows-map.webmanifest` ceux de Shadows Map. Les noms standard (`favicon.ico`, `favicon.svg`, `apple-touch-icon.png`, `icon-*.png`, `manifest.webmanifest`), que des navigateurs demandent d'eux-mêmes, sont ici des copies de ceux de Mamita Shine. `mamita-shine-flyer.png` (2048 px) est la même icône en grand, pour les flyers ; le site ne l'utilise pas. Pour tester ailleurs, ajouter `?app=mamita-shine` ou `?app=shadows-map` à l'adresse.

## Nouvelle version

À chaque mise en ligne, augmenter `APP_VERSION` dans `index.html`. Les personnes qui ont l'app ouverte (ou en raccourci) voient alors le bouton « ⚠ Mise à jour » en haut au centre : il recharge la page depuis le serveur, sans perdre les favoris ni les réglages.

## Utilisation

L'app tient dans une seule page statique, sans compilation ni clé d'API. Ouvre `index.html` via un serveur web, par exemple GitHub Pages ou `python -m http.server`.

## Limites

- Ni les bâtiments ni la végétation ne sont pris en compte.
- Le relief a une résolution d'environ 10 à 30 m par pixel selon le zoom. Les ombres sont prises en compte jusqu'à environ 12 km.
- La position du soleil est calculée au centre de la vue (précision d'environ 0,1°).

## Sources de données

- Relief : [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (AWS Open Data, Mapzen), format Terrarium.
- Géocodage : [Open-Meteo](https://open-meteo.com/) (recherche, fuseau horaire) et [Nominatim](https://nominatim.org/) / OpenStreetMap (nom d'un point).
- Parcours : [BRouter](https://brouter.de/) (chemins OpenStreetMap) et [swisstopo](https://docs.geo.admin.ch/) (réseau suisse de chemins de randonnée). Temps de randonnée : formule de Suisse Rando.
- Fonds de carte : voir les attributions affichées sur la carte.
- Carte : [Leaflet](https://leafletjs.com/).
