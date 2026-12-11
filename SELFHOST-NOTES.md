# Self-host jegyzetek — links.adamporkolab.com

Ez a fork a `flo-bit/blento` **Cloudflare Workers**-re írt kódját futtatja
**Node alatt, saját szerveren**, nginx mögött. Az upstream self-host doksi
(`docs/Selfhosting.md`) csak Cloudflare Workert ír le; Docker-támogatás nincs.

## Amit megváltoztattam (összesen 3 forrásfájl)

| fájl | változás | miért |
|---|---|---|
| `apps/web/svelte.config.js` | `adapter-cloudflare` → `adapter-node` | saját szerveren futunk |
| `apps/web/src/lib/server/selfhost-platform.ts` | **új** | a Workers `platform.env` bindingjainak pótlása |
| `apps/web/src/hooks.server.ts` | 6 sor: a platform **összefésülése** | ezen át kapja meg az app a pótolt bindingokat |
| `apps/web/package.json` | `@sveltejs/adapter-node` devDependency | — |

## A buktató, amibe belefutottam

Az `adapter-node` **maga is beállítja** az `event.platform`-ot `{ req }`-re.
Ezért a kézenfekvő `if (!event.platform) event.platform = …` **soha nem fut le**,
és az OAuth-végpontok némán 500-at adnak („CLIENT_ASSERTION_KEY secret is not set"),
holott a változó be van állítva. Helyesen **össze kell fésülni**, nem cserélni:

```ts
if (!event.platform?.env) {
    event.platform = { ...(event.platform ?? {}), ...selfhostPlatform() } as App.Platform;
}
```

## Amit NEM pótoltam (és miért nem baj)

| binding | mire kell | egyfelhasználós self-hoston |
|---|---|---|
| `OAUTH_SESSIONS`, `OAUTH_STATES` | bejelentkezés | **pótolva** (fájlra mentve, `/var/lib/blento`) |
| `USER_DATA_CACHE` | gyorsítótár | pótolva (opcionális, a hívó `?.`-ot használ) |
| `CUSTOM_DOMAINS` | többbérlős egyedi domain | nem kell |
| `DB` (D1) | contrail-index: `/api/cron`, `/xrpc/*` proxy | nem kell — a betöltő PDS-ről is olvas |
| `ANALYTICS` | Cloudflare Analytics Engine | nem kell |

A `DB`-t használó két route (`src/routes/api/cron`, `src/routes/xrpc/[...path]`)
`platform!.env.DB`-t ír, tehát **hibára futna, ha meghívnák** — a nyilvános oldal
és a szerkesztő nem hívja őket.

## Üzemeltetés

```
systemctl {status,restart} blento      # /etc/systemd/system/blento.service
/etc/blento.env                        # titkok + PUBLIC_* (600 root:root)
/var/lib/blento/                       # OAuth-sessionök, cache (fájlra mentve)
/etc/nginx/sites-available/links.adamporkolab.conf
/opt/node22/bin/node                   # kulon Node 22 (a rendszeré 20 maradt)
```

Újrafordítás upstream-szinkron után:

```bash
cd ~/blento && git pull
export PATH=/opt/node22/bin:$PATH
pnpm install --no-frozen-lockfile
cd apps/web && NODE_OPTIONS='--max-old-space-size=4096' pnpm exec vite build
sudo systemctl restart blento
```

Ha az upstream hozzányúl a `hooks.server.ts`-hez vagy a `svelte.config.js`-hez,
a merge ott fog ütközni — a fenti táblázat alapján gyorsan helyreállítható.

## Ismert korlátok

- A `githubProfile` kártya `GITHUB_TOKEN`-t igényel (a Bento eredetileg
  contributions-grafikont mutatott a GitHub-csempén; itt sima link van helyette).
- Az upstream szerző jelenleg **nem javasolja** a self-hostot: „some features/cards
  may break". Ütközés esetén szinkronizálni kell.

## 2026-09-23 — jogi oldalak, footer, profil-link

**Miért:** az upstream `/imprint` és `/privacy` oldala **Florian Killiust** (a blento.app
üzemeltetőjét) nevezi meg. A `links.adamporkolab.com` az én domainem, ott ez az adat hamis.

| változás | fájl |
|---|---|
| `/imprint` és `/privacy` route törölve | `src/routes/(legal)/{imprint,privacy}/+page.svelte` |
| footer „Imprint · Privacy" blokk kivéve (a „made with blento" credit MARAD) | `src/lib/website/view/MadeWithBlento.svelte` |
| kanonikus profil-URL átadása | `src/routes/+layout.server.ts` |
| profil-link: a self-host URL a handle-fallback ELŐTT | `src/lib/website/view/Profile.svelte` |
| `SELFHOST_PROFILE_URL=https://adamporkolab.com` | `/etc/blento.env` |

**A profil-link hibája (nem elírás, hanem szerkezeti):** az upstream a linket vagy a
Workers által küldött `X-Custom-Domain` fejlécből, vagy a PDS-beli `publication.url`-ből
veszi. Self-hoston **egyik sincs** — az nginx nem küld ilyen fejlécet, és a repóban
(`did:plc:cx3gq3ppj3t53jtwrhy4duvz`) nincs publication rekord, csak `app.blento.card`.
Ezért a `${origin}/${handle}` fallback futott, és mivel a handle MAGA IS egy domain
(`adamporkolab.com`), az eredmény látszólag relatív link lett:
`https://links.adamporkolab.com/adamporkolab.com`. A `publication.url` továbbra is
ELSŐBBSÉGET élvez, ha egyszer megszületik a Blento UI-ból.

**MÉG NYITOTT — `/terms`:** ugyanúgy Florian Killiust nevezi meg, és továbbra is 200-at ad
(a footerből nem hivatkozott, csak közvetlen URL-lel érhető el). Nem törlődött, mert a
feladat kifejezetten az imprint+privacy párost nevezte meg.

**Build-buktató:** a `pnpm build` a Vite-fázis UTÁN `contrail append-scheduled`-et futtat,
ami a Cloudflare-worker bundle-t keresi (`.svelte-kit/cloudflare/_worker.js`). Nálunk
adapter-node van, tehát ez MINDIG hibára fut és a `pnpm build` **exit 1**-et ad, holott a
build sikeres. A helyes ellenőrzés a `✔ done` sor és a friss `build/index.js`, nem a kilépőkód.

## 2026-12-10 — GK1-arculat (az adamporkolab.com bőre) + saját, élő kártyák

**Arculat:** `src/porkolab.css` (a `html.gk` osztályra, az `app.html` teszi rá). Ugyanaz a GK1/Sierra-bőr,
mint az adamporkolab.com pkd-ink témáján: Tiny5 / Jersey 10 / VT323 (saját tárhely, `static/fonts/`),
pala-lila bevel-panelek, egyetlen vörös kiemelőszín, a Blento `base-*`/`accent-*` skálája átfestve,
kártya-sarok 0. Nappali paletta a mode-watcher `.dark` nélküli állapotára.

**GK-réteg** (`src/lib/cards/porkolab/gk/`, a `Website.svelte` a „made with blento” helyén csatolja):
- `GkChrome.svelte`: ditherelt ég, státuszsor (Pécs-idő, VGA/HD kapcsoló, Sierra-pontszám + pontlista-ablak),
  narrátordoboz (kártya fölé víve; szöveg: `cardData.narr` vagy típus szerinti alap), igekurzorok,
  Konami-kód, lent **Pécs látképe** kattintható helyekkel (az adamporkolab.com menüje szerint) + rendszersor
- `skyline.js`: a látkép-rajzoló VÁLTOZATLANUL átvéve a pkd-ink `gk-sierra-map.js`-éből (ha ott változik, ide is)
- `pixel.ts`: égbolt + Bayer-dither (képek → data URL; csak saját forrású kép, ld. lent)
- `sprites.ts`: a GK1 16×16-os sprite-jai SVG-ként (szakaszikonok, kurzorok)
- `state.svelte.ts`: narrátor, pontszám (`localStorage: ap_links_found`), VGA-kapcsoló (`ap_vga`)

**Kártyák** (`src/lib/cards/porkolab/`, típusok): `apPublications`, `apParser` (szöveges parser: HELP, LOOK,
INVENTORY, READ, GO, SCORE…; rejtett: XYZZY), `apQuests` (forthcoming), `apStats`, `apRecognition`
(a díjoldal élőben), `apReading` (The Essentials), `apLatestPosts` (lemondrilla). Adat: `feed.remote.ts` →
`/var/lib/blento/feeds/porkolab.json`.

**Adatfolyam:** `~/blento-restore/feed/porkolab_feed.py` (cron, 20 percenként; napló: `feed.log`) —
`ap_export.php` (docker WP) + `ld_export.php` (lemondrilla, `sudo -n -u www-data`). A borítókat/blogképeket a
WP-feltöltésekből HELYBEN másolja `/var/lib/blento/feeds/img/<hash>.webp`-be (nincs hotlink, nincs CF-kör).
Hibánál a régi JSON marad. A képmappát nem takarítja (pár KB / új kép).

**Új útvonalak:** `/ap-img/[file]` (a fenti képek), `/ap-px?u=` (szűk proxy CSAK a saját DID
cdn.bsky.app-képeihez — a CDN nem ad CORS-t, enélkül nem ditherelhető).

**Upstream-eltérések:** `BaseCard` (`data-card-type`, `data-color`, `ap-label`), `SectionCard` (ikon),
`Profile.svelte` (hero-panel polaroiddal), `MadeWithBlento.svelte` (üres — kérésre), `app.html`
(Umami-analitika KIVÉVE: idegen szerverre küldte a látogatók adatait), `+layout.svelte` (sötét alap).

**PDS:** oldalrekord `app.blento.page/blento.self` (név, leírás, `preferences`: red/neutral/top).
Elrendező szkriptek: `~/blento-restore/gk_dec2026_layout.py`, `gk_tweak.py` (mobil újracsomagolás).
Mentés: `~/backups/blento-20261210/` (`pds-elotte.json`, előző build, régi fontok, crontab).

## 2026-12-10/11 — PKD-OS: retró asztal 3.1-es ablakokkal, véletlen színsémával

A GK1-bőr helyett (a főoldal másolata lett volna) saját arculat: **PKD-OS**, egy Windows 3.1-es asztal.
- `src/lib/cards/porkolab/os/`: `OsChrome.svelte` (háttérjelenet, tálca + Start-menü, Color párbeszéd,
  CRT-pásztázás, kilépés-párbeszéd), `win.ts` (kártyatípus → ablakcím, ikon, menüsor, címsorszín),
  `icons.ts` (saját 16×16-os ikonok), `scheme.svelte.ts` (színsémák), `Screensaver.svelte`, `caller.svelte.ts`.
  A `gk/GkChrome.svelte` törölve.
- `BaseCard`: minden kártya 3.1-es ablak (`data-win`, `data-acc` = címsorszín 0–5, `data-menu`).
- `Profile.svelte`: „System Properties” ablak + Program Manager (a leírás linkjei parancsikonok, + Control Panel).
- **7 színséma** (`[data-scheme=…]` a `porkolab.css`-ben, saját asztali háttérrel): synth, ega, memphis,
  hotdog, phosphor, amber, pkd. A séma dönti el a mode-watcher nappali/éjszakai módját is (a `.ap-theme-toggle`
  rejtett gombot nyomja, hogy a mode-watcher állapota is kövesse).
- **Alapból minden betöltés véletlen sémát kap** (sosem az előzőt): az `app.html` beágyazott szkriptje dönt
  még az első festés előtt (`localStorage: ap_scheme_last`). Csak a Color párbeszédben OK-val rögzített séma
  marad meg (`ap_scheme_fix`; a „Random” sor visszaállítja). A régi `ap_scheme` kulcsot a szkript törli.
- Új kártyák: `apLocation` (Pécs, élő időjárás), `apGithub` (repók + commit-VU-mérő); a feed `pecs`,
  `github`, `avatarAnsi` mezőt is ír (`~/blento-restore/feed/extras.py`).
- `/ap-caller`: látogatószámláló (`/var/lib/blento/feeds/callers.json`, csak egy szám; az IP-hash csak
  memóriában, 6 órás ismétlésszűrő).
- **Előnézet élesítés előtt:** `BLENTO_OUT=build-preview` build (`svelte.config.js`), majd
  `systemd-run --unit=blento-preview` a 3018-as porton, ugyanazzal az `EnvironmentFile`-lal.
- **PDS:** 12-11-én a „Find me elsewhere” blokk (elérhetőségek) a lap tetejére került, a „Recent
  publications” elé; mobilon a linkcsempék a „Latest on Bluesky” poszt előtt. Szkript:
  `~/blento-restore/move_links_first.py`, mentés: `~/backups/blento-20261211/`.
- **Mobilnézet (12-11):** a fejléc-ablak mobilon kicsi monitorral, mellette a rendszeradatokkal (a „Computer” sor
  ezért külön `dl`), a Program Manager egy sorban. Keskeny ablakban (`@container card` ≤340 px) a címből elmarad a
  `.url`/`.bmp` (`win.ts`: `ext` külön mező), ≤220 px-en a ▼ gomb is. A mobilon levágott ablakok magasítása a PDS-ben,
  csak a mobil rácson: `~/blento-restore/mobile_heights.py`.

## 2026-12-11 — pulp-magazin nézet (a PKD-OS helyett)

**Elvetett változat, a „Ház” váltotta le. A fájljai nem kerültek a repóba; ez a szakasz az akkori
állapotot írja le.**

A nyilvános oldal (`Website.svelte`) nem a csempés rácsot rajzolja, hanem `lib/website/view/magazine/Magazine.svelte`-t:
egy pulp SF/horror magazin tartalomjegyzékét. A szerkesztő (`/edit`, `EditableWebsite`) változatlan.

- `build.ts`: a PDS-kártyákból (y, x sorrendben) rovatokat épít; minden section-kártya új rovatot nyit. Link → tétel
  (név …… @handle vagy domain, alatta a leírás), „Get the book” képkártya → raszteres borító, a saját adatkártyák
  (`apPublications`, `apQuests`, `apRecognition`, `apLatestPosts`, `apReading`, `apGithub`) → szöveges listák.
  Minden más kártyatípus kimarad.
- `halftone.ts` + `Halftone.svelte`: nyomdai raszter canvasra (elforgatott pontrács, automatikus szintezés,
  több festékréteg multiply-jal). Csak saját forrású kép olvasható be (`/ap-img/`, a Bluesky-CDN a `/ap-px` proxyn).
  Amíg nincs kész, vagy ha nem lehet, a sima kép látszik szürkén.
- `src/magazine.css` (az `app.css` ezt importálja a `porkolab.css` helyett): League Gothic + Libre Caslon Text
  (OFL, `static/fonts`), papír/fekete/vörös. **A League Gothicen nincs letter-spacing**: Chromiumban betűköz mellett
  szétnyílnak az E–M, D–A párok. A név lapszélessége `cqi`-ben mérve (4,65 em + árnyék).
- `app.html`: mindig világos; a PKD-OS látogatói kulcsait (`ap_scheme*`, `ap_crt`, `ap_saver`, `ap_vga`,
  `ap_links_found`) törli. A téma-kapcsoló rejtve.
- A PKD-OS fájljai (`lib/cards/porkolab/os/`, `porkolab.css`, `/ap-caller`) a repóban maradtak, de nincsenek bekötve.

## 2026-12-11 — „Ház”: egy pécsi bérház éjjel (a pulp magazin helyett)

A nyilvános oldal (`Website.svelte`) a `lib/website/view/haz/Haz.svelte`-t rajzolja: egyetlen jelenet,
papírkivágás-stílusban. A szerkesztő (`/edit`) változatlan. Leképezés: név = tetőreklám, bemutatkozás =
emléktábla (az oldal `h1`-e), linkek = kaputelefon (csengők), könyvek = kirakat, a három legfrissebb
megjelenés = plakátok a hirdetőoszlopon, a többi link cetliken az ablakok alatt, Now = krétatábla a járdán.

- `content.ts`: a PDS-kártyák a címük (href) alapján kapnak helyet (Bluesky → Dymo-csengő, Letterboxd →
  gépelt címke, GitHub/LinkedIn/DevHackery/daily.dev/Gear & Stack → a fejlesztő-ablak cetlije stb.).
  **Ismeretlen link új csengő lesz** (kék Dymo), így az `/edit`-ben felvett link sem vész el. A „Get the
  book” képkártyák (legfeljebb 3) a kirakatba kerülnek. Itt vannak az angol/magyar szövegek is.
- `desktop.ts` / `mobile.ts` / `parts.ts` / `svg.ts`: az SVG szövegként áll össze (SSR is), `{@html}`-lel
  kerül be. Asztal: 1440×1080 egység, `--u` = konténer-szélesség/1440, a skála legalább 0,9 (alatta
  görgetni kell); a széleken túl folytatódik a domb, a házsor és az utca. Mobil (< 1200 px): 390 egység
  széles, két képkocka: fent a keskeny ház, lent a kapu közelije; egy `column-reverse` görgetőkonténer
  miatt **lent, az utcán nyílik**, felfelé görgetve lehet végigmenni a házon.
- Ég: az időjárás a feed `pecs.code`-jából (WMO: eső, hó, köd, felhő), a hold a valódi fázisában (`pecs.at`
  alapján, determinisztikusan). Az eső külön réteg a cetlik fölött; `prefers-reduced-motion` alatt minden áll.
- `fit.ts`: a plakátcímek mérete böngészőben mért betűszélességekből; ha az Alfa Slab One-nal túl kicsi
  lenne, keskeny (Big Shoulders) betűre vált.
- Nyelv: angol az alap, `?lang=hu` a magyar (zászlók: asztalon bal felül, mobilon jobb alul).
  `hooks.server.ts` a `<html lang>`-ot már a szerveren átírja, hreflang-linkek is vannak. A megjelenések
  magyar címét a feed adja: `ap_export.php` → `urlHu` (Polylang-fordítás), `awardsUrlHu`; a főoldal fix
  lapjai a `content.ts` `HU_PAGES` táblájában.
- `src/haz.css` (az `app.css` ezt importálja): a betűk (`static/fonts`, mind OFL, `font-display: swap`) és
  a `html:has(.haz)` sötét háttér/színséma. Papírszemcse és vakolat: `static/haz/*.webp` csempék (a
  koncepció feTurbulence-zaja előre renderelve, hogy a görgetést ne lassítsa).
- A koncepció (generátor, renderek): `~/blento-restore/haz-koncepcio/`.
- 2. kör (olvashatóság, ugyanaznap): a legkisebb szöveg is legalább 12 px (mérve 1366–1920 px széles asztali
  és 360–430 px széles mobilnézeten); egyféle cetli (Big Shoulders cím, Courier Prime alsor), egy emeleten egy
  vonalban; a plakátokon helyezés + lap, dátum nélkül. A kaputelefon magassága a csengők számából jön (`insetH`,
  `mobileFrame`), a matrica szövege nyelvfüggő. Az emléktábla tagság-sorában az SFWA a tagi oldalra mutat
  (`content.ts` `MEMBER_URLS`; ha a PDS-ben van sfwa.org-kártya, annak a címe).
