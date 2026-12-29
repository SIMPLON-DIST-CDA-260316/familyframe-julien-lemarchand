# Requêtes Bruno

Les requêtes de l'API avec leurs assertions : un dossier par ressource, un sous-dossier par endpoint, des fichiers `NN-nominal-…` (cas qui réussit) et `NN-edge-…` (cas limite ou refus). La référence des routes est dans [`docs/api.md`](../../docs/api.md).

## Lancer

- `pnpm test:bruno` (depuis la racine) : toute la collection, environnement `Local` (`http://localhost:3000`). Il faut l'API démarrée et la base remplie par `pnpm db:seed`.
- `pnpm test:bruno:prod` : seulement `health` et `not-found`, environnement `Prod` (`http://localhost:5180`, à travers le proxy du client).

Le CLI est lancé par `pnpm dlx` avec une version figée : ce n'est pas une dépendance du projet. On peut aussi ouvrir ce dossier dans l'application Bruno.

## Sessions

Le dossier `auth/` passe en premier et range le cookie de session du membre dans la variable `sessionCookie`, envoyée à toutes les requêtes par l'en-tête `Cookie` de la collection (`collection.bru`). Le CLI tourne avec `--disable-cookies` : sa propre boîte à cookies renverrait sinon la session aux requêtes censées partir « sans cookie ».

Trois comptes servent :

- le **membre** du seed (`sessionCookie`), le compte par défaut ;
- l'**admin** du seed (`auth/login/05`, variable `adminCookie`) : il crée les invitations et sert d'« autre compte » pour vérifier qu'un compte ne touche pas aux données d'un autre ;
- un **compte jetable** créé à chaque lancement (`invitations/accept/05`, variable `inviteeCookie`), à une adresse horodatée (`invite-<horodatage>@familyframe.test`) : rien à remettre à zéro entre deux lancements.

## Ordre des dossiers

L'ordre vient du `seq` de chaque `folder.bru` :

1. `auth/` : connexion des comptes du seed.
2. `invitations/` : l'admin invite une adresse neuve, le compte jetable naît.
3. `friendships/` : le membre envoie une demande à l'admin, le compte jetable vérifie qu'il ne touche à aucune amitié. Le dossier finit sans amitié entre le membre et l'admin ; `create/01` efface d'abord celle d'un lancement interrompu.
4. `account/` : nom, mot de passe et photo de profil.
5. `collections/` : les collections créées sont celles du compte jetable, jamais celles du membre, qui sont celles de la base partagée ; le membre n'intervient que pour lui envoyer une photo. Le compte jetable crée des collections, les renomme, y range une photo (ajoutée par lui ou reçue du membre, amis le temps de l'envoi), puis supprime tout : il finit sans collection ni photo.
6. `selections/` : sélection du jour et radio.

Les dossiers sans `seq` (`photos/`, `sends/`, `health/`, `not-found/`) ont besoin des cookies rangés par `auth/` et, sauf `sends/`, créent eux-mêmes ce qu'ils utilisent. `sends/` relit les envois faits par `photos/` (`librarySendId`, `deviceSendId`), `collections/` (`collectionSendId`) et `selections/` (`radioSendId`) : il tourne après eux. Dans `photos/`, `list/07` à `list/13` filtrent sur une collection neuve du membre (nom horodaté), créée par `07` et supprimée par `13` ; `share/` rend le membre et l'admin amis, envoie une photo de la bibliothèque et un fichier, puis retire l'amitié ; `delete/` supprime ensuite les photos créées et reçues.

Les envois nominaux publient de vraies photos (Cloudinary et MongoDB) : si un lancement s'arrête avant `photos/delete`, ses photos restent dans la bibliothèque du compte concerné.
