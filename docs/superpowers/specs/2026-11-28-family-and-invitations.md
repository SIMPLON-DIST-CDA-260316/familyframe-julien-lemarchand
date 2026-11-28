# Family vocabulary and invitations in « Famille »

Date: 2026-11-28. Asked by Julien: « comme on est dans une approche famille, renomme la notion d'amis par familles », then « la page invitations […] devrait être fondue dans la page famille […] je devrais pouvoir ajouter un proche qui n'a pas de compte dans l'app et alors ça crée une invitation ».

## Decisions

| Topic              | Decision                                                                                                                          | Why                                                                                      |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Vocabulary         | the page and tab are « Famille », one person in it is « un proche », the link « un lien »; code and API keep `friend`             | « une famille » is a set, a person needs a singular word; renaming the API is churn only |
| Add a proche       | one dialog: an address with an account gets a request; without one, an admin is offered « Créer un lien d'invitation »            | one gesture for « add someone », whatever their account                                  |
| Member, no account | unchanged error: « Demandez à l'administrateur d'inviter cette personne. »                                                        | only the admin invites (closed app)                                                      |
| Sign-up            | the invited person joins the inviter's family at once (accepted Friendship, same `pairKey`), before the invitation is marked used | Julien's « ajouter un proche […] ça crée une invitation »: the invitation is an add      |
| Invitations list   | a section « Invitations envoyées » on « Famille », admin only, reloaded after each link                                           | the separate page had one form and one list: both fit where proches are managed          |
| Old page           | `/admin/invitations` redirects to `/friends`; nav entry, account menu item, home shortcut and `RequireAdmin` removed              | bookmarks keep working; nothing else needed the guard                                    |

## AI usage

Claude proposed the merge, wrote the client, and delegated two bounded pieces to sub-agents: the product docs rename (« ami » → « proche » / « famille ») and the server change (repository, service, unit tests, Bruno, R-INV-42). Checked: `pnpm test` (358 passed), `pnpm typecheck`, Biome, and in Chrome as admin: old address → « Famille », unknown address → invitation offer → link shown and listed. Bruno was not run. Julien reviews the result.
