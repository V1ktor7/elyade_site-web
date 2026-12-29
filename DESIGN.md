# Elyade Impact design guide

Read this before you change or add anything on this site. The pages in this repository **are** the approved mockup. Your job is to extend that design, not to reinterpret it.

When this guide and the code disagree, the code wins: `css/style.css` and the existing pages hold the exact values. Reference pictures of the approved pages are in `docs/design/`.

## The idea

A calm, confident professional-services site for the health sector: closer to a good law or consulting firm than to a tech startup. Warm off-white background, a family of blues, big quiet headings, a serif for reading, flat hand-cut illustrations, and generous space.

It should never look like a template: no gradients, no glass effects, no glow, no stock icons, no emoji, no decorative badges.

## Rules that must not break

1. **Reuse before you create.** Look for an existing class or a page section that already does the job. Copy its markup.
2. **Colours come from the variables in `:root`.** Never add a new colour.
3. **Two typefaces only.** Hanken Grotesk for headings and interface, Source Serif 4 for reading text.
4. **Text is in French and belongs to the client.** Do not rewrite, shorten, translate or invent wording, figures, names, dates, prices or testimonials. If a page seems to contain an error, report it instead of fixing it.
5. **No framework, no build step, no dependency.** Plain HTML, one stylesheet, one script.
6. **Every page works at 390 px and at 1360 px wide**, without sideways scrolling.

## Colours

| Variable | Value | Use |
|---|---|---|
| `--fond` | `#F7F7F3` | Page background, light shapes in drawings. Warm off-white, never pure white |
| `--carte` | `#E6ECF2` | Default card, form panel, menu pills |
| `--pale` | `#C9DAED` | Highlighted section, light text on dark blue |
| `--ciel` | `#A9C6E3` | Drawing background, active menu pill |
| `--azur` | `#7FA5D0` | Drawings, field borders, round button outline |
| `--acier` | `#6A91C2` | Drawing background |
| `--cobalt` | `#2456A6` | **The accent**: buttons, active state, roles, strong card |
| `--marine` | `#14284B` | Dark card, button hover, links |
| `--nuit` | `#0E1D38` | Footer, night scenes |
| `--encre` | `#14181F` | Text |
| `--discret` | `#3B4658` | Secondary text, on light backgrounds only |
| `--blanc` | `#FFFFFF` | Fields, menu panels, logo panels, text on dark blue |
| `--filet` | `#C6D1DD` | Hairlines on the page background |
| `--filet-fonce` | `#BECBD9` | Hairlines inside a `--carte` card |
| `--filet-bleu` | `#7F9CBE` | Hairlines inside a `--pale` section |
| `--survol` | `#D3E0EE` | Hover on light pills |

Text on each background:

- `--fond`, `--carte`, `--pale`, `--ciel`: `--encre`. Cobalt is fine for small headings on the first three.
- `--acier`, `--azur`: `--nuit` or `--encre` only. White is not readable there.
- `--cobalt`, `--marine`, `--nuit`: `--blanc`, or `--pale` for supporting text.

One or two dark or cobalt blocks per page are enough. The rest stays light.

## Type

Headings use weight 600, tight negative letter spacing and `text-wrap: balance`. Reading text is the serif at weight 400. There is no uppercase label style.

| Role | Class | Size |
|---|---|---|
| Home title | `titre_1` | 40 to 78 px |
| Page title | `titre_1_grand`, `titre_1_moyen` | about 37 to 64 px |
| Lead line under a title | `chapeau` | 24 to 34 px, serif |
| Section title | `titre_2_libre` | 29 to 41 px |
| Card title | `titre_3_grand`, `titre_3` | 24 to 38 px |
| Small label title | `titre_4` | 18 px, cobalt |
| Introduction | `intro`, `texte_intro` | 20 to 27 px, serif |
| Body | `texte_grand`, `texte`, `texte_petit` | 20, 19, 18 px, serif |

Body text never goes below 17 px, and lines stay under 38em. On dark cards use the light versions: `titre_3_blanc`, `texte_blanc`, `liste_blanche`.

## Layout

- `contenu`: the page column, 1320 px at most, with side padding of `max(3vw, 20px)`.
- `section`: vertical rhythm of `clamp(56px, 7vw, 104px)`. Space separates sections; lines and boxes don't.
- `intro_page` with `intro_texte` and `cadre_image`: the top of an inside page, with the title on the left and a drawing or photo on the right.
- `colonnes` with `colonne_etroite` and `colonne_large`: a heading on the left, the content on the right.
- `carte_claire` and `carte_inversee`: picture and text side by side. Alternate them down a page.
- `encart_pale`, `encart_clair`: a full-width highlighted section.
- `grille_2`, `grille_380`: equal cards. `pile_16`, `pile_22` and so on: a vertical stack with that gap.
- Lists with hairlines: `liste_grande` with `liste_ligne` rows. The last row closes with a bottom line.

Layouts adapt by wrapping (`flex-wrap`, `auto-fit`), not with breakpoints. The only breakpoint is 960 px, where the menu becomes a single button.

Corners: 20 px for cards, pictures and sections; 16 px for inner tiles; 12 px for buttons and fields; full round for menu pills and round buttons. The only drop shadow is on the open menu panels.

## Components

**Main button**: `<a class="bouton">`. Cobalt with white text, 12 px corners, dark blue on hover. One per block. On a dark background use `bouton_clair`.

**Round button**: `<button class="rond">`. Outlined, for previous, next and pause.

**Menu**: identical on all 31 pages. When you change it, change it everywhere. The current page gets `aria-current="page"`, and its pill uses `menu_pastille_active` or `menu_bouton_actif`.

**Form**: `formulaire` panel with `form_demi` or `form_plein` fields, `form_option` checkboxes and a `form_envoyer` button. Labels sit above the fields. Required fields say `(obligatoire)`.

## Illustrations

Flat inline SVG scenes: mountains, a rising sun, two people, a sprout, stones in balance, gears, wings, an envelope.

- `viewBox="0 0 520 400"` with `preserveAspectRatio="xMidYMid slice"`, on a coloured background class (`dessin_acier`, `dessin_ciel`, `dessin_cobalt`, `dessin_pale`, `dessin_azur`, `dessin_nuit`).
- Four to eight large, simple shapes, built only from the palette. No gradient, texture, shadow or thin outline.
- Strokes, when needed, are thick (9 to 42) with round ends.
- People are silhouettes: no face, no skin tone.
- One drawing per idea. Reuse an existing one when the subject is the same.
- `aria-hidden="true"`, since they are decorative.

Photos are only the client's own: the team and past events. No stock photos. Portraits are cropped with `object-fit: cover` in a frame with 20 px corners.

## Motion

Movement is slow and soft, and it plays once as things arrive on screen. `js/site.js` handles it. Headings, paragraphs, cards and photos animate by themselves; you only add attributes for what follows.

| Attribute | Effect |
|---|---|
| `data-bloc="1"` | The element rises as one piece |
| `data-anime="1"` | Same, and its list rows slide in one by one |
| `data-zoom="1"` | The picture grows slightly on hover |
| `data-a="up 200 150"` | SVG shape: effect, delay in ms, distance. Effects: `up`, `left`, `right`, `drop`, `pop`, `bloom`, `leaf`, `grow`, `wide`, `draw`, `wipe`, `fade` |
| `data-s="y 80"` | SVG group: slight parallax while scrolling |

`draw` needs `pathLength="1"` on the path. `leaf` needs `data-c` with its pivot point.

Always keep these working: visitors who ask for reduced motion see everything at once, and without JavaScript all content stays visible.

## Interactive parts

A component has an id, such as `flux`, and its parts refer to it:

| Attribute | Role |
|---|---|
| `data-clic="flux p2"` | Button that opens position 2. Also `prec`, `suiv`, `pause` |
| `data-lie="data-on flux on 2"` | Updates an attribute when position 2 is active. `fait` means "up to here", `cur` gives the number |
| `data-panneau="1"` with `data-on` | A panel; only the active one shows. Its parent has the class `panneaux` |
| `data-piste="services"` | A sliding carousel track |
| `data-glisser="flux"` | Swipe with a finger |
| `data-coche`, `data-compte`, `data-jauge` | Checklist, its count and its ring |

Copy a working example: the carousel in `index.html`, the steps in `renouveau.html`, the tabs in `nos-expertises.html`, the checklist in `accueil.html`, the sessions in `ent-progspecia.html`.

## Accessibility

- One `h1` per page, then headings in order.
- Real `button`, `a`, `details`, `label` and `fieldset` elements.
- Touch targets of at least 44 px.
- `alt` text in French for photos, empty for decoration.
- The visible focus ring stays.
- State is announced: `aria-pressed`, `aria-current`, `aria-live`.

## Adding a page

1. Copy the closest existing page: a service (`therapieimpact-personnel.html`), a person (`michellecollard.html`), a past event (`ent-pls2024-1.html`) or a form (`perso-vie-inscription.html`).
2. Change the `title`, the `description` and the content. Keep the header, the footer and the `head` as they are.
3. Build with existing classes. If you truly need a new one, name it in French like the others (`page_role`), put it in that page's part of `css/style.css` and use the variables.
4. Link the page from the menu or a parent page.
5. Compare it at 390 px and 1360 px with a neighbouring page and with `docs/design/`. It should look like it was always there.

## Before you finish

- [ ] No new colour, typeface, corner size or shadow
- [ ] No client text changed without being asked
- [ ] No sideways scrolling at 390 px
- [ ] Text readable on its background
- [ ] Keyboard, reduced motion and no-JavaScript still work
- [ ] Menu and footer identical on every page
