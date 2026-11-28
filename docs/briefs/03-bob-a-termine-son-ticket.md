# Bob a terminé son ticket ✅

> Énoncé du brief Simplon (CDA), reporté depuis Simplonline le 28/11/2026.
> Préparer un environnement de travail stable et maîtrisé.

- **Assigné le :** 26 novembre 2026
- **Durée estimée :** ≈ 4 h
- **Modalité :** travail individuel
- **Compétences :** 4
- **Livrables :** 2 à rendre (dépôt GitHub)

---

## Contexte du projet

Bob a fini de traiter son premier ticket, il est temps de le déployer. Ça tombe bien, la mise en production de la Super application est prévue en fin d'après-midi ! Tom, le chef de Bob lui demande s'il peut tester de son côté. Bob lui explique que ça serait compliqué de mettre en place tout le projet sur son ordinateur pour tester, Bob est sûr de lui et assure à son chef : il a bien tout testé, tout fonctionne comme prévu.

Arrive la mise en production : Alice, la cheffe des opérations (ops) se connecte au serveur en SSH. Elle effectue un git pull de la branche main et ça y est, le code de Bob (entre autres !) est dispo sur le serveur. La commande npm start est envoyée : l'app a été mise à jour. Champagne, toute l'équipe se retrouve à la machine à café. Le téléphone sonne : le top client de la Super application est agacé, la Super fonctionnalité mise à jour par Petra lors de cette MEP (mise en production) est HS. Il menace de rompre son contrat, et il a sûrement raison : c'est la 5ème fois en un mois que des erreurs sont introduites en production... Alice s'active pour défaire la mise à jour : connexion au serveur, commandes git pour revenir en arrière, défaire les changements en BDD, relancer, bref, elle a passé 1h30 à défaire ce qu'elle avait fait en 5 minutes, "Si seulement ces devs pouvaient mieux coder" se dit-elle.

Tom est en PLS, il demande à Petra ce qu'elle a fait. Mais elle le lui assure : son développement est cohérent et tout a bien été testé sur l'ensemble de l'app quand elle a validé sa PR. Bob, témoin de la conversation, se dit qu'il aurait sûrement dû tester son développement sur l'ensemble de l'app également... Ce n'est pas cool de casser le travail de ses collègues... Finalement la soirée d'onboarding "Bienvenu les noobs" lui semble adaptée.

---

## Modalités pédagogiques

### Utilisez docker SVP (1h)

En quoi Docker est une solution dans ces 2 passages ?

- "Tom, le chef de Bob lui demande s'il peut tester de son côté. Bob lui explique que ça serait compliqué de mettre en place tout le projet sur son ordinateur pour tester"
- "Alice s'active pour défaire la mise à jour : connexion aux serveur, commandes git pour revenir en arrière, défaire les changements en BDD, relancer, bref, elle en a passé 1h30 à défaire ce qu'elle avait fait en 5 minutes"

Dans cette étape, vérifie que tu as bien un dépôt Github avec ton projet dessus et cherche sur le net comment compiler et pousser ton image sur le registry (dépôt d'images Docker) de ton repository Github. Il faut que tu pousses au moins l'image de ton API, et celle de ton client s'il est dockerizé. Attention il faut bien que ce soit 2 images distinctes (les registries Github peuvent stocker plusieurs images), et non pas juste des tags différents.

À la fin de cette étape, tu dois être en capacité de partager le lien vers tes images à tes collègues pour les utiliser n'importe où avec un simple docker run ou dans un compose.yml. Le lien doit ressembler à : `ghcr.io/{username}/{reponame}-api:dev`

### Tester et compiler automatiquement (3h)

"Tester c'est douter" : non. Votre application doit être testée. Les tests ne doivent pas être contournables, ni oubliables. Ils doivent alors être automatisés. Les opérations d'intégration continue (CI) exécutent automatiquement les phases de test et de compilation de vos apps.

Durant cette étape, ajoute au moins 1 test à ton application (test unitaire avec Jest) et ajoute une commande pour l'exécuter (npm run test). Documente-toi sur les Github Actions et mets en place une première CI qui permet :

- À chaque push sur dev, d'exécuter les tests, et s'ils sont OK, de compiler l'image Docker, la taguer en "dev" (tag générique) et la pousser sur le registry Github (à faire au moins pour l'API)
- Qu'une PR de dev vers main/master soit bloquée (bouton "Merge" bloqué) si les tests ne passent pas (ça se passe dans la configuration du repo, les règle de protection des branches)

Pour aller plus loin :

- En plus de taguer ton image "dev", ajoute un second tag qui correspond au SHA du commit l'ayant produit (équivalent à un numéro de version)
- Ajoutez un test Bruno sur votre API, et exécutez-le dans la CI (attention, pour que ça marche, il faudra exécuter votre API dans la CI !)
- Ajoute un fichier compose.prod.yml dans ton projet qui ne s'appuie plus sur le code pour compiler, mais sur les images distantes dispo sur ton registry, l'idée de ce fichier est de pouvoir être copié/collé sur un serveur et exécuté pour lancer ton app en prod

À la fin de cette étape, à chaque push sur dev, ton code est testé et une image est disponible au téléchargement.

Cette étape est introduite par une présentation de la CI (30 minutes).

---

## Modalités d'évaluation

Revue de la CI mise en place (sur ton dépôt Github)

## Critères de performance

La CI mise en place teste le code, compile l'app et pousser l'image Docker sur le registry Github

## Livrables

2 à rendre : dépôt GitHub, dépôt GitHub.
