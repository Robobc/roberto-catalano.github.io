# robcata.it

Roberto Catalano's personal site: plain HTML and CSS, no build step.

- `index.html`: home page (intro, writing, work, contact)
- `writing/<slug>/index.html`: one folder per post. To add a post, copy an existing folder, then add an `<li class="post">` to the list in `index.html`.
- `assets/css/`: `tokens.css` (colours, fonts, spacing), `base.css`, `site.css`
- `assets/fonts/`: self-hosted Source Serif 4, Hanken Grotesk and Awesome Bi_polar (post titles, from github.com/applesoda77/awesomebipolar, no licence stated); the first two are SIL OFL
- `assets/img/`: the coffee stain behind the headline
- `.github/workflows/pages.yml`: deploys to GitHub Pages on every push to `main`


CSS and font URLs carry `?v=N` because Cloudflare and browsers cache them for 4 hours. Bump N in `index.html`, the post pages and `site.css` whenever CSS or fonts change.
