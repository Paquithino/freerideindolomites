# FreeRide in Dolomites

Web-app mobile-first per freerider: neve fresca, previsioni per pianificare (10 giorni), bollettini valanghe ufficiali e webcam di 22 spot delle Dolomiti.

## Avvio in VS Code
Serve Node.js 18 o più recente (https://nodejs.org).
1. Apri la cartella del progetto in VS Code (*File → Apri cartella*).
2. Apri il terminale (*Terminale → Nuovo terminale*) e la prima volta installa le dipendenze:
   ```
   npm install
   ```
3. Avvia l'anteprima:
   ```
   npm run dev
   ```
   Si apre il browser su http://localhost:5173. Ogni modifica salvata a HTML, CSS o JS si vede subito.
   Dal telefono sulla stessa rete Wi-Fi: usa l'indirizzo "Network" che compare nel terminale.

| Comando | Cosa fa |
|---|---|
| `npm run dev` | anteprima con aggiornamento automatico |
| `npm run build` | crea la versione da pubblicare nella cartella `dist/` |
| `npm run preview` | prova la versione di `dist/` |
| `npm run worker:dev` | avvia il backend Cloudflare in locale (http://localhost:8787) |
| `npm run worker:deploy` | pubblica il backend su Cloudflare |

## Layout
- **Mobile** (< 700 px): una colonna, menu in basso.
- **Tablet** (700–959 px): schede spot su due colonne.
- **Desktop** (≥ 960 px): logo e barra laterale a sinistra, contenuto a tutta larghezza.
  - Lista spot in **tabella** ordinabile (clic sull'intestazione di colonna) oppure a **schede** (pulsanti Tabella/Schede, la scelta viene ricordata).
  - La tabella nasconde da sola le colonne secondarie quando lo spazio è poco.
  - Da 1500 px: pannello riepilogo a destra (neve in arrivo, giornate migliori, valanghe, vento).
  - Da 1700 px: caratteri e spazi più grandi per i monitor ampi.
  - Scheda spot su due colonne; il grafico orario si adatta alla larghezza della colonna.
Le regole sono in fondo a `css/style.css` (sezioni TABLET e DESKTOP). Per provare: Chrome/Brave → F12 → icona telefono/tablet per cambiare larghezza.

## Struttura
```
index.html              pagina principale
html/info.html          guida: come leggere i dati, fonti, avvertenze
css/style.css           grafica (colori in :root all'inizio del file)
js/config.js            ← SPOT, WEBCAM, URL del worker: si modifica solo qui
js/pagine.js            ← indirizzi delle pagine, titoli e descrizioni per Google
js/state.js             stato e funzioni condivise
js/meteo.js             previsioni (Open-Meteo), indice Powder, pianificazione
js/valanghe.js          bollettini AINEVA / servizi provinciali (formato EAWS)
js/webcam.js            immagini webcam nel sito, panorami 360°, ingrandimento
js/app.js               viste e navigazione (#spot, #pianifica, #valanghe, #webcam, #spot-<id>)
public/                 file copiati così come sono (icona, manifest per installare l'app)
scripts/aggiorna-dati.mjs   automazione oraria dei dati
worker/                 mini-backend Cloudflare (facoltativo, solo webcam)
vite.config.js          configurazione dell'anteprima e della build
.github/workflows/      pubblicazione automatica su GitHub Pages
.vscode/                estensioni consigliate e avvio in Chrome
```

## Spot
29 spot: Dolomiti (Alto Adige, Trentino, Veneto) e Friuli Venezia Giulia
(Dolomiti Friulane: Forni di Sopra, Piancavallo · Alpi Carniche: Sappada, Zoncolan, Pramollo · Alpi Giulie: Sella Nevea, Tarvisio).
Per aggiungerne uno copia un blocco `{id:..., name:..., ...}` in `js/config.js` e cambia coordinate, quota e zone.

## Fonti
| Dato | Fonte | Come |
|---|---|---|
| Meteo in quota, neve oraria e 10 giorni | Open-Meteo (CC BY 4.0) | API pubblica, senza chiave |
| Previsione FreeRide | Open-Meteo, modelli separati: ICON (DWD), ICON-2I (ItaliaMeteo), ECMWF, GFS, Météo-France (`js/modelli.js`) | mediana + forbice min–max, rapporto neve/acqua variabile con la temperatura, regime dei venti a 700 hPa |
| Neve misurata | Stazioni automatiche Meteo Alto Adige e Meteotrentino, via avalanche.report (`weather_stations/stations.geojson`); stazioni nivometriche ARPAV Veneto, file XML in tempo reale (`meteo.arpa.veneto.it/meteo/dati_meteo/xml/`, CC BY 4.0, solo tramite automazione) | 3 stazioni più vicine per spot (entro 20 km, pesando il dislivello) |
| Valanghe | Bollettini ufficiali AINEVA (Veneto) e servizi provinciali Alto Adige/Trentino (membri AINEVA, pubblicati con Euregio), FVG | file EAWS da static.avalanche.report |
| Webcam | Panomax, feratel, realcam, meteocam (immagini usate da fassa.com e altabadia.org) | immagine diretta o tramite worker |

## Automazione dati (GitHub Actions)
Il file `.github/workflows/aggiorna-sito.yml` gira **ogni ora**, a ogni push su `main` e a mano (scheda Actions → "Aggiorna dati e sito" → Run workflow):
1. `scripts/aggiorna-dati.mjs` scarica meteo, 5 modelli (neve e vento), stazioni e bollettini, usando lo stesso codice del sito;
2. scrive `public/dati/ultimo.json` (~260 KB compresso): il sito lo legge all'apertura invece di scaricare tutto da solo;
3. ricostruisce e pubblica il sito su GitHub Pages;
4. una volta al giorno salva `archivio/AAAA-MM-GG.json` nel ramo **`dati`** (previsioni dei modelli + neve misurata), che servirà per calibrare la Previsione FreeRide.
Il bot scrive solo nel ramo `dati`: il ramo `main` resta tuo e `aggiorna freeride` non va in conflitto.

In locale:
```
npm run dati        # scarica i dati veri e scrive public/dati/ultimo.json (il sito in npm run dev lo usa)
npm run dati:demo   # stessa cosa con dati dimostrativi, senza internet
```
Se `public/dati/ultimo.json` manca o ha più di 3 ore, il sito scarica i dati direttamente (comodo in sviluppo).

## Neve per quota

`js/quote.js`: per ogni spot la previsione alle tre quote di `spot.q` (Vetta / Metà / Base), con neve, pioggia o mista decise ora per ora dalla temperatura alla quota e quota neve stimata dallo zero termico. I 5 modelli del confronto si scaricano ogni 3 ore (negli altri giri si riusano), così le richieste a Open-Meteo restano sotto i limiti anche con le tre quote.

## Calibrazione dei modelli

`npm run calibra` (o il workflow **Calibra i modelli** nella scheda Actions, che parte anche il 1° di ogni mese) confronta ciò che ogni modello prevedeva 1, 2 e 3 giorni prima (Open-Meteo Previous Runs API, archivio da gennaio 2024) con la neve misurata dalle stazioni nivometriche dell'Alto Adige (open data Provincia di Bolzano, CC0). Scrive nel ramo `dati`:

- `calibrazione.json` – fattore di correzione e peso di ogni modello, verifica inverno per inverno, effetto dei regimi dei venti;
- `calibrazione.md` – resoconto leggibile;
- `calibrazione-giornate.json` – tutte le giornate usate (per analisi future).

L'aggiornamento orario legge `calibrazione.json`, moltiplica i cm di ogni modello per il suo fattore e calcola la Previsione FreeRide come mediana pesata. Codice: `js/calibrazione.js` (calcoli) e `scripts/calibra.mjs` (download).

## Pubblicazione (una volta sola)
1. Carica il progetto su GitHub (VS Code → Controllo del codice sorgente → Pubblica / Sincronizza).
2. Repository **pubblico** (con GitHub gratuito Pages e Actions illimitate funzionano solo così).
3. Settings → Pages → Source: **GitHub Actions**.
4. Scheda Actions → "Aggiorna dati e sito" → **Run workflow**. Dopo 1–2 minuti il sito è su `https://<utente>.github.io/<repo>/`.
5. Se il salvataggio dell'archivio fallisce per permessi: Settings → Actions → General → Workflow permissions → "Read and write permissions".

## Worker (backend facoltativo, Cloudflare)
Serve se dal browser non si riescono a caricare bollettini o webcam (blocchi CORS o hotlink) e per avere una cache comune.
```
npx wrangler login
npm run worker:deploy
```
Poi in `js/config.js` imposta `WORKER_URL = "https://freeride-api.<tuo-account>.workers.dev"`.
In `wrangler.toml` metti in `ALLOWED_ORIGIN` l'indirizzo del sito. Il worker accetta immagini solo dagli host in `CAM_HOSTS`.
Piano gratuito: 100.000 richieste/giorno.

## Da controllare a inizio stagione
- Friuli VG: le zone del bollettino FVG sono abbinate per parole chiave (Dolomiti Friulane, Carniche, Giulie); verifica la riga "Zona" negli spot friulani.
- In ogni scheda spot la riga **"Zona: …"** del bollettino. Se compare "Zona non individuata", aggiungi l'ID o la parola chiave in `av.ids` / `av.kw`.
  Zone AINEVA Veneto già confermate: `IT-34-BL-01` Agordino-Zoldano, `IT-34-BL-02` Ampezzo-Cadore, `IT-34-BL-04` Cadore.
- Che le immagini webcam si vedano. Se no, attiva il worker.
- **Diritti webcam**: le immagini sono dei gestori. Per un uso pubblico è corretto chiedere il permesso (o usare i loro codici di embed) e mantenere il credito, già mostrato sotto ogni immagine.

## Dati neve del Veneto

La calibrazione usa anche la neve fresca giornaliera di 11 stazioni automatiche e della stazione manuale di Arabba, forniti dal **Centro Valanghe di Arabba (ARPAV)** su richiesta: vedi `dati-storici/LEGGIMI.md`.

## Test automatici

Due livelli, tutti offline (le fonti esterne vengono simulate, quindi i test non dipendono dal meteo del giorno):

| Comando | Cosa prova | Tempo |
|---|---|---|
| `npm run test:unit` | logica: calcoli neve per quota, calibrazione, giudizio della versione semplice, lettura XML ARPAV, bollettini valanghe (anche testi malevoli), controllo webcam, file prodotto dal robot, coerenza della configurazione | ~5 s |
| `npm run test:e2e` | il sito vero nel browser su **desktop**, **Android**, **telefono stretto (340 px)** e **iPhone/Safari**: home, versione semplice, pagina spot, Previsione, Valanghe, Webcam, lettura dei dati, pagina Info, assenza di scorrimento laterale e di errori JavaScript | ~3–5 min |
| `npm test` | tutti e due | |
| `npm run test:mobile` / `npm run test:desktop` | solo telefoni Android / solo desktop | |
| `npm run test:ui` | interfaccia grafica per guardare i test passo passo | |
| `npm run test:report` | report con le **foto di tutte le pagine** su ogni dispositivo | |

Prima volta sul computer: `npm install` e poi `npm run test:setup`, che dice quale browser verrà usato. Sul Mac i test usano **Brave** (o Chrome) già installato, perché Playwright non scarica il suo Chromium su macOS 12; per indicarne un altro: `CHROME_PATH="/percorso/browser" npm test`. Safari (WebKit) gira sui test di GitHub; sul Mac solo con `npm run test:safari` se il sistema lo supporta.

Su GitHub i test partono a ogni push su `main` (workflow **Test del sito**): se qualcosa si rompe il commit si segna con ❌ e il report si scarica dagli Artifacts del giro.

Struttura: `tests/unit/` (test veloci, `node --test`), `tests/e2e/` (Playwright), `tests/fixtures/` (bollettini di prova), `tests/server.mjs` (server statico per i test).

## Montagna in 3D (PeakVisor)

Ogni spot ha la sezione **Montagna in 3D**: il panorama 3D interattivo di [PeakVisor](https://peakvisor.com/api) incorporato nella pagina (si carica solo al tocco, ha lo schermo intero che funziona anche su iPhone).
Le inquadrature automatiche sono *Dall'alto* (700 m sopra la vetta dello spot) e *Dal paese*. Per aggiungere una vista studiata su una linea, in `js/config.js` aggiungi allo spot:

```js
pv: {nome: "Canale Holzer", lat: 46.5098, lng: 11.8187, alt: 2900, yaw: 30, pitch: -10, hfov: 60}
```

Il robot controlla ogni ora anche PeakVisor (riga `peakvisor:` nel log di Actions e in `npm run webcam`): se non risponde o non si lascia più incorporare, il sito mostra al posto del riquadro dei link che aprono il 3D in una nuova scheda.

(un oggetto o una lista). I valori si leggono dall'url di peakvisor.com/embed dopo aver sistemato la vista: `yaw` direzione −180…180, `pitch` −90…90, `hfov` zoom 140 (largo) … 4 (stretto).

## Pagine e Google

Ogni sezione e ogni spot ha il suo indirizzo vero (prima era tutto in una pagina con `#`):

| Indirizzo | Pagina |
|---|---|
| `/` | Home: in breve e spot |
| `/spot/`, `/spot/alto-adige/`, `/spot/veneto/`, `/spot/trentino/`, `/spot/friuli/` | Elenco spot, anche per zona |
| `/spot/<id>/` (28 pagine, es. `/spot/cortina/`) | Pagina dello spot |
| `/previsione/`, `/valanghe/`, `/webcam/`, `/guida/` | Sezioni |

- `npm run build` = `vite build` + `scripts/genera-pagine.mjs`, che crea una pagina HTML per ogni indirizzo con titolo, descrizione, link canonico, anteprima social, dati strutturati (schema.org) e il testo principale già scritto (neve, previsione, bollettino), più `sitemap.xml`, `robots.txt` e `404.html`. Su GitHub succede a ogni aggiornamento orario, quindi le pagine sono sempre fresche.
- Indirizzo del sito: variabile `SITO_URL` (Settings › Secrets and variables › Actions › **Variables**). Senza, si usa `https://paquithino.github.io/freerideindolomites/`. **Con il dominio nuovo** crea la variabile, per esempio `SITO_URL = https://www.tuodominio.it/`.
- I vecchi link con `#` (`#spot-cortina`, `#valanghe`) continuano a funzionare e portano alla pagina nuova.
- In sviluppo (`npm run dev`) gli indirizzi funzionano lo stesso. Per provare la build in locale: `SITO_URL=http://localhost:4173/ npm run build && npm run preview`.
- Google: registra il sito in **Google Search Console** e invia `sitemap.xml`. Su GitHub Pages senza dominio il file `robots.txt` non è alla radice del dominio, quindi conta solo la sitemap inviata a mano; con il dominio tuo vale anche robots.txt.

## Bollettino valanghe alle quote dello spot

Il sito non stima né modifica il pericolo: legge il bollettino ufficiale (formato CAAML) e lo confronta con le quote dello spot (base, metà, vetta, in `js/config.js`).
- Grado per quota (e per mattino/pomeriggio se il bollettino li distingue), problemi valanghivi che toccano le quote dello spot con esposizioni, tendenza: `livelliAQuote`, `quoteDelProblema`, `quoteSpotHTML` in `js/valanghe.js`.
- Se il bollettino indica le quote rispetto al "limite del bosco" (non in metri) si applica il grado più alto a tutte le quote e lo si scrive.
- Ogni spot è agganciato alla sua micro-regione con il codice ufficiale (`av.ids`, es. `IT-32-BZ-18-02` = Dolomiti di Gardena); le parole chiave (`av.kw`) restano come riserva.

## Versione inglese

Il sito esiste in italiano (predefinito) e in inglese. La lingua la decide l'indirizzo: tutto quello che inizia con `en/` è inglese
(`en/`, `en/forecast/`, `en/avalanches/`, `en/webcams/`, `en/spot/cortina/`, `en/guide/`, `en/contact/`, `en/precipitation/`).
Nella testata c'è il badge **IT | EN**: porta alla stessa pagina nell'altra lingua e ricorda la scelta sul dispositivo.

- **Testi dell'app**: nel codice si scrive sempre l'italiano dentro `t("…")`; la traduzione inglese sta in `js/lingua-en.js`
  (chiave = testo italiano). Se aggiungi un testo nuovo aggiungi anche la sua traduzione: il test `tests/unit/lingua.test.mjs` fallisce se ne manca una.
- **Guida, Contatti, Animazione precipitazioni**: il testo inglese sta in `html/en/parti/*.html`. Dopo aver cambiato quei file
  (o testata/piè di pagina delle pagine italiane) lancia `node scripts/crea-pagine-en.mjs`, che rigenera `html/en/*.html`.
- **Google**: `scripts/genera-pagine.mjs` crea tutte le pagine nelle due lingue, con `hreflang` e sitemap con le alternative.
- **Bollettini valanghe**: Alto Adige e Trentino in inglese (versione Euregio); Veneto e Friuli esistono solo in italiano e sono indicati come tali.

## Privacy, cookie, Google Analytics e Search Console

- **Font**: ospitati dal sito (`public/fonts/`), niente Google Fonts. Si scaricano una volta con `node scripts/scarica-font.mjs`.
- **Google Analytics 4**: metti l'ID (es. `G-ABC123XYZ`) in `GA_ID` in `js/config.js`. Senza ID non c'è banner e nessuno script di Google.
  Con l'ID compare il banner (Rifiuta / Accetta con la stessa evidenza, la × vale come rifiuto); Analytics si carica solo dopo "Accetta".
  La scelta vale 6 mesi; "Preferenze cookie" nel piè di pagina la riapre. Codice in `js/consenso.js`.
- **Search Console**: meglio la verifica del dominio con un record TXT nel DNS (OVH). In alternativa il codice del meta tag in `GOOGLE_VERIFICA` (`js/config.js`): `genera-pagine` lo aggiunge a tutte le pagine.
- **Informativa**: `html/privacy.html` (italiano) e `html/en/parti/privacy.html` (inglese, poi `node scripts/crea-pagine-en.mjs`).

## Diritti

© 2026 Francesco Fabbro. Tutti i diritti riservati. Il sito è stato ideato, progettato e realizzato da Francesco Fabbro, ingegnere informatico ([curriculum](https://paquithino.github.io)). Il codice è consultabile ma non riutilizzabile senza permesso scritto: vedi [LICENSE](LICENSE). I dati e le immagini di terzi restano dei rispettivi titolari.
