# Calibrazione dei modelli

Generata il 2027-01-01 su 29 stazioni nivometriche (Alto Adige: open data Provincia di Bolzano, CC0; Veneto: ARPAV – Centro Valanghe di Arabba) e 8296 giornate negli inverni 2023-24, 2024-25, 2025-26, 2026-27.

Neve misurata = aumento dell'altezza neve tra le 8:00 di un giorno e le 8:00 del giorno dopo (la neve che "resta", al netto dell'assestamento). Contano le giornate con almeno 1 cm misurato o previsto.

## Modelli

| Modello | Giornate con neve | Nevicate ≥5 cm | Fattore relativo | Errore medio (cm) | Peso |
|---|---|---|---|---|---|
| ICON · DWD (Germania) | 2485 | 1418 | ×1,06 | 4,9 | 0,91 |
| ICON-2I · ItaliaMeteo | 673 | 343 | ×0,88 | 3,9 | 1,12 |
| ECMWF (Europa) | 993 | 470 | ×1,01 | 4,1 | 1,07 |
| GFS · NOAA (USA) | 1787 | 930 | ×1,11 | 4,8 | 0,93 |
| Météo-France | 2273 | 1187 | ×0,97 | 4,6 | 0,96 |

Fattore relativo: corregge le differenze tra modelli (la media è 1). Peso > 1: sbaglia meno della media. Scala comune non applicata: ×1,01 (la neve misurata come aumento dell'altezza neve è sempre un po' meno di quella caduta).

## Nevicate di almeno 10 cm

Quanta neve prevedeva ogni modello rispetto a quella misurata (1 = giusto, 0,7 = il 30% in meno).

| Modello | 1 giorno prima | 2 giorni prima | 3 giorni prima |
|---|---|---|---|
| ICON · DWD (Germania) | 0,96 (642) | 0,67 (642) | 0,61 (642) |
| ICON-2I · ItaliaMeteo | 1,06 (242) | 0,83 (238) | – |
| ECMWF (Europa) | 0,91 (207) | 0,82 (219) | 0,6 (219) |
| GFS · NOAA (USA) | 0,78 (418) | 0,65 (413) | 0,71 (407) |
| Météo-France | 0,82 (485) | 0,72 (485) | 0,64 (485) |

## Verifica fuori campione

Per ogni inverno i fattori sono calcolati sugli altri inverni e messi alla prova su quello. "Prima" = mediana semplice dei modelli, "dopo" = Previsione FreeRide calibrata.

| Anticipo | Giornate | Errore medio prima → dopo | Nevicate ≥10 cm prese | Neve prevista nelle nevicate ≥10 cm | Falsi allarmi |
|---|---|---|---|---|---|
| 1 giorno/i | 2461 | 4 → 4,2 cm | 584 → 592 su 642 | 0,87 → 0,96 | 20 → 40 |
| 2 giorno/i | 2502 | 4,1 → 4,3 cm | 519 → 541 su 642 | 0,67 → 0,73 | 14 → 52 |
| 3 giorno/i | 2624 | 5,2 → 5,7 cm | 425 → 461 su 642 | 0,52 → 0,64 | 35 → 70 |

## Regimi dei venti (tutte le stazioni)

Rapporto tra neve misurata e prevista (mediana dei modelli, 1 giorno prima): sopra 1 i modelli sottostimano.

| Regime | Giornate | Misurata (cm) | Prevista (cm) | Rapporto |
|---|---|---|---|---|
| N | 202 | 1093 | 1206 | 0,91 |
| SW | 906 | 5692 | 5192 | 1,1 |
| SE | 394 | 5381 | 6078 | 0,89 |
| CALM | 600 | 2635 | 2429 | 1,08 |
| NE | 104 | 631 | 568 | 1,11 |
| W | 176 | 512 | 298 | 1,71 |

## Zona: Alto Adige (3339 giornate)

Nevicate di almeno 10 cm: neve prevista rispetto a quella misurata.

| Modello | 1 giorno | 2 giorni | 3 giorni |
|---|---|---|---|
| ICON · DWD (Germania) | 0,92 (173) | 0,67 (173) | 0,62 (173) |
| ICON-2I · ItaliaMeteo | 1,04 (83) | 0,8 (83) | – |
| ECMWF (Europa) | 0,93 (73) | 0,85 (76) | 0,68 (76) |
| GFS · NOAA (USA) | 0,8 (118) | 0,58 (116) | 0,64 (116) |
| Météo-France | 0,69 (173) | 0,64 (173) | 0,53 (173) |

Fattori usati dal sito per gli spot di questa zona (alta-badia, val-gardena, val-di-fassa, tre-cime, plan-de-corones, alpe-di-siusi, latemar, plose):

| Modello | Fattore | Peso |
|---|---|---|
| ICON · DWD (Germania) | ×1,02 | 0,96 |
| ICON-2I · ItaliaMeteo | ×0,91 | 1,1 |
| ECMWF (Europa) | ×0,93 | 1,09 |
| GFS · NOAA (USA) | ×1,06 | 0,96 |
| Météo-France | ×1,1 | 0,89 |

Verifica fuori campione a 1 giorno con i fattori di zona: nevicate ≥10 cm prese 156 → 159 su 173, falsi allarmi 10 → 28.

Regimi dei venti (rapporto misurata / prevista, 1 giorno prima):

| Regime | Giornate | Misurata (cm) | Prevista (cm) | Rapporto |
|---|---|---|---|---|
| N | 101 | 503 | 565 | 0,89 |
| SW | 344 | 1599 | 1697 | 0,94 |
| SE | 134 | 1447 | 1312 | 1,1 |
| CALM | 242 | 899 | 875 | 1,03 |
| NE | 36 | 89 | 145 | 0,62 |
| W | 78 | 254 | 144 | 1,76 |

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

## Veneto – precipitazione, tutte le giornate (4641 giornate)

Millimetri d'acqua previsti rispetto a quelli misurati dai pluviometri ARPAV in quota (giorno 0 → 24). Attenzione: con neve e vento i pluviometri catturano meno di quanto cade, quindi i valori assoluti tendono a far sembrare i modelli "generosi"; il confronto tra modelli e tra regimi resta valido.

Giornate con almeno 10 mm misurati:

| Modello | 1 giorno | 2 giorni | 3 giorni |
|---|---|---|---|
| ICON · DWD (Germania) | 1 (332) | 0,85 (332) | 0,87 (332) |
| ICON-2I · ItaliaMeteo | 1,03 (155) | 0,96 (152) | – |
| ECMWF (Europa) | 1,01 (120) | 0,88 (108) | 0,6 (108) |
| GFS · NOAA (USA) | 1,17 (332) | 1,17 (332) | 1,12 (332) |
| Météo-France | 1,18 (332) | 0,89 (332) | 0,84 (332) |

Regimi dei venti (mm misurati / previsti, 1 giorno prima):

| Regime | Giornate | Misurata (mm) | Prevista (mm) | Rapporto |
|---|---|---|---|---|
| SW | 503 | 3764 | 4843 | 0,78 |
| CALM | 393 | 1563 | 1948 | 0,8 |
| SE | 221 | 3550 | 4042 | 0,88 |
| N | 128 | 350 | 595 | 0,59 |
| W | 112 | 401 | 442 | 0,91 |
| NE | 45 | 137 | 251 | 0,54 |

## Veneto – precipitazione, solo giornate fredde (temperatura media ≤ 0 °C, precipitazione nevosa) (2474 giornate)

Millimetri d'acqua previsti rispetto a quelli misurati dai pluviometri ARPAV in quota (giorno 0 → 24). Attenzione: con neve e vento i pluviometri catturano meno di quanto cade, quindi i valori assoluti tendono a far sembrare i modelli "generosi"; il confronto tra modelli e tra regimi resta valido.

Giornate con almeno 10 mm misurati:

| Modello | 1 giorno | 2 giorni | 3 giorni |
|---|---|---|---|
| ICON · DWD (Germania) | 1,11 (171) | 0,86 (171) | 0,84 (171) |
| ICON-2I · ItaliaMeteo | 1,32 (62) | 0,96 (62) | – |
| ECMWF (Europa) | 1,01 (62) | 0,89 (62) | 0,56 (62) |
| GFS · NOAA (USA) | 1,25 (171) | 1,24 (171) | 1,19 (171) |
| Météo-France | 1,32 (171) | 0,92 (171) | 0,81 (171) |

Regimi dei venti (mm misurati / previsti, 1 giorno prima):

| Regime | Giornate | Misurata (mm) | Prevista (mm) | Rapporto |
|---|---|---|---|---|
| SW | 300 | 2122 | 2786 | 0,76 |
| CALM | 209 | 756 | 1077 | 0,7 |
| SE | 119 | 1773 | 2398 | 0,74 |
| N | 82 | 175 | 406 | 0,43 |
| W | 63 | 158 | 182 | 0,87 |
| NE | 25 | 91 | 202 | 0,45 |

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
- Veneto (precipitazione) – Rifugio Son Forca (rio Gere) (ARPAV-601), 2223 m, 6,4 km dallo spot più vicino
- Veneto (precipitazione) – Passo Monte Croce Comelico (ARPAV-91), 1621 m, 6,5 km dallo spot più vicino

Alto Adige: altezza neve alle 8:00, finestra di confronto 8:00 → 8:00. Veneto: neve fresca rilevata alle 8:00 dal Centro Valanghe di Arabba (stazioni automatiche e manuale di Arabba), finestra 8:00 → 8:00.
