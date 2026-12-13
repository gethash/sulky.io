# sulky.io

The website of [sulky](https://github.com/gethash/sulky), built with [Hugo](https://gohugo.io) and published on GitHub Pages at <https://sulky.io>.

Every page is paper (light); only a crop of a real terminal or TUI screen keeps the dark ground (the `screen` class). There is no JavaScript framework. Pages read with JavaScript off; `assets/js/` only adds the phone menus, the demo on the home page and the docs search. Nothing is loaded from another host: the font (Geist Mono, SIL OFL, `static/fonts/OFL.txt`) is served from here, and there are no analytics.

## What is where

| Path | Holds |
| --- | --- |
| `content/` | front matter of the pages; the docs pages are generated from sulky's Markdown (`content/docs/`) |
| `layouts/` | templates: `baseof.html` (the frame), `_partials/` (head, the site and docs headers and footers, scripts), one folder per page, `404.html` |
| `assets/css/`, `assets/js/` | the styles (`site.css` for every page, `docs.css` for the docs) and scripts, fingerprinted by Hugo |
| `static/` | the wordmarks and icons (`img/`), the font (`fonts/`), `CNAME` |
| `data/release.json` | the release the Download page shows; written by `scripts/release-json.sh`, not committed |
| `testdata/release.json` | a fake release (`0.0.0-fixture`) for trying the Download page; never copy it into a deploy |

The docs pages render Markdown from the sulky repository, which Hugo mounts from `../sulky` (see `[module]` in `hugo.toml`: only `ARCHITECTURE.md`, `docs/guide/`, `docs/reference/`, `docs/model.md` and `docs/development.md`). The design the pages follow is the approved set of artboards in the sulky repository (`.artifact/sulky-website/`).

## Build locally

You need the sulky checkout **beside** this one (`../sulky`), Hugo 0.172.2 (the standard edition is enough; the CSS is plain) and, for the docs search, Pagefind 1.6.0.

```sh
git clone https://github.com/gethash/sulky.git ../sulky   # or your existing checkout
hugo server                                               # http://localhost:1313, live reload
hugo --gc --minify && pagefind --site public              # what CI does
```

The Download page shows "no release yet" until `data/release.json` exists. To see the other state without a release:

```sh
cp testdata/release.json data/release.json                # fake data; remove it again
rm data/release.json
scripts/release-json.sh gethash/sulky                     # the real one (needs gh and jq); writes nothing without a release
```

`HUGO_PARAMS_SULKYREF=<tag>` sets which sulky ref the docs say they come from (`main` by default).

## How it deploys

`.github/workflows/pages.yml` builds and deploys on a push to `main`, by hand (`workflow_dispatch`), once a day, and when the sulky repository sends a `repository_dispatch` of type `sulky-docs` or `sulky-release`. It checks out this repository into `site/` and sulky into `sulky/` at its latest release tag (`main` while there is none), writes `data/release.json`, installs Hugo and Pagefind (versions pinned in the workflow, downloads verified against their published checksums), builds, indexes, and deploys with `actions/deploy-pages`.

Once, in the repository settings: **Pages > Build and deployment > Source: GitHub Actions**.

### Secrets

- **`SULKY_READ_TOKEN`** (this repository, Actions secret): a fine-grained personal access token with read-only *Contents* access to `gethash/sulky`. The workflow uses it to check sulky out and to read its releases while that repository is private. It can go once sulky is public.
- **`SITE_DISPATCH_TOKEN`** (in `gethash/sulky`, for its `site.yml`): a fine-grained token that may send a `repository_dispatch` to `gethash/sulky.io` (*Contents: read and write* on this repository). It lets sulky's docs and release workflows wake this one.

## Domain

GitHub Pages serves `sulky.io` (the `CNAME` file in `static/` carries it). At the DNS provider:

| Name | Type | Value |
| --- | --- | --- |
| `sulky.io` (apex) | A | `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` |
| `sulky.io` (apex) | AAAA | `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153` |
| `www` | CNAME | `gethash.github.io` |

(Checked against GitHub's "Managing a custom domain for your GitHub Pages site" on 2026-12-12.) Also: verify `sulky.io` for the `gethash` organization (organization settings > Pages > Add a domain, a TXT record), set the custom domain in this repository's Pages settings, and tick **Enforce HTTPS** once the certificate is issued.

## License

This repository has no `LICENSE` file yet: the license of the site's text and design is the owner's decision. The font is under the SIL Open Font License (`static/fonts/OFL.txt`); sulky itself is Apache-2.0.
