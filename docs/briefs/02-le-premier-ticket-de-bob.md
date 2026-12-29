# Le premier ticket de Bob

> Énoncé du brief Simplon (CDA), reporté depuis Simplonline le 28/11/2026.
> Préparer un environnement de travail stable et maîtrisé.

- **Démarré le :** 24 novembre 2026
- **Durée estimée :** ≈ 16 h
- **Modalité :** travail individuel
- **Compétences :** 4
- **Livrable :** un dépôt GitHub

---

## Contexte du projet

Bob débute sa carrière de développeur fullstack. Il rejoint une Super équipe de dev au sein d'une Super entreprise. C'est son premier jour, Bob est super content de démarrer car il kiffe le dev ! Après son onboarding, atelier brise-glace, visite des locaux, 8000 papiers à signer, 2h à se tourner les pouces en attendant d'avoir accès à son compte collaborateur, une soirée à peine stigmatisante "Bienvenu les noobs", et une bonne nuit de sommeil, c'est parti, Bob ouvre son ordinateur, se connecte à l'outil de ticketing de la Super entreprise et reçoit sa première tâche !

Heureux comme un lapin floppé, Bob récupère le code source sur la Super app pour commencer à traiter son ticket. Un projet NodeJS classique avec ses dépendances classiques. Bob lance l'installation des dépendances, et là, bim : une dépendance demande que la version 22 de NodeJS soit installée, alors que Bob a seulement la version 20 d'installée sur son ordinateur.

Simple comme un jeu d'enfant : une commande et voilà NodeJS 22 d'installé, Bob est content, il se lance, et commence à traiter son ticket.

Bob a passé une super première jour de dev au sein de la Super entreprise. Méga-motivé, Bob se remet à coder le soir sur son Super projet perso. Il le lance, et là bim : un paquet nécessite que NodeJS 20 soit installé. Bob hésite, mais pas le choix : il repasse sur NodeJS 20 et sait très bien qu'il devra rebasculer demain, au boulot.

9h15, Bob arrive au boulot. En réunion d'équipe, il est un chouilla gêné, il explique son souci de version de Node. "Quelle solution proposes-tu ?" lui demande son N+1. Question simple, réponse simple, Bob y avait réfléchi ! Il demande alors tout naturellement un Mac Book Pro M8 à 4K€, histoire de pouvoir séparer son environnement de dev pro et perso, après tout c'est son droit en tant que salarié quand même ! Quelques rires gênés, mais bingo, son message est passé, son N + 1 passe quelques heures après lui déposer délicatement un ThinkPad de 2009 sur son bureau en lui souhaitant bon courage... Face au dilemme, Bob n'a plus vraiment d'autre option : il doit trouver une solution pour gérer ses projets pro/perso sur son ordinateur, sans avoir à changer sans cesse de version de NodeJS. Petra, sa collègue d'en face lui glisse une idée : regarde du côté de Docker...

---

## Modalités pédagogiques

### Conteneuriser son app (6 heures)

Durant cette étape, tu dois écrire un fichier Dockerfile pour compiler ton application serveur (API), tu dois pouvoir l'exécuter avec docker run, et l'interroger depuis un outil adapté (navigateur, Bruno, ...). En bonus, tu peux dockerizer le client.

Réfléchis à la question : comment un conteneur avec le client communique-t-il avec un conteneur avec le serveur ?

Cette étape est introduite par un cours théorique (1h) et conclus par un échange (1h). À la fin de cette étape, tu dois avoir au moins ton application serveur dockerizée.

### Interconnecter ses apps (3 heures)

Durant cette étape, tu vas devoir démarrer une base de données MongoDB avec Docker, puis mettre à jour ton serveur pour qu'il s'y connecte. Il faudra utiliser les outils Docker adapté pour permettre aux 2 conteneurs de correctement communiquer

Cette étape est conclus par un échange (1h). À la fin de cette étape, tu dois avoir au moins ton application serveur qui dialogue avec ton conteneur MongoDB.

### Parfaire son environnement de dev (3 heures)

Durant cette étape, tu vas devoir faire en sorte d'activer le live-reloading avec Docker, de sorte à ce que lorsque tu sauvegardes un changement sur ton code, ton serveur exécuté par Docker se mette automatiquement à jour.

Cette étape est conclus par un échange (20mn). À la fin de cette étape, tu dois être en capacité de développer ton application serveur tout en voyant les changements apparaître en live, sans avoir à recompiler son image Docker.

### Gagner en efficacité (4 heures)

Durant cette étape, tu vas devoir ajouter un fichier compose.yml à la racine de ton projet pour correctement orchestrer les phases de compilation (build), d'exécution (run) et d'attachement des volumes/réseaux (attach). Ainsi, en une commande, au minimum ton API et ta base de données doivent démarrés et être fonctionnels pour le développement (ie. avec le live reloading, pensez bien à ajouter un volume anonyme au container de BDD pour pérenniser les données). Tu dois trouver une solution pour assurer que l'API se lance UNIQUEMENT une fois la base de données démarrée et prête à accepter des connexions.

En bonus :

- fais en sorte d'avoir un droit de regard sur les données stockées dans ta base de données (soit en ajoutant un service qui met à disposition une interface graphique, mongo-express ou phpmyadmin par exemple, soit en faisant en sorte de pouvoir te connecter à ta BDD depuis ton ordinateur avec un logiciel adapté
- ajoute un service pour également exécuté ton app cliente

Cette étape est introduite par un cours théorique (1h) et se conclut par un temps d'échange (1h). À la fin de cette étape, tu dois avoir un environnement de développement complet, figé et maîtrisé, qui s'exécute avec une seule commande.

### Optimiser ses images (bonus)

Dans cette partie, l'objectif est d'optimiser le poids des images produites. Pour ce faire, tu as 2 pistes à creuser : le choix de l'image de départ et l'utilisation de la compilation par étapes (docker build stages). Le résultat est faible sur l'image du serveur, mais bien plus probant sur l'image du client.

Selon le temps disponible, nous échangerons sur ce sujet.

---

## Modalités d'évaluation

Le projet est évalué sur son README, ses fichiers Dockerfile et compose.yml, ainsi que sur son schéma d'architecture

## Critères de performance

- Le README doit donner toutes les commandes et explications nécessaires pour correctement exécuter le projet avec Docker.
- Les fichiers Dockerfile et compose.yml doivent permettre de compiler et exécuter une app avec la meilleure qualité possible.
- Le schéma d'architecture doit être cohérent avec le README et le ou les fichiers compose.yml.

## Ressources

- Exemple de Dockerization

## Livrables

1 à rendre : dépôt GitHub.
