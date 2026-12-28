# Spec: Mediathek-Startseite

Referenz: `docs/design/mediathek-design-referenz.html` (Prototyp, nur Aussehen und Verhalten, keine Syntax, keine Beispieldaten).

## Annahmen und Abgrenzung

Das Backend wird nicht geändert. Die API (`schema.graphql`) bietet nur Filme. Daraus folgt:

| Wunsch                                | Umsetzung                                                                                              |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Serien, Alles/Filme/Serien-Umschalter | entfällt                                                                                               |
| Quelle (Blu-ray, Plex), Dedupe        | entfällt                                                                                               |
| Genre-Auswahl                         | entfällt (Filter vorerst raus). Das Genre bleibt in der Detailbox.                                     |
| Bild und Ton                          | entfällt (kein Feld)                                                                                   |
| Staffeln                              | entfällt, es gibt nur die Laufzeit                                                                     |
| Sortierung "Zuletzt hinzugefügt"      | entfällt (kein Feld, kein Enum-Wert)                                                                   |
| Suchfeld im Kopf                      | **entfällt vorerst**, die API hat kein Suchargument. Die Suche kommt, sobald die API sie hat.          |
| Schrift                               | Nunito überall (statt Space Grotesk / Inter). Gewichte über `font-variation-settings` / `font-weight`. |

Die Sortierung nutzt `MoviesOrderEnum`. Der Standard ist **Titel A–Z** (API-Default `TITLE_ASC`).

Der Slider nutzt `filter: STAGEABLE`. Das Raster nutzt **keinen Filter** (alle Filme). Das ist Annahme A1.

## Requirements

**R1 Seite.** `/` zeigt Kopf, Slider, Leiste, Raster, Paginierung. Dunkles Theme mit den Farben aus dem Auftrag (Seite #0d0f13, Felder #171a21, Rahmen #2c313b, Detailbox #262b36, Text #eceef2, gedämpft #a3a9b5, Akzent #f2b544). Maximale Breite 1320px, seitlich 24px, responsiv bis Smartphone. `lang="de"`, Titel "Meine Mediathek".

**R2 Kopf.** Überschrift "Meine Mediathek". Kein Suchfeld (siehe oben).

**R3 Slider.** Bestehender Swiper-Slider, 21:9, min. 240px hoch, Radius 16px, bündig mit dem Inhaltsbereich (nicht mehr 100vw/75vh). Backdrop und Logo dürfen nicht ungünstig abgeschnitten werden: Das Logo skaliert mit der Sliderhöhe (max. Breite/Höhe in Prozent des Sliders). Der Backdrop nutzt `object-fit: cover`. Auf schmalen Bildschirmen bleibt 21:9 mit min. 240px, und das Hochformat-Crop wird nicht mehr verwendet, weil der Slider ein Querformat bleibt. Autoplay und Lazy-Loading bleiben.

**R4 Leiste.** Sortierung (Titel A–Z, Titel Z–A, Jahr neueste, Jahr älteste), rechts ausgerichtet. Anzeige "N Titel · Seite X von Y" (`aria-live="polite"`) und "Filter zurücksetzen" (setzt Sortierung und Seitengröße auf Standard, Seite 1).

**R5 Raster.** `repeat(auto-fill, minmax(170px, 1fr))`, Abstand 16px, seitlich 8px Innenabstand. Pro Eintrag nur ein Button mit Cover (2:3, Radius 12px), ohne Text und Badges. `title` und `aria-label` enthalten den Titel (plus Jahr, wie im Prototyp). `aria-expanded` zeigt den Zustand. Filme ohne `posterUrl` bekommen einen neutralen Platzhalter (#171a21).

**R6 Paginierung.** 36 pro Seite, wählbar 24 / 36 / 72. Darstellung `‹ 1 … 4 5 6 … 31 ›` (erste, letzte, aktuelle ±1, Lücken als "…"). Alle Seitenwechsel und Sortierung laufen serverseitig (`limit`, `offset`, `order`). Der Zustand liegt in der URL (`?page=&size=&sort=`) und wird validiert, ungültige Werte fallen auf den Standard. Jede Änderung von Sortierung, Seitengröße, Zurücksetzen oder Seite schließt die Detailbox. Sortierung und Seitengröße springen auf Seite 1. Seite über dem Maximum wird auf die letzte Seite begrenzt. Nach einem Seitenwechsel scrollt die Seite zur Leiste.

**R7 Detailbox.** Öffnet unter der Reihe des geklickten Covers (`grid-column: 1 / -1`, `grid-auto-flow: row dense`), volle Rasterbreite, bündig mit Slider und Leiste. Radius 16px. Höhe nach Inhalt. Inhalt: Titel, Jahr (aus `releaseDate`), Genres, Laufzeit, Handlung (`overview`), Regie (`directors`), Besetzung (`cast`), Schließen-Button. Fehlende Felder (null/leer) werden ausgelassen. Alle Daten kommen mit der Listenabfrage, die Box lädt nichts nach.

**R8 Verbindung Cover und Box.** Hintergrund #262b36 umschließt das Cover mit 8px Rand, geht mit nach außen gewölbten 8px-Ecken in die Box über. Abstand Cover zu Box 8px. Bei Covern in der ersten oder letzten Spalte läuft die Außenkante gerade (keine gewölbte Ecke, keine Rundung oben an der Box). Die Erkennung läuft bei Öffnen und bei jeder Größenänderung neu.

**R9 Animationen.**

- Öffnen: Aufklappen 400ms. Schließen: Zuklappen 200ms.
- Anderes Cover in derselben Reihe: Markierung gleitet, Inhalt blendet ein, Höhe geht in 250ms über, keine neue Aufklappanimation.
- Cover in anderer Reihe: alte Box klappt zu, neue auf. Das angeklickte Cover bleibt an derselben Fensterposition (Scroll-Ausgleich).
- Erneuter Klick auf das aktive Cover schließt die Box.
- `prefers-reduced-motion: reduce` schaltet alle Animationen ab und der Scroll-Ausgleich bleibt.

**R10 Bedienung.** Tastatur: Cover sind Buttons (Tab, Enter/Space). Escape schließt die Box und setzt den Fokus auf das Cover zurück. Beim Öffnen bleibt der Fokus auf dem Cover. Sichtbarer Fokusring (Akzent). Mindestgröße der Bedienelemente 44px.

**R11 Leerer Zustand.** Bei 0 Treffern erscheint "Kein Titel passt zu diesen Filtern." (zurzeit nur bei leerer Datenbank oder ungültiger Seite relevant, bleibt als Absicherung).

**R12 Fehler.** Ein API-Fehler läuft in die vorhandene `errorComponent`.

## Design

**Stack:** TanStack Start/Router, CSS Modules, Nunito, vorhandene Server-Funktion und Codegen. Keine neuen Abhängigkeiten.

**Daten**

- Neue Query `src/api/library.graphql`: `movies(limit, offset, order)` mit `totalCount`, `edges.node { id title releaseDate runtime overview posterUrl genres { name } directors { name } cast { name } }`. `pnpm generate:graphql` erzeugt die Typen.
- `src/api/library.ts`: `getLibraryPage` (`createServerFn`, GET, Input-Validierung) mappt auf ein Frontend-Modell (`posterUrl` über `getImageSources` mit Breiten 342/500/780, Jahr, Genre-Namen). Der Cast wird auf sinnvolle Länge gekürzt, Annahme A2: 12 Namen.
- Sortier-Mapping URL → Enum: `title-asc` → `TITLE_ASC`, `title-desc` → `TITLE_DESC`, `year-desc` → `RELEASE_DATE_DESC`, `year-asc` → `RELEASE_DATE_ASC`.
- Die Home-Query (Slider) bleibt unverändert.

**Route** `src/routes/index.tsx`: `validateSearch` (page, size, sort mit Standardwerten), `loaderDeps`, `loader` lädt Slider und Seite parallel. Der Detail-Zustand ist lokaler State (nicht in der URL).

**Komponenten** (`src/components/`)

- `library/LibraryHeader`, `library/LibraryToolbar` (Sortierung, Trefferzahl, Reset)
- `library/MovieGrid` (Raster, Zustand `selectedId`, Phase, Edge-Erkennung, Scroll-Ausgleich)
- `library/MovieTile` (Cover-Button mit Markierung und Eck-Elementen)
- `library/MovieDetail` (Box)
- `library/Pagination` (Seitenliste und Seitengröße), Hilfsfunktion `getPageItems(page, pages)` mit Test
- `home-slider/HomeSlider` wird angepasst (R3).

**Detailbox-Mechanik (aus dem Prototyp übernommen, in React umgesetzt)**

- Die Box ist ein `<section>` direkt nach dem geöffneten Tile im DOM (`grid-column: 1 / -1`, Margin `-8px -8px 0`). Wegen der vollen Breite landet sie in einer eigenen Zeile unter der Reihe. `grid-auto-flow: row dense` füllt die Lücke der Reihe mit den folgenden Covern auf, sodass die Box unter der kompletten Reihe des angeklickten Covers steht. Das ist Annahme A3 und wird in der Abnahme geprüft.
- Markierung: `::before` (inset -8px, Radius 16px 16px 0 0) plus zwei `<i>`-Ecken mit `radial-gradient`. Ecken links/rechts entfallen bei `links`/`rechts`.
- Spaltenrand: `offsetLeft` gegen Containerbreite, neu berechnet per `resize` (ResizeObserver am Raster).
- Gleiten: Web Animations API (`translateX` von altem zu neuem Cover, Höhen-Animation 250ms), wie im Prototyp.
- Scroll-Ausgleich: `requestAnimationFrame`-Schleife während 700ms, `scrollBy`, `overflow-anchor: none`.
- Reduced Motion über `matchMedia` und CSS.

**Styling:** Farben als CSS-Variablen in `global.css`. Der Body wird dunkel (#0d0f13). Die bisherigen Variablen (`--color-*`) bleiben, soweit sie vom Slider genutzt werden. Der Slider wird in der Breite entkoppelt von `100vw`.

## Tasks

1. Query und Server-Funktion `getLibraryPage`, Codegen, Mapping, Unit-Tests (Sortier-Mapping, Validierung).
2. Theme und Layout: Variablen, Body, Container (1320px/24px), Kopf.
3. Slider auf 21:9 im Container, Logo und Backdrop prüfen (Breite 1320, 768, 375).
4. Route `/` mit `validateSearch`, Loader, Leiste (Sortierung, Trefferzahl, Reset).
5. Raster und Tile (Cover, Tooltip, aria-label, Platzhalter).
6. Paginierung (`getPageItems` mit Test, Seitengröße, URL-Zustand, Scroll zur Leiste).
7. Detailbox: Inhalt, Öffnen/Schließen, Markierung und Ecken, Randerkennung.
8. Animationen: Wechsel in derselben Reihe, Wechsel zwischen Reihen, Scroll-Ausgleich, Reduced Motion.
9. Tastatur (Escape, Fokus) und Barrierefreiheit.
10. Abnahme im Browser: erstes/mittleres/letztes Cover einer Reihe, Wechsel innerhalb und zwischen Reihen, lange und kurze Texte, Smartphone-Breite, Tastatur, keine Treffer. Dazu `pnpm typecheck`, `lint`, `format:check`, `build`.

## Offene Annahmen zur Freigabe

- A1: Raster ohne `STAGEABLE`-Filter (alle Filme).
- A2: Besetzung auf 12 Namen gekürzt.
- A3: Detailbox-Platzierung wie beschrieben.
- Suchfeld entfällt, bis die API es kann. Alternativ ergänze ich das Argument `search` im Backend (Auftrag dafür nötig).
- Standardsortierung Titel A–Z statt "Zuletzt hinzugefügt".
