# Frame launch page

Date: 2026-11-27. Asked by Julien: « la page dédiée Cadre, je voudrais pas qu'elle lance automatiquement le cadre mais qu'elle propose différents modes de lancement […] où l'on pourrait choisir de lancer la sélection du jour. Ce serait peut-être même la page principale ».

## Decisions

| Topic             | Decision                                                                                                                                           | Why                                                                                                                          |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Routes            | `/frame` is the launch page, inside the sidebar and tab bar layout; the slideshow moves to `/frame/play` (`FRAME_LAUNCH_PATH`, `FRAME_PLAY_PATH`)  | « Cadre » stays the address people know; the slideshow keeps its full-screen route                                           |
| Choices           | cards for « Toute la bibliothèque », « Sélection du jour », then one per collection, each with a cover and its photo count                         | the sources already exist (`PhotoSource`): the page only makes them visible; a cover says more than a name                   |
| Covers            | 2×2 grid of the four newest photos for the library and the day's selection; the collection's own `coverUrl` for a collection                       | no new request: the feed, the daily selection and the collections list already hold them                                     |
| Launching         | `useLaunchFrame`: stores the source, asks full screen in the click, opens `/frame/play`; shared with the collection menu and the library ▶         | one way to start the frame; a device that cannot store the choice keeps the frame closed, as before                          |
| Last choice       | the stored source carries a « Dernier choix » badge                                                                                                | a wall device is relaunched with the same photos most days                                                                   |
| Empty collection  | its card is disabled                                                                                                                               | launching it would only show « Cette collection est vide »                                                                   |
| Leaving           | a slideshow started from the launch page goes back to it (`LAUNCHER_BELOW_STATE`); without photos, its button reads « Retour au choix des photos » | one came from there; elsewhere the old rule stays (back to the library, on the photo shown)                                  |
| Library ▶         | plays what the library shows: the open collection, otherwise the whole library                                                                     | it used to play the stored source, which surprised next to a collection's title                                              |
| Playback settings | a footer recalls template, speed and order with a « Réglages du cadre » link to the preferences                                                    | the launch page picks the photos only; the settings already have a home                                                      |
| Home page         | the library stays the home page                                                                                                                    | Julien's « peut-être » leaves it open: the launch page can become the home later if it proves the main entry, a route change |
| Nav               | « Cadre » in the sidebar and tab bar is a plain link, no full screen on its click                                                                  | full screen comes with the choice of photos                                                                                  |

## Out of scope

Launching from a given photo or a radio from this page (they start from a photo, in the library or the slideshow), several collections at once, server changes.

## AI usage

Claude mapped the existing frame code with a sub-agent, designed the page, wrote the code and the product rules (R-CAD-99 to 103, R-APP-88), and checked the flow in Chrome on a phone width and a desktop width: launch a collection, leave with ✕, back on the launch page with « Dernier choix » moved. Julien reviews the result.
