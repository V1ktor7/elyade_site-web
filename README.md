# Elyade Impact website

The redesigned elyadeimpact.com: 31 pages in French, in plain HTML, CSS and JavaScript.

**Changing anything? Read [DESIGN.md](DESIGN.md) first.** It describes the approved design and how to extend it.

## Files

| Path | Content |
|---|---|
| `*.html` | One file per page, named after the address on the current site |
| `css/style.css` | All styles. Colours and fonts are at the top |
| `js/site.js` | Menus, carousel, tabs, checklists, forms and scroll animations |
| `images/` | Photos, logos and the compass emblem |
| `docs/design/` | Pictures of the approved pages |
| `DESIGN.md` | Design guide for people and coding agents |

## See it

Open `index.html` in a browser, or run a small local server:

```
python3 -m http.server 8000
```

then go to http://localhost:8000.

## Put it online

There is nothing to build. Any static host works: point it at the root of this repository.

## Forms

The site has no server. Sending a form opens the visitor's email app with a message to melany.boucher@elyadeimpact.com already filled in. To receive entries directly, replace the `envoyer` function in `js/site.js` with a form service.
