# Ressursbanken — intern arbeidsoversikt

Enkel presentasjon + filtrering av ressurser som vurderes for Ressursbanken på
Mangfoldskompasset-portalen. Samme opplegg som tilskudd-siden.

## Struktur

- `index.html` — siden
- `styles.css` — stil
- `app.js` — filtrering og rendering
- `data/ressurser.json` — dataene (rediger her)

## Redigere data

Alt innhold ligger i `data/ressurser.json`. Hver ressurs har feltene:
`kategori`, `utgiver`, `tittel`, `type`, `format`, `relevans`, `aar`, `lhbt`,
`sektor`, `lenke`, `kommentar`, `krit_statlig`, `krit_aktualitet`.

Kriteriefeltene bruker verdiene `oppfylt` / `ikke oppfylt` / `vurderes` / `ukjent`
og er satt automatisk ut fra utgiver (statlig aktør i Norge) og utgivelsesår
(siste 10 år, dvs. 2016 eller senere). Juster manuelt ved behov — f.eks. er
«KUN og Skeiv Verden» og «Sykehjemsetaten i Oslo og FRI» flagget `vurderes`.

Filtrene bygges automatisk fra verdiene i dataene — nye sektorer/typer dukker
opp av seg selv.

## Kjøre lokalt

Åpne mappen i terminal og kjør `python3 -m http.server`, gå til
http://localhost:8000. (Direkte åpning av index.html blokkeres av nettleseren
pga. fetch av JSON.)

## Publisere

Dra hele mappen inn på https://app.netlify.com/drop — ferdig.

## Kilde

«Oversikt over relevante ressurser», oppdatert 30.01.2026 (Bufdir).
Alle tre arkene er med: Nasjonale (32), Skandinaviske (6), Ikke-statlige (11).
