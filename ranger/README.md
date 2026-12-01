# Mes cours bien rangés · OCTET

Séquence S1 (formation numérique, champ « Informations et données ») en deux volets, sur le modèle « Du pixel à l'octet » / « Pixel Quest ».

| Fichier | Rôle |
| --- | --- |
| `comprendre.html` | **J'apprends** · « Comment mes fichiers sont rangés » : 8 notions (A à H) à manipuler, sans évaluation, accès libre, écran final « Passer aux exercices → » |
| `index.html` | **Je m'entraîne** · « Mes cours bien rangés » : 7 niveaux verrouillés (20 exercices), mission finale réelle dans OneDrive, bonus réel |
| `js/commun.js` | Socle partagé : icônes, noms de fichiers (extension insécable), système de fichiers fictif, mini-explorateur, réglages |
| `js/comprendre.js` · `css/comprendre.css` | Interactions et styles du volet J'apprends (aussi utilisés par quelques composants des exercices) |
| `js/ranger.js` · `css/ranger.css` | Exercices, verrous, mission finale ; styles communs (charte OCTET) |
| `fichiers/Les_etats_de_la_matiere.pdf` · `fichiers/Mesurer_un_angle.pdf` | Fiches réelles du bonus (Physique, Math) |
| `fiche-enseignant.html` · `note-enseignant-comprendre.html` | Fiches pédagogiques imprimables |

- Aucune dépendance, aucun envoi de données. Progression dans `localStorage` : `octet-comprendre-v1` (J'apprends) et `octet-entrainement-v2` (Je m'entraîne). L'ancienne progression `octet-cours-ranges-v1` est reprise automatiquement.
- Chaque notion s'ouvre directement : `comprendre.html#fichier`, `#sous-dossier`, `#arborescence`, `#chemin`, `#explorateur`, `#local`, `#synchro`, `#copier`, `#fin`. Depuis les exercices, les liens ajoutent `?depuis=exercices` (bandeau « Retour aux exercices »).
- « Je m'entraîne » s'ouvre avec un mot de passe affiché à la fin de « J'apprends », seulement quand les 8 notions ont été vues (il n'est pas écrit en clair dans le code).
- Exercices : chaque exercice réussi débloque le suivant (Suivant, cartes, barre de niveaux et liens directs). Mode prof : 5 clics sur « π » en bas de page, code `PROF255`.
- Les polices viennent de Google Fonts, comme les autres ressources du dépôt (avec repli local).

Ressource créée par Tommy Berben · eSCIENCES.be · CC BY-NC-SA 4.0 · réalisée avec l'aide de l'IA Claude (Anthropic).
