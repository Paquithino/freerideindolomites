# Calibrazione dei modelli

Generata il 2026-12-01 su 28 stazioni nivometriche (Alto Adige: open data Provincia di Bolzano, CC0; Veneto: ARPAV – Centro Valanghe di Arabba) e 8100 giornate negli inverni 2023-24, 2024-25, 2025-26, 2026-27.

Neve misurata = aumento dell'altezza neve tra le 8:00 di un giorno e le 8:00 del giorno dopo (la neve che "resta", al netto dell'assestamento). Contano le giornate con almeno 1 cm misurato o previsto.

## Modelli

| Modello | Giornate con neve | Nevicate ≥5 cm | Fattore relativo | Errore medio (cm) | Peso |
|---|---|---|---|---|---|
| ICON · DWD (Germania) | 2415 | 1379 | ×1,06 | 4,8 | 0,91 |
| ICON-2I · ItaliaMeteo | 631 | 318 | ×0,87 | 3,9 | 1,12 |
| ECMWF (Europa) | 923 | 432 | ×1,02 | 4,1 | 1,07 |
| GFS · NOAA (USA) | 1726 | 895 | ×1,12 | 4,7 | 0,94 |
| Météo-France | 2218 | 1154 | ×0,95 | 4,6 | 0,96 |

Fattore relativo: corregge le differenze tra modelli (la media è 1). Peso > 1: sbaglia meno della media. Scala comune non applicata: ×1,02 (la neve misurata come aumento dell'altezza neve è sempre un po' meno di quella caduta).

## Nevicate di almeno 10 cm

Quanta neve prevedeva ogni modello rispetto a quella misurata (1 = giusto, 0,7 = il 30% in meno).

| Modello | 1 giorno prima | 2 giorni prima | 3 giorni prima |
|---|---|---|---|
| ICON · DWD (Germania) | 0,96 (626) | 0,65 (626) | 0,6 (626) |
| ICON-2I · ItaliaMeteo | 1,06 (226) | 0,84 (222) | – |
| ECMWF (Europa) | 0,9 (191) | 0,82 (203) | 0,58 (203) |
| GFS · NOAA (USA) | 0,76 (402) | 0,65 (397) | 0,68 (391) |
| Météo-France | 0,83 (469) | 0,73 (469) | 0,65 (469) |

## Verifica fuori campione

Per ogni inverno i fattori sono calcolati sugli altri inverni e messi alla prova su quello. "Prima" = mediana semplice dei modelli, "dopo" = Previsione FreeRide calibrata.

| Anticipo | Giornate | Errore medio prima → dopo | Nevicate ≥10 cm prese | Neve prevista nelle nevicate ≥10 cm | Falsi allarmi |
|---|---|---|---|---|---|
| 1 giorno/i | 2370 | 4 → 4,1 cm | 569 → 574 su 626 | 0,87 → 0,92 | 20 → 26 |
| 2 giorno/i | 2458 | 4,1 → 4,2 cm | 504 → 511 su 626 | 0,67 → 0,72 | 14 → 39 |
| 3 giorno/i | 2539 | 5,2 → 5,5 cm | 415 → 437 su 626 | 0,52 → 0,62 | 35 → 57 |

## Regimi dei venti (tutte le stazioni)

Rapporto tra neve misurata e prevista (mediana dei modelli, 1 giorno prima): sopra 1 i modelli sottostimano.

| Regime | Giornate | Misurata (cm) | Prevista (cm) | Rapporto |
|---|---|---|---|---|
| N | 180 | 997 | 1047 | 0,95 |
| SW | 875 | 5433 | 4899 | 1,11 |
| SE | 394 | 5381 | 6078 | 0,89 |
| CALM | 591 | 2619 | 2408 | 1,09 |
| NE | 104 | 631 | 568 | 1,11 |
| W | 176 | 512 | 298 | 1,72 |

## Zona: Alto Adige (3143 giornate)

Nevicate di almeno 10 cm: neve prevista rispetto a quella misurata.

| Modello | 1 giorno | 2 giorni | 3 giorni |
|---|---|---|---|
| ICON · DWD (Germania) | 0,92 (157) | 0,62 (157) | 0,57 (157) |
| ICON-2I · ItaliaMeteo | 1,07 (67) | 0,83 (67) | – |
| ECMWF (Europa) | 0,9 (57) | 0,88 (60) | 0,63 (60) |
| GFS · NOAA (USA) | 0,73 (102) | 0,55 (100) | 0,54 (100) |
| Météo-France | 0,69 (157) | 0,65 (157) | 0,53 (157) |

Fattori usati dal sito per gli spot di questa zona (alta-badia, val-gardena, val-di-fassa, tre-cime, plan-de-corones, alpe-di-siusi, latemar, plose):

| Modello | Fattore | Peso |
|---|---|---|
| ICON · DWD (Germania) | ×1,04 | 0,94 |
| ICON-2I · ItaliaMeteo | ×0,87 | 1,12 |
| ECMWF (Europa) | ×0,94 | 1,09 |
| GFS · NOAA (USA) | ×1,1 | 0,96 |
| Météo-France | ×1,06 | 0,89 |

Verifica fuori campione a 1 giorno con i fattori di zona: nevicate ≥10 cm prese 141 → 145 su 157, falsi allarmi 10 → 29.

Regimi dei venti (rapporto misurata / prevista, 1 giorno prima):

| Regime | Giornate | Misurata (cm) | Prevista (cm) | Rapporto |
|---|---|---|---|---|
| N | 79 | 407 | 406 | 1 |
| SW | 313 | 1340 | 1404 | 0,95 |
| SE | 134 | 1447 | 1312 | 1,1 |
| CALM | 233 | 882 | 854 | 1,03 |
| NE | 36 | 89 | 145 | 0,62 |
| W | 78 | 254 | 143 | 1,77 |

## Zona: Veneto (4957 giornate)

Nevicate di almeno 10 cm: neve prevista rispetto a quella misurata.

| Modello | 1 giorno | 2 giorni | 3 giorni |
|---|---|---|---|
| ICON · DWD (Germania) | 0,98 (469) | 0,67 (469) | 0,61 (469) |
| ICON-2I · ItaliaMeteo | 1,06 (159) | 0,84 (155) | – |
| ECMWF (Europa) | 0,9 (134) | 0,8 (143) | 0,56 (143) |
| GFS · NOAA (USA) | 0,77 (300) | 0,68 (297) | 0,73 (291) |
| Météo-France | 0,9 (312) | 0,77 (312) | 0,7 (312) |

Fattori usati dal sito per gli spot di questa zona (cortina, cadore, marmolada, sella, pordoi, san-martino, val-zoldana, arabba, lagazuoi, giau, civetta, san-pellegrino, sappada, forni-di-sopra, piancavallo, zoncolan, pramollo, sella-nevea, tarvisio):

| Modello | Fattore | Peso |
|---|---|---|
| ICON · DWD (Germania) | ×1,06 | 0,9 |
| ICON-2I · ItaliaMeteo | ×0,87 | 1,12 |
| ECMWF (Europa) | ×1,07 | 1,07 |
| GFS · NOAA (USA) | ×1,12 | 0,93 |
| Météo-France | ×0,9 | 0,99 |

Verifica fuori campione a 1 giorno con i fattori di zona: nevicate ≥10 cm prese 428 → 434 su 469, falsi allarmi 10 → 10.

Regimi dei venti (rapporto misurata / prevista, 1 giorno prima):

| Regime | Giornate | Misurata (cm) | Prevista (cm) | Rapporto |
|---|---|---|---|---|
| SW | 562 | 4093 | 3495 | 1,17 |
| SE | 260 | 3934 | 4767 | 0,83 |
| CALM | 358 | 1737 | 1555 | 1,12 |
| W | 98 | 258 | 154 | 1,67 |
| NE | 68 | 541 | 423 | 1,28 |
| N | 101 | 590 | 641 | 0,92 |

## Veneto – precipitazione, tutte le giornate (3911 giornate)

Millimetri d'acqua previsti rispetto a quelli misurati dai pluviometri ARPAV in quota (giorno 0 → 24). Attenzione: con neve e vento i pluviometri catturano meno di quanto cade, quindi i valori assoluti tendono a far sembrare i modelli "generosi"; il confronto tra modelli e tra regimi resta valido.

Giornate con almeno 10 mm misurati:

| Modello | 1 giorno | 2 giorni | 3 giorni |
|---|---|---|---|
| ICON · DWD (Germania) | 0,91 (194) | 0,79 (194) | 0,76 (194) |
| ICON-2I · ItaliaMeteo | 0,96 (119) | 0,96 (116) | – |
| ECMWF (Europa) | 0,9 (87) | 0,82 (75) | 0,6 (75) |
| GFS · NOAA (USA) | 1,15 (287) | 1,18 (287) | 1,14 (287) |
| Météo-France | 1,19 (87) | 1 (87) | 0,75 (87) |

Regimi dei venti (mm misurati / previsti, 1 giorno prima):

| Regime | Giornate | Misurata (mm) | Prevista (mm) | Rapporto |
|---|---|---|---|---|
| SW | 444 | 3321 | 4041 | 0,82 |
| CALM | 358 | 1422 | 1893 | 0,75 |
| SE | 194 | 3206 | 3653 | 0,88 |
| N | 126 | 260 | 544 | 0,48 |
| W | 102 | 269 | 568 | 0,47 |
| NE | 40 | 117 | 186 | 0,63 |

## Veneto – precipitazione, solo giornate fredde (temperatura media ≤ 0 °C, precipitazione nevosa) (2303 giornate)

Millimetri d'acqua previsti rispetto a quelli misurati dai pluviometri ARPAV in quota (giorno 0 → 24). Attenzione: con neve e vento i pluviometri catturano meno di quanto cade, quindi i valori assoluti tendono a far sembrare i modelli "generosi"; il confronto tra modelli e tra regimi resta valido.

Giornate con almeno 10 mm misurati:

| Modello | 1 giorno | 2 giorni | 3 giorni |
|---|---|---|---|
| ICON · DWD (Germania) | 1,01 (98) | 0,75 (98) | 0,79 (98) |
| ICON-2I · ItaliaMeteo | 1,26 (48) | 0,94 (48) | – |
| ECMWF (Europa) | 0,91 (48) | 0,85 (48) | 0,55 (48) |
| GFS · NOAA (USA) | 1,27 (157) | 1,26 (157) | 1,23 (157) |
| Météo-France | 1,46 (48) | 1,01 (48) | 0,65 (48) |

Regimi dei venti (mm misurati / previsti, 1 giorno prima):

| Regime | Giornate | Misurata (mm) | Prevista (mm) | Rapporto |
|---|---|---|---|---|
| SW | 282 | 2069 | 2570 | 0,81 |
| CALM | 209 | 744 | 1156 | 0,64 |
| SE | 111 | 1642 | 2186 | 0,75 |
| N | 89 | 169 | 421 | 0,4 |
| W | 54 | 86 | 152 | 0,57 |
| NE | 25 | 91 | 161 | 0,57 |

## Stazioni usate

- Alto Adige – Nova Ponente Obereggen (78480SF), 2125 m, 0,9 km dallo spot più vicino
- Alto Adige – Badia Piz La Ila (61690SF), 2050 m, 1,2 km dallo spot più vicino
- Alto Adige – Sesto Prati di Croda Rossa (91180SF), 1910 m, 2,4 km dallo spot più vicino
- Alto Adige – Alpe di Siusi Zallinger (74200MS), 2055 m, 5,5 km dallo spot più vicino
- Alto Adige – Passo di Costalunga (78110MS), 1715 m, 6,4 km dallo spot più vicino
- Alto Adige – Longiarù Passo Poma (62270SF), 2297 m, 9,3 km dallo spot più vicino
- Alto Adige – Braies Alpe Cavallo (42830SF), 2340 m, 10,1 km dallo spot più vicino
- Veneto – Passo Falzarego (ARPAV-347), 1988 m, – km dallo spot più vicino
- Veneto – Monti Alti di Ornella (ARPAV-382), 2227 m, – km dallo spot più vicino
- Veneto – Cima Pradazzo (ARPAV-383), 2195 m, – km dallo spot più vicino
- Veneto – Col dei Baldi (ARPAV-384), 1913 m, – km dallo spot più vicino
- Veneto – Ra Valles (ARPAV-385), 2592 m, – km dallo spot più vicino
- Veneto – Casera Doana (ARPAV-389), 1887 m, – km dallo spot più vicino
- Veneto – Monte Piana (ARPAV-394), 2262 m, – km dallo spot più vicino
- Veneto – Monte Cherz (ARPAV-602), 2010 m, – km dallo spot più vicino
- Veneto – Pale di San Martino (ARPAV-641), 2580 m, – km dallo spot più vicino
- Veneto – Tre Cime di Lavaredo (ARPAV-642), 2375 m, – km dallo spot più vicino
- Veneto – Val Visdende (ARPAV-688), 2001 m, – km dallo spot più vicino
- Veneto – Arabba (ARPAV-arabba), 1630 m, – km dallo spot più vicino
- Veneto (precipitazione) – Passo Falzarego (ARPAV-37), 2090 m, 0,7 km dallo spot più vicino
- Veneto (precipitazione) – Passo Pordoi (ARPAV-80), 2154 m, 1,2 km dallo spot più vicino
- Veneto (precipitazione) – Misurina (ARPAV-238), 1743 m, 2,4 km dallo spot più vicino
- Veneto (precipitazione) – Passo Valles (ARPAV-203), 2042 m, 4,6 km dallo spot più vicino
- Veneto (precipitazione) – Ponte Rio Cordon (Selva di Cadore) (ARPAV-505), 1764 m, 4,8 km dallo spot più vicino
- Veneto (precipitazione) – Pescul (ARPAV-132), 1402 m, 5 km dallo spot più vicino
- Veneto (precipitazione) – Pian del Crep (Val di Zoldo) (ARPAV-55), 1741 m, 5,2 km dallo spot più vicino
- Veneto (precipitazione) – Faloria (ARPAV-47), 2235 m, 5,4 km dallo spot più vicino
- Veneto (precipitazione) – Passo Monte Croce Comelico (ARPAV-91), 1621 m, 6,5 km dallo spot più vicino

Alto Adige: altezza neve alle 8:00, finestra di confronto 8:00 → 8:00. Veneto: neve fresca rilevata alle 8:00 dal Centro Valanghe di Arabba (stazioni automatiche e manuale di Arabba), finestra 8:00 → 8:00.
