# madeoff.md – Registro de lo realizado (Actividad 2, Visualización Interactiva de la Información)

Fecha: 14/12/2026 · Asistente: Claude (Anthropic, Opus 5.5)
Repositorio: `miguelangel180/unir-tia-actividad2`, rama `claude/project-thread-wfnwj3`

## Resumen

A partir del enunciado (`act2_infovis_v01.docx`) y del dataset `causeofdeath.csv` se han realizado, en este orden:

1. Revisión de calidad y limpieza de los datos (requerimiento 1).
2. Visualización del ranking de causas de muerte y su tendencia (requerimiento 2).
3. Borrador de la declaración de uso de IA (Criterio 2 de la rúbrica).
4. Documento final de la entrega en Word y PDF.
5. Análisis extra de las causas que más aumentan y disminuyen.
6. Revisión del documento contra la rúbrica y ajustes.

---

## 1. Revisión y limpieza de los datos

**Petición:** "revisa si los datos están depurados o hay que hacer alguna limpieza".

**Conclusión:** el contenido es correcto, pero el formato necesitaba preparación para no distorsionar la visualización.

- **Comprobaciones superadas:**
  - 338 filas × 6 columnas (169 causas × 2 medidas).
  - 0 nulos, 0 duplicados y 0 valores no numéricos.
  - Los porcentajes suman el 100 %.
- **Problemas detectados y tratamiento:**
  1. BOM UTF-8 y saltos de línea CRLF → lectura con `utf-8-sig`.
  2. Separador `;` → salida con `,`.
  3. Coma decimal (`0,0211`) → conversión explícita a punto decimal.
  4. 12 valores en notación científica (`1,43e-07`) → conversión numérica validada.
  5. Formato largo (2 filas por causa) → pivotado a una fila por causa.
  6. Valores en tanto por uno → multiplicados por 100, sin redondear.
  7. `Location`, `Age` y `Sex` constantes → eliminadas.
  8. 36 causas con 0 % de muertes → excluidas del ranking.
  9. Ébola y Zika con variación exactamente 0 → mantenidas como "Sin variación".
- **Nota de interpretación:** la variación es una *tasa anual media 2010–2017*, no la variación total del periodo.
- **Resultado:** 133 causas (70 en descenso, 61 en aumento y 2 sin variación).
- **Decisión del usuario:** al principio se mantuvieron los nombres en inglés; después se tradujeron al español (ver apartado 7).

Ficheros: `scripts/limpieza_datos.py`, `data/clean/causas_muerte_2017.csv`, `data/clean/causas_muerte_2017_completo.csv`, `data/INFORME_CALIDAD_DATOS.md`.

## 2. Visualización (ranking y tendencia)

- Gráfico de las 20 principales causas, que suman el 73,1 % de las muertes. Una nota indica que las 113 restantes suman el 26,9 %.
- Dos paneles que comparten las causas, cada uno con su escala lineal desde 0:
  - Izquierda: % de muertes en 2017.
  - Derecha: variación anual media 2010–2017, en barras divergentes desde 0.
- Rojo y ▲ significan aumento; azul y ▼, descenso. La paleta se validó para daltonismo.
- Las etiquetas muestran dos decimales para evitar empates falsos en el ranking.
- Se verificó por programa que los valores coinciden con el CSV original (diferencia máxima de 10⁻¹⁵).

Ficheros: `scripts/visualizacion.py`, `figuras/ranking_causas_muerte_top20.{png,svg,pdf}`.

## 3. Declaración de uso de IA (borrador)

- Sigue los 3 apartados de la plantilla, con Arial 12, interlineado 1,5 y un máximo de 2 páginas.
- Se entrega como documento independiente en `/mnt/project-files/declaracion_ia/` y también como anexo del documento final.

## 4. Documento final (Word y PDF)

Archivos `entrega/Actividad2_Causas_de_muerte.docx` y `.pdf` (7 páginas), con este contenido:

1. Portada.
2. Introducción y objetivo.
3. Estructuración y preparación de los datos.
4. Visualización y decisiones de diseño.
5. Lectura del gráfico.
6. Análisis complementario.
7. Conclusiones.
8. Anexo con la declaración de IA.

Generador: `scripts/generar_documento.js`.

## 5. Análisis extra: mayores aumentos y descensos

- **Entre las 133 causas:**
  - Suben más: desastres naturales (+19,71 %), calor y frío extremos (+8,88 %), dengue (+3,63 %), conflictos y terrorismo (+3,26 %).
  - Bajan más: tripanosomiasis africana (−18,12 %), sarampión (−13,51 %), difteria (−13,50 %), tétanos (−11,21 %).
- **Matiz:** estas causas pesan menos del 0,3 % de las muertes, así que una tasa alta no implica muchas muertes.
- **Entre las causas con al menos el 1 % de las muertes:**
  - Suben: demencias (+2,47 %), cardiopatía hipertensiva (+2,42 %), enfermedad renal crónica (+1,74 %).
  - Bajan: VIH/sida (−4,57 %), malaria (−4,52 %), trastornos neonatales (−3,36 %), tuberculosis (−3,25 %).
- **Patrón:** encaja con la transición epidemiológica: las infecciones retroceden y las enfermedades crónicas y ligadas a la edad avanzan.

Ficheros: `scripts/analisis_tendencias.py`, `figuras/mayores_cambios.{png,svg,pdf}`.

## 6. Revisión contra la rúbrica

| Criterio | Peso | Estado |
|---|---|---|
| 1. Datos estructurados correctamente | 20 % | ✅ Apartado 2 |
| 2. Declaración de uso de IA | 10 % | ⚠️ Incluida; falta completar la parte personal |
| 3. Gráfico claro (ranking y evolución) sin sobrecarga | 60 % | ✅ Figura 1 y apartados 3.1 y 3.2 (más el extra 3.3) |
| 4. Solución sencilla y elegante | 10 % | ✅ |
| Entrega en PDF | – | ✅ |

Ajustes hechos durante la revisión:
- Se añadió la URL de origen del dataset.
- El anexo de IA se pasó a Arial 12 con interlineado 1,5.

## 7. Nombres de las causas en español

- Tabla de correspondencia `data/ref/traduccion_causas.csv` con las 169 causas.
- El CSV limpio incluye ahora la columna `causa_es` y conserva `causa` (el original en inglés) para la trazabilidad.
- Las figuras 1 y 2, las tablas y el texto del documento usan los nombres en español.
- El documento se reajustó y queda en 7 páginas.

## Pendiente (a completar por el estudiante, marcado en rojo en el documento)

- [ ] Nombre del estudiante o del grupo en la portada.
- [ ] Valoración crítica propia en la declaración de IA.
- [ ] Enlace a la conversación o capturas de pantalla como evidencia.
- [ ] Exportar el PDF final tras completar lo anterior.

## Cómo reproducir

```bash
pip install pandas matplotlib
python scripts/limpieza_datos.py
python scripts/visualizacion.py 20
python scripts/analisis_tendencias.py
node scripts/generar_documento.js   # requiere el paquete npm "docx"; rutas absolutas del entorno original
```
