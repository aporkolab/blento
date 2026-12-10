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
