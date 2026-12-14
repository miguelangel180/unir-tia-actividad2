"""Análisis complementario: causas de muerte que más aumentan y más disminuyen (2010-2017).

Uso:  python scripts/analisis_tendencias.py
Lee   data/clean/causas_muerte_2017.csv
Crea  figuras/mayores_cambios.{png,svg,pdf}

Barras divergentes con las 10 causas que más aumentan y las 10 que más disminuyen
(variación anual media). Junto a cada causa se indica su peso en las muertes de 2017,
porque los cambios extremos se dan sobre todo en causas con muy pocas muertes.
"""
from pathlib import Path

import matplotlib
import matplotlib.pyplot as plt
import pandas as pd
from matplotlib.patches import Patch

matplotlib.rcParams.update({"font.family": ["Inter", "DejaVu Sans"], "svg.fonttype": "none", "pdf.fonttype": 42})
RAIZ = Path(__file__).resolve().parents[1]
TINTA, TINTA_2, REJILLA, BASE = "#191919", "#666666", "#e7e7e7", "#9a9a9a"
ROJO, AZUL = "#d6453d", "#2370cd"
K = 10


def es(x, dec=2, signo=False):
    s = f"{x:+.{dec}f}" if signo else f"{x:.{dec}f}"
    return s.replace(".", ",").replace("-", "−")


def pct(p):
    return "<0,01 %" if p < 0.01 else f"{es(p)} %"


def main():
    d = pd.read_csv(RAIZ / "data" / "clean" / "causas_muerte_2017.csv")
    s = d.sort_values("variacion_anual_2010_2017")
    sube = s.tail(K)                 # menor -> mayor aumento (el mayor queda arriba)
    baja = s.head(K).iloc[::-1]      # el mayor descenso queda abajo
    sel = pd.concat([baja, sube]).reset_index(drop=True)
    # posiciones con un hueco entre los dos grupos
    y = list(range(K)) + [i + K + 1 for i in range(K)]
    col = [AZUL] * K + [ROJO] * K

    fig, ax = plt.subplots(figsize=(11, 8.2))
    ax.barh(y, sel["variacion_anual_2010_2017"], color=col, height=0.68, edgecolor="white", linewidth=1)
    lim = sel["variacion_anual_2010_2017"].abs().max() * 1.22
    ax.set_xlim(-lim, lim)
    ax.axvline(0, color=BASE, linewidth=1)
    for yi, v in zip(y, sel["variacion_anual_2010_2017"]):
        f = "▲" if v > 0 else "▼"
        ax.text(v + (0.3 if v > 0 else -0.3), yi, f"{f} {es(v, 2, True)} %", va="center",
                ha="left" if v > 0 else "right", fontsize=8.5, color=TINTA)
    ax.set_yticks(y)
    ax.set_yticklabels([f"{c}  ({pct(p)} de las muertes, nº {r})" for c, p, r in
                        zip(sel["causa_es"], sel["pct_muertes_2017"], sel["ranking"])], fontsize=8.8, color=TINTA)
    ax.set_ylim(-0.7, 2 * K + 0.8)
    ax.text(-lim, 2 * K + 0.3, "▲ Las 10 que más AUMENTAN", fontsize=10, color=ROJO, fontweight="bold", va="center")
    ax.text(-lim, K, "▼ Las 10 que más DISMINUYEN", fontsize=10, color=AZUL, fontweight="bold", va="center")
    ax.tick_params(axis="y", length=0)
    ax.tick_params(axis="x", colors=TINTA_2, labelsize=8, length=0)
    ax.grid(axis="x", color=REJILLA, linewidth=0.8)
    ax.set_axisbelow(True)
    for lado in ("top", "right", "left"):
        ax.spines[lado].set_visible(False)
    ax.spines["bottom"].set_color(REJILLA)
    ax.xaxis.set_major_formatter(matplotlib.ticker.FuncFormatter(lambda v, _: es(v, 0) + " %"))
    ax.set_xlabel("Variación anual media del nº de muertes 2010–2017", fontsize=9, color=TINTA_2)

    fig.suptitle("Causas de muerte que más aumentan y más disminuyen (2010–2017)",
                 x=0.015, ha="left", fontsize=15, fontweight="bold", color=TINTA, y=0.975)
    fig.text(0.015, 0.925, "Los cambios más extremos se dan en causas con muy poco peso: entre paréntesis, "
             "su % de las muertes de 2017 y su puesto en el ranking.", fontsize=10, color=TINTA_2)
    fig.text(0.015, 0.015, "Fuente: causeofdeath.csv (Global, todas las edades, ambos sexos). "
             "Incluye las 133 causas con muertes en 2017.", fontsize=7.5, color=TINTA_2)
    fig.subplots_adjust(left=0.44, right=0.985, top=0.89, bottom=0.09)
    (RAIZ / "figuras").mkdir(exist_ok=True)
    for ext in ("png", "svg", "pdf"):
        fig.savefig(RAIZ / "figuras" / f"mayores_cambios.{ext}", dpi=200)
    print("Generado figuras/mayores_cambios.*")


if __name__ == "__main__":
    main()
