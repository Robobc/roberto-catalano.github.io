# robcata.it

Roberto Catalano's personal site: plain HTML and CSS, no build step.

- `index.html`: home page (intro, writing, work, contact)
- `writing/<slug>/index.html`: one folder per post. To add a post, copy an existing folder, then add an `<li class="post">` to the list in `index.html`.
- `assets/css/`: `tokens.css` (colours, fonts, spacing), `base.css`, `site.css`
- `assets/fonts/`: self-hosted Source Serif 4, Hanken Grotesk (SIL OFL) and Awesome Bi_polar (post titles, from github.com/applesoda77/awesomebipolar)
- `.github/workflows/pages.yml`: deploys to GitHub Pages on every push to `main`

Post titles use Awesome Bi_polar, which has letters, digits and basic punctuation only. Apostrophes, quotes, `&` and brackets fall back to the serif.
