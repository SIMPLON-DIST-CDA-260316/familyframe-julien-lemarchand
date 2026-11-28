# Launch page as the home page

Date: 2026-11-28. Asked by Julien: « rend la page cadre comme la page principale ». Supersedes the « Home page » and « Routes » rows of [2026-11-27-frame-launch-design](2026-11-27-frame-launch-design.md).

## Decisions

| Topic         | Decision                                                                                                              | Why                                                                                                         |
| ------------- | --------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Routes        | `/` is the launch page, the library moves to `/library`, the slideshow goes back to `/frame` (`LIBRARY_PATH`)         | `/frame` is the address a wall frame opens at start-up: it starts on its photos again, as before 2026-11-27 |
| Landing       | login, account creation and the logo lead to `/`, the launch page; a requested page still wins                        | the home page is where one lands                                                                            |
| Nav order     | « Cadre » first in the sidebar and the tab bar, then « Bibliothèque », « Envoyer », « Amis »                          | the first entry is the home page                                                                            |
| Library links | every link to the library (empty states, deleted collection, leaving the frame, collection list) uses `libraryPath()` | one place knows the library's address                                                                       |
| 404           | « Retour à l'accueil », to `/`                                                                                        | `/` is no longer the library                                                                                |

## Out of scope

Old `/?photo=<id>` links: they now open the launch page without the photo. The app shares no such link outside itself.

## AI usage

Claude moved the routes, updated the links, the product rules (R-CAD-104, R-APP-89) and ARCHITECTURE.md. Julien reviews the result.
