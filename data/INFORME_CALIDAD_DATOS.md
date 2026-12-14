# Revisión de calidad de `causeofdeath.csv` (requerimiento 1)

## Conclusión

El **contenido** del dataset es correcto y coherente: no hay nulos, duplicados ni valores imposibles,
y los porcentajes suman exactamente 100 %. Lo que **no** está preparado es el **formato**: tal como
viene, una herramienta de visualización configurada en inglés lo importaría mal y distorsionaría los
valores. Además hay 36 causas sin muertes que conviene excluir del ranking.

## Comprobaciones superadas

| Comprobación | Resultado |
|---|---|
| Filas / columnas | 338 filas, 6 columnas (169 causas × 2 medidas) |
| Valores nulos | 0 |
| Filas duplicadas | 0 |
| Causa + medida repetidas | 0 (cada causa tiene exactamente sus 2 medidas) |
| Valores no numéricos en `Value` | 0 |
| Espacios sobrantes en nombres | 0 |
| Suma de "Percent of total deaths 2017" | 1,0000000067 (= 100 %) → no hay causas solapadas ni subtotales |
| Rango del porcentaje | 0 – 0,1596 (dentro de [0, 1]) |
| Rango de la variación anual | −18,1 % (tripanosomiasis africana) a +19,7 % (desastres naturales) |

## Problemas detectados y tratamiento

| # | Problema | Riesgo | Tratamiento |
|---|---|---|---|
| 1 | Fichero con **BOM UTF-8** y saltos de línea CRLF | La primera columna se lee como `﻿Location` | Lectura con `utf-8-sig`; salida en UTF-8 sin BOM |
| 2 | Separador **`;`** | Todo en una sola columna si se espera `,` | Lectura con `sep=";"`; salida con `,` |
| 3 | **Coma decimal** (`0,021157376`) | Se lee como texto o como 21 157 376 → **datos distorsionados** | Conversión explícita a punto decimal |
| 4 | 12 valores en **notación científica** (`1,43e-07`) | Con coma decimal muchas herramientas no los reconocen | Conversión numérica explícita con validación |
| 5 | Formato **largo** (2 filas por causa) | Para un ranking hace falta una fila por causa | Pivotado a formato ancho: `pct_muertes_2017` y `variacion_anual_2010_2017` |
| 6 | Valores en **tanto por uno** | Etiquetas confusas (0,16 en vez de 16 %) | Multiplicados ×100, sin redondear |
| 7 | Columnas `Location`, `Age`, `Sex` **constantes** (`Global`, `All ages`, `Both`) | Ninguno, no aportan información | Eliminadas (se citan en el título del gráfico) |
| 8 | **36 causas con 0 % de muertes** y variación 0 (acné, lumbalgia, ansiedad…) | Ruido en el ranking; su "variación 0" no es un dato real | Excluidas del fichero principal; se conservan en el completo |
| 9 | Ébola y Zika con muertes > 0 pero **variación exactamente 0** | Podría leerse como "estable" cuando es probablemente un dato no disponible | Se mantienen, con tendencia "Sin variación"; conviene mencionarlo en una nota |

### Nota de interpretación importante

La medida `Deaths annual % change 2010-2017` es una **tasa de variación anual** (media por año),
no la variación total del periodo. Por ejemplo, tuberculosis −3,25 % anual. En el gráfico debe
rotularse como "variación anual media 2010–2017" para no distorsionar el mensaje.

## Ficheros resultantes

- `data/clean/causas_muerte_2017.csv`: 133 causas con muertes, ordenadas por ranking.
  Columnas: `ranking, causa_es, causa, pct_muertes_2017, variacion_anual_2010_2017, tendencia` (`causa_es` = nombre en español, `causa` = original).
  Tendencia: 70 en descenso, 61 en aumento, 2 sin variación.
- `data/clean/causas_muerte_2017_completo.csv`: las 169 causas, por si se quiere justificar la exclusión.
- `scripts/limpieza_datos.py`: script reproducible que valida y genera ambos ficheros
  (`python scripts/limpieza_datos.py`).

## Top 10 tras la limpieza

| # | Causa | % muertes 2017 | Variación anual 2010–17 |
|---|---|---|---|
| 1 | Ischemic heart disease | 15,96 % | +0,39 % ▲ |
| 2 | Stroke | 11,02 % | −0,70 % ▼ |
| 3 | Chronic obstructive pulmonary disease | 5,72 % | −0,65 % ▼ |
| 4 | Lower respiratory infections | 4,57 % | −2,11 % ▼ |
| 5 | Alzheimer's disease and other dementias | 4,49 % | +2,47 % ▲ |
| 6 | Tracheal, bronchus, and lung cancer | 3,37 % | +0,95 % ▲ |
| 7 | Neonatal disorders | 3,19 % | −3,36 % ▼ |
| 8 | Diarrheal diseases | 2,81 % | −1,94 % ▼ |
| 9 | Diabetes mellitus | 2,45 % | +0,90 % ▲ |
| 10 | Cirrhosis and other chronic liver diseases | 2,36 % | −0,11 % ▼ |
