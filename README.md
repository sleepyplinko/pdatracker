# Once A Normal Tracker

A fan-made checklist and wiki for the PDA in the Roblox game **Once A Normal City**: weapons and items (TOOLS), people (BIOGRAPHY), DOCUMENTS, a damage calculator, status EFFECTS and location pages.

**Site:** https://sleepyplinko.github.io/pdatracker/

Not affiliated with the game or its developers. Built with AI (Claude).

## Status: no longer updated

The original owner stopped updating the site in December 2026. It stays online as it was, but game info may be out of date. Sending in info is switched off.

Anyone is welcome to take it over: copy it, fix it, keep it going. Please keep the credits below.

## Taking it over

The site is plain HTML, CSS and JavaScript. There's no build step and nothing to install.

1. **Copy the files.** Fork this repo, or download every file into a new repo.
2. **Turn on GitHub Pages.** Go to Settings → Pages → Deploy from a branch → `main` / root. A free account needs the repo to be public.
3. **Switch the old notice off.** In `cloud-config.js`, delete the `archived` line. That brings back the SUBMIT form and the FIX? buttons.
4. **Point it at your own address.** Replace `https://sleepyplinko.github.io/pdatracker/` with yours in:
   - `index.html` (canonical, og:url and og:image tags, near the top)
   - `tools/previews.js` (`SITE`)
   - `backend/worker.js` (only the fallback; better to set a `SITE_URL` variable on your Worker)
   - `REPO` near the top of `app.js`
5. **Online features (optional).** These need a free Cloudflare Worker: transfer codes, "found by %", submissions, the ADMIN tab and admin edits. To set one up:
   - Follow `backend/README.md`.
   - Put your Worker's address in `cloud-config.js` → `api`.
   - Pick your admin login with the Worker secret `ADMIN_KEYS` (`name=password,name2=password2`). Never put passwords or webhooks in the site files.
   - Without a Worker, leave `api` empty. The checklist, calculator and everything else still work, saved in each visitor's browser.
   - The old owner's edits made in ADMIN live on his Worker, not in these files. `e/overrides.json` is the last copy of them, so you can bring them over to your Worker.
6. **Workflows.** Both GitHub Actions now run only by hand (Actions tab → Run workflow):
   - `previews.yml` rebuilds the per-entry pages in `e/` and `sitemap.xml`. It also runs on its own when `data.js`, `descriptions.js`, `images/` or `index.html` change.
   - `ammo-check.yml` checks the OANC Ammo Chart for changes. To run it every hour again, add a `schedule:` cron back.
7. **Google Search Console.** `google6b406959fbbb0c82.html` belongs to the old owner's account. Delete it and verify your own.

## Where things are

| File | What |
|---|---|
| `data.js` | Every weapon/item (stats, comments, tiers), person (stats, loadouts) and document |
| `descriptions.js` | People descriptions and document texts |
| `ammo.js` | The ammo chart data used by the calculator |
| `effects.js` | Status effects and what causes them |
| `wiki-base.js` | Built-in location pages |
| `app.js` | All the site logic |
| `style.css`, `index.html` | Look and page shell |
| `changelog.js` | Changelog shown on SUBMIT, newest first |
| `sw.js` | Offline cache. Raise the `pda-tracker-vN` number on every change so visitors get the new files |
| `backend/` | The Cloudflare Worker and database setup |
| `tools/` | Scripts used by the workflows |

## Things that break easily

- **Ammo order.** Never reorder or insert ammo in `ammo.js`; add new rounds at the end of their group. Saved calculator links refer to rounds by position.
- **Renaming a TOOLS entry.** Keep its old id with `idName: "<old name>"`, or everyone's progress and share links for it break.
- **Hiding entries.** `hidden: true` keeps an entry off the checklist counts (rare or event items).

## Credits

- Ammo data: the OANC Ammo Chart by gluehesthar (@iaminyourwallsiaminyourwalls on Discord)
- Many weapon, melee and gear pictures: the [Once A Normal City Wiki](https://once-a-normal-city-roblox.fandom.com/wiki/Guns)
- Document texts, location pages and some people descriptions: the [Once A Normal City Wiki](https://once-a-normal-city-roblox.fandom.com/) (CC BY-SA)
- Some people pictures and descriptions: the [OANC Miraheze Wiki](https://onceawiki.miraheze.org/wiki/Main_Page)
- Font: Inconsolata (SIL Open Font License)
- Original site: sleepyplinko (Gabewant), admins sleepyplinko and ForsakenFireFly
