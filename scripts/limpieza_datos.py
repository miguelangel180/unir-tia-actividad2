"""Revisión y limpieza del dataset causeofdeath.csv (Actividad 2, requerimiento 1).

Uso:  python scripts/limpieza_datos.py
Lee   data/raw/causeofdeath.csv
Crea  data/clean/causas_muerte_2017.csv           (causas con muertes > 0, listo para visualizar)
      data/clean/causas_muerte_2017_completo.csv  (las 169 causas, incluidas las de 0 muertes)
"""
from pathlib import Path

import pandas as pd

RAIZ = Path(__file__).resolve().parents[1]
ORIGEN = RAIZ / "data" / "raw" / "causeofdeath.csv"
DESTINO = RAIZ / "data" / "clean"

MEDIDA_PCT = "Percent of total deaths 2017"
MEDIDA_VAR = "Deaths annual % change 2010-2017"


def cargar() -> pd.DataFrame:
    # El fichero viene con BOM UTF-8, separador ';' y coma decimal (formato europeo).
    # Se lee como texto y se convierte explícitamente para no perder precisión ni
    # malinterpretar valores en notación científica (p. ej. "1,43e-07").
    df = pd.read_csv(ORIGEN, sep=";", encoding="utf-8-sig", dtype=str)
    df = df.apply(lambda s: s.str.strip())
    df["Value"] = pd.to_numeric(df["Value"].str.replace(",", ".", regex=False), errors="raise")
    return df


def validar(df: pd.DataFrame) -> None:
    assert df.isna().sum().sum() == 0, "Hay valores nulos"
    assert not df.duplicated().any(), "Hay filas duplicadas"
    assert not df.duplicated(["Cause of death or injury", "Measure"]).any(), "Causa/medida repetida"
    for col in ("Location", "Age", "Sex"):
        assert df[col].nunique() == 1, f"{col} no es constante"
    assert set(df["Measure"]) == {MEDIDA_PCT, MEDIDA_VAR}, "Medidas inesperadas"
    pct = df.loc[df["Measure"] == MEDIDA_PCT, "Value"]
    assert pct.between(0, 1).all(), "Porcentaje fuera de [0, 1]"
    assert abs(pct.sum() - 1) < 1e-6, f"Los porcentajes suman {pct.sum()}, no 1"


def estructurar(df: pd.DataFrame) -> pd.DataFrame:
    # Formato largo -> ancho: una fila por causa con sus dos medidas.
    ancho = df.pivot(index="Cause of death or injury", columns="Measure", values="Value")
    ancho = ancho.rename(columns={MEDIDA_PCT: "pct_muertes_2017", MEDIDA_VAR: "variacion_anual_2010_2017"})
    ancho = ancho.reset_index().rename(columns={"Cause of death or injury": "causa"})

    # Las proporciones vienen en tanto por uno: se pasan a porcentaje (sin redondear).
    ancho["pct_muertes_2017"] *= 100
    ancho["variacion_anual_2010_2017"] *= 100

    ancho["tendencia"] = pd.cut(
        ancho["variacion_anual_2010_2017"], [-float("inf"), -1e-12, 1e-12, float("inf")],
        labels=["Descenso", "Sin variación", "Aumento"],
    ).astype(str)

    # Traducción al español (se conserva también el nombre original).
    trad = pd.read_csv(RAIZ / "data" / "ref" / "traduccion_causas.csv")
    ancho = ancho.merge(trad, on="causa", how="left", validate="one_to_one")
    faltan = ancho.loc[ancho["causa_es"].isna(), "causa"].tolist()
    assert not faltan, f"Causas sin traducción: {faltan}"

    ancho = ancho.sort_values("pct_muertes_2017", ascending=False, kind="stable").reset_index(drop=True)
    ancho.insert(0, "ranking", ancho.index + 1)
    return ancho[["ranking", "causa_es", "causa", "pct_muertes_2017", "variacion_anual_2010_2017", "tendencia"]]


def main() -> None:
    df = cargar()
    validar(df)
    completo = estructurar(df)

    # Causas sin muertes atribuidas (enfermedades no mortales: acné, lumbalgia...).
    # No aportan al ranking y su variación 0 es un artefacto, no un dato.
    sin_muertes = completo["pct_muertes_2017"] == 0
    limpio = completo[~sin_muertes].copy()
    limpio["ranking"] = range(1, len(limpio) + 1)

    DESTINO.mkdir(parents=True, exist_ok=True)
    # Salida en formato estándar: UTF-8 sin BOM, separador ',', punto decimal.
    limpio.to_csv(DESTINO / "causas_muerte_2017.csv", index=False, encoding="utf-8", float_format="%.10g")
    completo.to_csv(DESTINO / "causas_muerte_2017_completo.csv", index=False, encoding="utf-8", float_format="%.10g")

    print(f"Filas originales: {len(df)} ({df['Cause of death or injury'].nunique()} causas x 2 medidas)")
    print(f"Causas con 0 muertes excluidas: {sin_muertes.sum()}")
    print(f"Causas en el dataset limpio: {len(limpio)}  (suma %: {limpio['pct_muertes_2017'].sum():.6f})")
    print(limpio["tendencia"].value_counts().to_string())
    print(limpio.head(10).to_string(index=False))


if __name__ == "__main__":
    main()
