# Visual refresh: login page, gold primary, square style, sidebar

Date: 2026-11-27. Asked by Julien over a series of screenshots, starting with the login page redesign (the last item of the UI backlog), then « on a clairement un problème de cohérence entre la taille et la width de la surface », a less shadcn-like style, a new typeface, and finally « on devrait basculer sur un layout avec une side bar à gauche ».

## Decisions

| Topic                | Decision                                                                                                                                          | Why                                                                                                     |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Login page           | split in two on a computer: the form on one side, a three.js backdrop of slowly drifting rectangles, like prints on a table, on the other         | the first screen says what the app is about without a real family photo; one column on a phone          |
| Primary colour       | the Encre palette's primary is the frame's gold; the focus ring a darker gold                                                                     | the gold ties the app to the frame; the pale gold alone is not visible enough as a ring on a light page |
| Secondary buttons    | gold only for the screen's main action; the settings cards' « Enregistrer » and the mail card's « Découvrir » are outlined                        | four gold « Enregistrer » on one page, or « Découvrir » next to « Ajouter », all shouted at once        |
| Shape                | `--radius: 0.25rem`, 32 px buttons (44 px under a finger), a 2 px light focus ring on inputs, toggles as tall as buttons                          | Julien wanted squarer, lower controls, further from the stock shadcn look                               |
| Typeface             | Fraunces (serif, `opsz` axis) for h1, h2 and the logo; Instrument Sans for the rest; Geist removed                                                | a warm serif reads like a caption on an album page; the sans stays neutral for forms and lists          |
| Floating button      | no ring, its shadow alone                                                                                                                         | tried white, then black, then thinner: Julien found it nicer without                                    |
| « Mode cadre »       | a gold play button right after the library title, icon not filled                                                                                 | like a playlist's play button; it frees the actions row                                                 |
| Collection menu      | the shown collection's « … » ends the actions row, after « Ajouter »                                                                              | the title line stays the title and its play button                                                      |
| Navigation (from md) | a sticky left sidebar: logo, pages, collections, account menu at the bottom; it replaces the top bar and the library's own collections column     | the top bar and the collections column fought over the page's left edge; one frame for every page       |
| Phone                | unchanged structure: top bar with the logo and the avatar, tab bar, collections behind the title                                                  | the sidebar is for computers                                                                            |
| Page widths          | supersedes 2026-11-26: `--container-page: 80rem` for the library, `--container-reading: 46rem`, centred, for Send, Friends, Invitations, Settings | with the sidebar there is no logo to align to; a centred column reads better than a left-aligned one    |
| Form page header     | title and main button on one line, the description under it                                                                                       | the main action stays in one place on every page                                                        |
| Photo grid           | five columns from `xl`                                                                                                                            | the wider library would otherwise show oversized thumbnails                                             |

## Out of scope

The frame (full screen), the viewer, the dialogs, and the other palettes.

## AI usage

Claude proposed the login backdrop, the gold primary, the fonts and the sidebar layout, wrote the code, and checked each step in Chrome on desktop and at 390 px. Julien steered every visual choice from screenshots (play button style, floating button border, secondary buttons) and reviews the result.
