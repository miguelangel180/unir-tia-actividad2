const fs = require('fs');
const d = require('docx');
const {Document, Packer, Paragraph, TextRun, HeadingLevel, ImageRun, Table, TableRow, TableCell, WidthType, ShadingType, AlignmentType, LevelFormat, PageBreak, BorderStyle, Footer, PageNumber} = d;
const P = (t, o={}) => new Paragraph({alignment: AlignmentType.JUSTIFIED, spacing:{after:120, line:300}, ...o, children: Array.isArray(t)? t : [new TextRun(t)]});
const PA = (t) => new Paragraph({alignment: AlignmentType.JUSTIFIED, spacing:{after:120, line:360}, children: Array.isArray(t)? t : [new TextRun({text:t, size:24})]});
const T12 = t => new TextRun({text:t, size:24});
const B12 = t => new TextRun({text:t, size:24, bold:true});
const B = t => new TextRun({text:t, bold:true});
const T = t => new TextRun(t);
const H1 = t => new Paragraph({heading: HeadingLevel.HEADING_1, children:[new TextRun(t)]});
const H2 = t => new Paragraph({heading: HeadingLevel.HEADING_2, children:[new TextRun(t)]});
const LI = (runs) => new Paragraph({numbering:{reference:'b', level:0}, spacing:{after:60, line:288}, children: typeof runs==='string'?[T(runs)]:runs});
const border = {style: BorderStyle.SINGLE, size: 4, color: 'BFBFBF'};
const borders = {top:border,bottom:border,left:border,right:border};
function table(widths, rows) {
  const total = widths.reduce((a,b)=>a+b,0);
  return new Table({width:{size:total,type:WidthType.DXA}, columnWidths:widths, rows: rows.map((r,i)=> new TableRow({tableHeader:i===0, cantSplit:true, children: r.map((c,j)=> new TableCell({borders, width:{size:widths[j],type:WidthType.DXA}, margins:{top:60,bottom:60,left:100,right:100},
    shading: i===0? {type:ShadingType.CLEAR, fill:'1F3864', color:'auto'} : (i%2===0? {type:ShadingType.CLEAR, fill:'F2F2F2', color:'auto'}:undefined),
    children:[new Paragraph({children:[new TextRun({text:c, bold:i===0, color:i===0?'FFFFFF':'191919', size:18})]})]}))}))});
}
const W = 9026; // A4 con márgenes de 2,54 cm
const img = fs.readFileSync('/home/user/repo/figuras/ranking_causas_muerte_top20.png');
const img2 = fs.readFileSync('/home/user/repo/figuras/mayores_cambios.png');

const problemas = [
  ['#','Problema detectado','Riesgo','Tratamiento aplicado'],
  ['1','Fichero con BOM UTF-8 y saltos de línea CRLF','La primera columna se lee como "﻿Location"','Lectura con codificación utf-8-sig; salida en UTF-8 sin BOM'],
  ['2','Separador ";"','Todo el registro queda en una sola columna','Lectura con sep=";"; salida con ","'],
  ['3','Coma decimal (0,021157376)','Se lee como texto o como 21.157.376: datos distorsionados','Conversión explícita a punto decimal'],
  ['4','12 valores en notación científica (1,43e-07)','Muchas herramientas no los reconocen con coma decimal','Conversión numérica con validación de errores'],
  ['5','Formato largo: 2 filas por causa (una por medida)','No permite ordenar ni comparar las dos medidas por causa','Pivotado a formato ancho: una fila por causa'],
  ['6','Valores en tanto por uno (0,1596)','Etiquetas confusas','Multiplicados por 100, sin redondear'],
  ['7','Location, Age y Sex constantes (Global, All ages, Both)','No aportan información','Eliminadas; se indican en el título y la fuente'],
  ['8','36 causas con 0 % de muertes y variación 0','Ruido en el ranking; su variación 0 no es un dato real','Excluidas del ranking (se conservan en un fichero completo)'],
  ['9','Ébola y Zika: muertes > 0 pero variación exactamente 0','Podría leerse como "estable" cuando es probablemente un dato ausente','Se mantienen con tendencia "Sin variación"'],
];
const comprob = [
  ['Comprobación','Resultado'],
  ['Registros y columnas','338 filas × 6 columnas (169 causas × 2 medidas)'],
  ['Valores nulos / filas duplicadas','0 / 0'],
  ['Causa + medida repetidas','0 (cada causa tiene exactamente sus dos medidas)'],
  ['Valores no numéricos en Value','0'],
  ['Suma de "Percent of total deaths 2017"','1,0000000067 (= 100 %): no hay subtotales ni causas solapadas'],
  ['Rango del porcentaje de muertes','0 % – 15,96 %'],
  ['Rango de la variación anual 2010–2017','−18,1 % (tripanosomiasis africana) a +19,7 % (desastres naturales)'],
];
const estructura = [
  ['Columna','Tipo','Descripción'],
  ['ranking','entero','Posición según el % de muertes (1 = mayor)'],
  ['causa','texto','Causa de muerte (nombre original del dataset)'],
  ['pct_muertes_2017','decimal','% del total de muertes mundiales en 2017'],
  ['variacion_anual_2010_2017','decimal','Variación anual media del nº de muertes 2010–2017, en %'],
  ['tendencia','categoría','Aumento / Descenso / Sin variación (según el signo de la variación)'],
];
const top = [['#','Causa','% muertes 2017','Var. anual','Tendencia']];
const csv = fs.readFileSync('/home/user/repo/data/clean/causas_muerte_2017.csv','utf8').trim().split('\n').slice(1,11);
const es = (x,dec,s)=> (s&&x>=0?'+':'') + x.toFixed(dec).replace('.',',').replace('-','−');
for (const l of csv) { const m = l.match(/^(\d+),("?)(.*)\2,([-\d.e]+),([-\d.e]+),(.*)$/); top.push([m[1], m[3], es(+m[4],2)+' %', es(+m[5],2,true)+' %', m[6]]); }

const children = [
  new Paragraph({spacing:{before:2400, after:240}, alignment:AlignmentType.CENTER, children:[new TextRun({text:'Actividad 2. Laboratorio', bold:true, size:48, color:'1F3864'})]}),
  new Paragraph({alignment:AlignmentType.CENTER, spacing:{after:600}, children:[new TextRun({text:'Causas de muerte en el mundo (2017): preparación de los datos y visualización del ranking y su evolución', size:28, color:'404040'})]}),
  new Paragraph({alignment:AlignmentType.CENTER, spacing:{after:120}, children:[new TextRun({text:'Visualización Interactiva de la Información', size:24})]}),
  new Paragraph({alignment:AlignmentType.CENTER, spacing:{after:120}, children:[new TextRun({text:'UNIR', size:24})]}),
  new Paragraph({alignment:AlignmentType.CENTER, spacing:{before:600, after:120}, children:[new TextRun({text:'[Nombre y apellidos del estudiante / grupo]', size:24, color:'C00000'})]}),
  new Paragraph({alignment:AlignmentType.CENTER, children:[new TextRun({text:'Diciembre de 2026', size:24})]}),
  new Paragraph({children:[new PageBreak()]}),

  H1('1. Introducción y objetivo'),
  P('El dataset causeofdeath.csv (disponible en https://yusef.es/dataset/causeofdeath.csv) recoge, a nivel mundial y para el año 2017, el porcentaje de muertes atribuido a cada causa de fallecimiento y la variación porcentual anual del número de muertes por cada causa entre 2010 y 2017. La actividad pide dos tareas:'),
  LI([B('Estructurar y preparar los datos'), T(' para su visualización (apartado 2).')]),
  LI([B('Elaborar una visualización'), T(' que permita identificar el ranking de causas por porcentaje de muertes y si cada causa está en aumento o en descenso (apartado 3). Como valor añadido, se incluye un análisis de las causas que más aumentan y disminuyen (apartado 3.3).')]),
  P('El enunciado insiste en que la visualización no represente datos distorsionados. Por eso todo el tratamiento se ha hecho con un script reproducible en Python (pandas) que valida los datos en cada paso. El código está disponible en el repositorio github.com/miguelangel180/unir-tia-actividad2.'),

  H1('2. Estructuración y preparación de los datos'),
  H2('2.1. Revisión de la calidad del dataset original'),
  P('Antes de transformar nada se comprobó la integridad del contenido. Los resultados muestran que los valores del dataset son correctos y coherentes:'),
  table([3400, 5626], comprob),
  P('', {spacing:{after:60}}),
  P('El contenido no necesita depuración, pero el formato sí. Tal como viene, una herramienta configurada con la notación inglesa (Excel, Tableau, Power BI, etc.) importaría mal los valores y distorsionaría la visualización.'),
  H2('2.2. Problemas detectados y tratamiento'),
  table([400, 2700, 2800, 3126], problemas),
  P('', {spacing:{after:60}}),
  P([B('Nota de interpretación. '), T('La medida "Deaths annual % change 2010-2017" es una tasa de variación anual media, no la variación total del periodo. Por ejemplo, el −3,25 % de la tuberculosis significa que sus muertes bajaron de media un 3,25 % cada año. Por ello, en el gráfico se rotula como "variación anual media 2010–2017".')]),
  H2('2.3. Estructura final de los datos'),
  P('El resultado es un fichero en formato estándar (UTF-8, separador coma y punto decimal) con 133 causas, una fila por causa, ordenadas por ranking:'),
  table([2700, 1200, 5126], estructura),
  P('', {spacing:{after:60}}),
  P('De las 133 causas, 70 están en descenso, 61 en aumento y 2 sin variación. Las diez primeras del ranking son:'),
  table([500, 4126, 1600, 1400, 1400], top),
  P('', {spacing:{after:60}}),
  P('Para garantizar que no hay distorsión, se comparó por programa cada valor del fichero final con el original. La diferencia máxima es del orden de 10⁻¹⁵, que corresponde al redondeo de la aritmética de coma flotante.'),

  new Paragraph({children:[new PageBreak()]}),
  H1('3. Visualización propuesta'),
  new Paragraph({alignment:AlignmentType.CENTER, spacing:{after:120}, children:[new ImageRun({type:'png', data:img, transformation:{width:601, height:459}, altText:{title:'Ranking', description:'Las 20 principales causas de muerte en 2017 y su variación anual media 2010-2017', name:'grafico'}})]}),
  new Paragraph({alignment:AlignmentType.CENTER, spacing:{after:240}, children:[new TextRun({text:'Figura 1. Las 20 principales causas de muerte en el mundo (2017) y su tendencia 2010–2017.', italics:true, size:18, color:'595959'})]}),
  H2('3.1. Decisiones de diseño'),
  LI([B('Ranking con barras horizontales ordenadas. '), T('Es la forma más precisa de comparar magnitudes: todas las barras parten de la misma línea base y los nombres largos se leen sin girar el texto. El número de posición acompaña a cada causa.')]),
  LI([B('Dos paneles que comparten las causas, cada uno con su escala. '), T('El % de muertes y la variación anual son magnitudes distintas. Mezclarlas en un mismo eje o usar un doble eje distorsionaría la comparación. Ambos ejes son lineales y empiezan en 0.')]),
  LI([B('La variación se muestra como barra divergente desde 0. '), T('Las barras hacia la derecha indican aumento y las barras hacia la izquierda, descenso. Se entiende de un vistazo sin necesidad de leer cifras.')]),
  LI([B('Un único código de color con doble codificación. '), T('El rojo indica aumento y el azul, descenso, en los dos paneles. Además, cada etiqueta lleva ▲ o ▼ y el signo, para que el gráfico se pueda leer sin depender del color (daltonismo o impresión en blanco y negro). La paleta se ha validado para las distintas formas de daltonismo.')]),
  LI([B('Top 20 en lugar de las 133 causas. '), T('Las 20 primeras suman el 73,1 % de las muertes. Representarlas todas sobrecargaría el gráfico con barras casi invisibles. Una nota al pie indica que las 113 restantes suman el 26,9 %, de modo que no se oculta información.')]),
  LI([B('Etiquetas directas y elementos mínimos. '), T('Cada barra muestra su valor exacto (dos decimales, para que no aparezcan empates falsos en el ranking). La rejilla es tenue y no hay adornos.')]),
  H2('3.2. Lectura del gráfico'),
  LI('Las enfermedades cardiovasculares dominan el ranking: la cardiopatía isquémica (15,96 %) y el ictus (11,02 %) causan juntos más de una de cada cuatro muertes.'),
  LI('Entre las 20 primeras causas, 8 están en aumento y 12 en descenso. Las que más crecen están ligadas al envejecimiento y al estilo de vida: alzhéimer y otras demencias (+2,47 % anual), cardiopatía hipertensiva (+2,42 %) y enfermedad renal crónica (+1,74 %).'),
  LI('Las mayores reducciones corresponden a enfermedades infecciosas y neonatales: VIH/sida (−4,57 % anual), trastornos neonatales (−3,36 %) y tuberculosis (−3,25 %).'),

  H2('3.3. Análisis complementario: causas que más aumentan y más disminuyen'),
  P('Como complemento al ranking, se ha analizado qué causas han cambiado más entre 2010 y 2017, considerando las 133 causas con muertes. En conjunto, 70 causas están en descenso y suman el 53,9 % de las muertes, y 61 están en aumento y suman el 46,1 %.'),
  new Paragraph({alignment:AlignmentType.CENTER, spacing:{after:120}, children:[new ImageRun({type:'png', data:img2, transformation:{width:601, height:448}, altText:{title:'Mayores cambios', description:'Las 10 causas que más aumentan y las 10 que más disminuyen 2010-2017', name:'grafico2'}})]}),
  new Paragraph({alignment:AlignmentType.CENTER, spacing:{after:240}, children:[new TextRun({text:'Figura 2. Las 10 causas de muerte que más aumentan y las 10 que más disminuyen (variación anual media 2010–2017).', italics:true, size:18, color:'595959'})]}),
  LI([B('Mayores aumentos. '), T('Destacan la exposición a fuerzas de la naturaleza (+19,71 % anual), la exposición al calor y al frío extremos (+8,88 %), el dengue (+3,63 %) y los conflictos y el terrorismo (+3,26 %). Son causas ligadas al clima, al entorno y a la violencia.')]),
  LI([B('Mayores descensos. '), T('Corresponden a enfermedades infecciosas prevenibles o tratables: tripanosomiasis africana (−18,12 %), sarampión (−13,51 %), difteria (−13,50 %), tétanos (−11,21 %) y leishmaniasis (−10,67 %). Tres de ellas se previenen con vacunas, lo que es coherente con el efecto de los programas de vacunación y control.')]),
  LI([B('Cautela en la interpretación. '), T('Casi todas estas causas representan menos del 0,3 % de las muertes. Sobre una base tan pequeña, una tasa alta no implica muchas más muertes, y en el caso de los desastres naturales depende mucho de los eventos de cada año. Por eso también se analizan las causas con más peso.')]),
  P('Si se consideran solo las causas que suponen al menos el 1 % de las muertes, el patrón es más claro y tiene más impacto:', {spacing:{before:120, after:120}}),
  table([1500, 4126, 1700, 1700], [
  ['Tendencia','Causa','% muertes 2017','Var. anual'],
  ['▲ Aumento','Alzheimer\'s disease and other dementias','4,49 %','+2,47 %'],
  ['▲ Aumento','Hypertensive heart disease','1,65 %','+2,42 %'],
  ['▲ Aumento','Chronic kidney disease','2,20 %','+1,74 %'],
  ['▲ Aumento','Tracheal, bronchus, and lung cancer','3,37 %','+0,95 %'],
  ['▲ Aumento','Colon and rectum cancer','1,60 %','+0,93 %'],
  ['▼ Descenso','HIV/AIDS','1,71 %','−4,57 %'],
  ['▼ Descenso','Malaria','1,11 %','−4,52 %'],
  ['▼ Descenso','Neonatal disorders','3,19 %','−3,36 %'],
  ['▼ Descenso','Tuberculosis','2,12 %','−3,25 %'],
  ['▼ Descenso','Congenital birth defects','1,05 %','−2,55 %'],
]),
  P('', {spacing:{after:60}}),
  P('Las causas relevantes que crecen son enfermedades crónicas ligadas al envejecimiento y al estilo de vida: demencias, hipertensión, enfermedad renal y cánceres. Las que más bajan son infecciosas, maternas y neonatales: VIH/sida, malaria, trastornos neonatales y tuberculosis. Este patrón es coherente con la llamada transición epidemiológica: a medida que se controlan las infecciones y aumenta la esperanza de vida, las enfermedades crónicas ganan peso como causa de muerte.'),

  H1('4. Conclusiones'),
  P('El dataset original tenía un contenido íntegro, pero su formato (coma decimal, separador punto y coma, notación científica y estructura larga) era una fuente real de distorsión al importarlo en herramientas de visualización. Con un tratamiento explícito y verificado se obtuvo una tabla con una fila por causa, lista para visualizar y fiel a los valores originales. La visualización propuesta responde a las dos preguntas del enunciado en una sola figura: qué causas provocan más muertes (longitud y orden de las barras) y cuál es su evolución (dirección y color de la variación), sin sobrecargar al lector. El análisis complementario muestra que las causas infecciosas retroceden y las enfermedades crónicas y asociadas a la edad avanzan, mientras que los cambios porcentuales más extremos se concentran en causas con muy poco peso en el total.'),

  new Paragraph({children:[new PageBreak()]}),
  H1('Anexo. Declaración de uso de IA generativa'),
  H2('1. Definición del problema y papel de la IA'),
  PA('La actividad consistía en preparar el dataset causeofdeath.csv y diseñar una visualización del ranking de causas de muerte y de su tendencia sin distorsionar los valores. He utilizado Claude (Anthropic, modelo Opus 5.5) como asistente en tres tareas: (a) revisar la calidad de los datos y detectar problemas de formato, (b) escribir el código en Python (pandas y matplotlib) para limpiar los datos y generar el gráfico, y (c) redactar una primera versión de este documento.'),
  H2('2. Integración de la IA en el trabajo final'),
  PA('El trabajo se hizo por fases, siguiendo el orden del enunciado. La IA detectó que el contenido era coherente, pero que el formato del CSV (separador «;», coma decimal, notación científica, BOM y formato largo) podía distorsionar la visualización. Sobre su propuesta se tomaron varias decisiones: excluir las 36 causas sin muertes, mantener los nombres originales en inglés, rotular la variación como tasa anual media, limitar el gráfico a las 20 primeras causas indicando cuánto suman las restantes y separar las dos medidas en paneles con escalas propias. Los valores representados se contrastaron con el fichero original y la IA no aportó fuentes externas: todos los datos proceden del dataset de la asignatura.'),
  PA([new TextRun({size:24, text:'[Completa aquí con tu propia valoración crítica: qué aportó la IA, qué limitaciones viste y qué cambiarías.]', color:'C00000'})]),
  H2('3. Evidencia del proceso de uso de la IA'),
  PA([T12('Enlace a la conversación completa: '), new TextRun({size:24, text:'[PEGAR ENLACE O CAPTURAS DE PANTALLA]', color:'C00000'})]),
  PA('El código y su historial de cambios están en github.com/miguelangel180/unir-tia-actividad2.'),
  PA([B12('Referencia: '), T12('Anthropic. (2026). Claude (versión Opus 5.5) [Modelo de lenguaje de gran tamaño]. https://claude.ai')]),
];

const doc = new Document({
  styles:{ default:{document:{run:{font:'Arial', size:22}}},
    paragraphStyles:[
      {id:'Heading1', name:'Heading 1', basedOn:'Normal', next:'Normal', quickFormat:true, run:{font:'Arial', size:30, bold:true, color:'1F3864'}, paragraph:{spacing:{before:300, after:140}, keepNext:true, outlineLevel:0}},
      {id:'Heading2', name:'Heading 2', basedOn:'Normal', next:'Normal', quickFormat:true, run:{font:'Arial', size:24, bold:true, color:'2E5597'}, paragraph:{spacing:{before:220, after:100}, keepNext:true, outlineLevel:1}},
    ]},
  numbering:{config:[{reference:'b', levels:[{level:0, format:LevelFormat.BULLET, text:'•', alignment:AlignmentType.LEFT, style:{paragraph:{indent:{left:540, hanging:270}}}}]}]},
  sections:[{properties:{page:{margin:{top:1440,bottom:1440,left:1440,right:1440}}, titlePage:true},
    footers:{default:new Footer({children:[new Paragraph({alignment:AlignmentType.CENTER, children:[new TextRun({children:[PageNumber.CURRENT], size:18, color:'808080'})]})]})},
    children}],
});
Packer.toBuffer(doc).then(b=>fs.writeFileSync('Actividad2_Causas_de_muerte.docx', b));
