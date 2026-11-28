# Home page as a dashboard

Date: 2026-11-28. Asked by Julien: the « Cadre » page « devrait plutôt être un genre de page d'accueil, de dashboard », keeping the launch choices and adding « un entry point UX qui permet de rediriger efficacement vers les actions spécifiques comme envoyer, amis et invitation ». Claude proposed the layout, Julien said « ok ». Supersedes the launch page layout of [2026-11-27-frame-launch-design](2026-11-27-frame-launch-design.md) and the nav label of [2026-11-28-launch-page-home](2026-11-28-launch-page-home.md).

## Decisions

| Topic         | Decision                                                                                                                                                                                  | Why                                                                                        |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Name          | « Accueil » with a house icon in the sidebar and tab bar; `HOME_PATH`, `HOME_BELOW_STATE`, `HomePage`                                                                                     | the page is no longer only the frame's                                                     |
| Order         | greeting, received photos notice, frame launch, shortcuts, recent photos                                                                                                                  | what asks for an action first, then the main use, then the rest                            |
| Frame launch  | the last choice big with « Lancer le cadre »; the others as cards, four before « Voir tout (N) », which unfolds them in place                                                             | a wall device is relaunched with the same photos most days: one tap                        |
| « Voir tout » | unfolds in place rather than linking to the library                                                                                                                                       | no collections page exists, and the phone library hides its collections behind the title   |
| Shortcuts     | « Ajouter des photos » opens the add panel here; « Envoyer une photo »; « Amis » with pending requests (gold count) or friend count; « Invitations » for the admin with those in progress | the sidebar already lists the pages: a shortcut earns its place by saying what waits there |
| Recent photos | the eight newest, opening the viewer over the home page (`LIBRARY_BELOW_STATE`), and « Ma bibliothèque »                                                                                  | the home page shows the family is active; closing the viewer comes back home               |
| Empty library | « Ajouter des photos » in the empty notice; the shortcuts stay under it                                                                                                                   | the first step of a new account                                                            |
| Data          | no new request: the feed, daily selection, collections, friendships and invitations hooks already exist; invitations load for the admin only                                              | a member is refused the invitations list                                                   |

## Out of scope

An onboarding checklist (install the frame on a device), activity history, server changes.

## AI usage

Claude proposed the dashboard (ASCII mock-up), wrote the code and the product rules (R-CAD-106, R-APP-90), and checked in Chrome on an empty admin account: greeting, empty notice, shortcuts, add panel from the shortcut. The launch section with photos was not checked in Chrome (the seeded dev API was stopped). Julien reviews the result.
