"""Visualización del ranking de causas de muerte (2017) y su tendencia 2010-2017.

Uso:  python scripts/visualizacion.py [N]      (N = número de causas a mostrar, por defecto 20)
Lee   data/clean/causas_muerte_2017.csv  (generado por scripts/limpieza_datos.py)
Crea  figuras/ranking_causas_muerte_top{N}.{png,svg,pdf}

Diseño: dos paneles que comparten el eje de causas, cada uno con su propia escala
(nunca doble eje sobre la misma barra):
  - Izquierda: % del total de muertes 2017 (barras, orden = ranking).
  - Derecha:   variación anual media 2010-2017 (barras divergentes desde 0).
El color (rojo = en aumento, azul = en descenso) se repite en ambos paneles y se
refuerza con ▲/▼ y el signo del valor, para no depender solo del color.
Los valores se representan sin transformar: ejes lineales que empiezan en 0.
"""
import sys
from pathlib import Path

import matplotlib
import matplotlib.pyplot as plt
import pandas as pd

matplotlib.rcParams.update({
    "font.family": ["Inter", "DejaVu Sans"],
    "svg.fonttype": "none",
    "pdf.fonttype": 42,
})

RAIZ = Path(__file__).resolve().parents[1]
N = int(sys.argv[1]) if len(sys.argv) > 1 else 20

TINTA, TINTA_2, REJILLA, BASE = "#191919", "#666666", "#e7e7e7", "#9a9a9a"
COLOR = {"Aumento": "#d6453d", "Descenso": "#2370cd", "Sin variación": "#9a9a9a"}
FLECHA = {"Aumento": "▲", "Descenso": "▼", "Sin variación": "●"}


def es(x: float, dec: int = 1, signo: bool = False) -> str:
    """Número con coma decimal (formato español)."""
    s = f"{x:+.{dec}f}" if signo else f"{x:.{dec}f}"
    return s.replace(".", ",").replace("-", "−")


def main() -> None:
    datos = pd.read_csv(RAIZ / "data" / "clean" / "causas_muerte_2017.csv")
    top = datos.head(N).iloc[::-1].reset_index(drop=True)  # el nº 1 arriba
    resto = datos.iloc[N:]
    colores = top["tendencia"].map(COLOR)
    y = range(len(top))

    alto = 1.6 + 0.34 * len(top)
    fig, (ax1, ax2) = plt.subplots(
        1, 2, figsize=(11, alto), sharey=True,
        gridspec_kw={"width_ratios": [1.55, 1], "wspace": 0.08},
    )
    fig.patch.set_facecolor("white")

    # Panel 1: % de muertes
    ax1.barh(y, top["pct_muertes_2017"], color=colores, height=0.68, edgecolor="white", linewidth=1)
    for i, v in enumerate(top["pct_muertes_2017"]):
        ax1.text(v + 0.2, i, f"{es(v, 2)} %", va="center", fontsize=8.5, color=TINTA)
    ax1.set_xlim(0, top["pct_muertes_2017"].max() * 1.15)
    ax1.set_yticks(list(y))
    ax1.set_yticklabels([f"{r}. {c}" for r, c in zip(top["ranking"], top["causa_es"])], fontsize=9, color=TINTA)
    ax1.set_title("% del total de muertes en 2017", loc="left", fontsize=10, color=TINTA_2, pad=8)

    # Panel 2: variación anual media
    var = top["variacion_anual_2010_2017"]
    ax2.barh(y, var, color=colores, height=0.68, edgecolor="white", linewidth=1)
    lim = max(abs(var.min()), abs(var.max())) * 1.55
    ax2.set_xlim(-lim, lim)
    ax2.axvline(0, color=BASE, linewidth=1)
    for i, (v, t) in enumerate(zip(var, top["tendencia"])):
        dx = lim * 0.03
        ax2.text(v + (dx if v >= 0 else -dx), i, f"{FLECHA[t]} {es(v, 2, True)} %",
                 va="center", ha="left" if v >= 0 else "right", fontsize=8.5, color=TINTA)
    ax2.set_title("Variación anual media de muertes 2010–2017", loc="left", fontsize=10, color=TINTA_2, pad=8)

    for ax in (ax1, ax2):
        ax.tick_params(axis="y", length=0)
        ax.tick_params(axis="x", colors=TINTA_2, labelsize=8, length=0)
        ax.grid(axis="x", color=REJILLA, linewidth=0.8)
        ax.set_axisbelow(True)
        for lado in ("top", "right", "left"):
            ax.spines[lado].set_visible(False)
        ax.spines["bottom"].set_color(REJILLA)
        ax.xaxis.set_major_formatter(matplotlib.ticker.FuncFormatter(lambda v, _: es(v, 0 if v == int(v) else 1) + " %"))
    ax1.set_ylim(-0.6, len(top) - 0.4)

    # Títulos y leyenda
    fig.suptitle(f"Las {N} principales causas de muerte en el mundo (2017)",
                 x=0.015, ha="left", fontsize=15, fontweight="bold", color=TINTA, y=1 - 0.25 / alto)
    n_aum = (top["tendencia"] == "Aumento").sum()
    fig.text(0.015, 1 - 0.62 / alto,
             f"Suman el {es(top['pct_muertes_2017'].sum())} % de las muertes. "
             f"{n_aum} de ellas están en aumento y {len(top) - n_aum} en descenso desde 2010.",
             fontsize=10, color=TINTA_2)
    from matplotlib.patches import Patch
    fig.legend(handles=[Patch(color=COLOR["Aumento"], label="▲ En aumento"),
                        Patch(color=COLOR["Descenso"], label="▼ En descenso")],
               loc="upper right", bbox_to_anchor=(0.985, 1 - 0.5 / alto), ncol=2, frameon=False,
               fontsize=9, handlelength=1, handleheight=1, labelcolor=TINTA)
    nota = (f"Las {len(resto)} causas restantes suman el {es(resto['pct_muertes_2017'].sum())} % de las muertes. "
            if len(resto) else "")
    fig.text(0.015, 0.25 / alto,
             nota + "Fuente: causeofdeath.csv (Global, todas las edades, ambos sexos). "
             "Variación = tasa anual media de cambio en el nº de muertes.",
             fontsize=7.5, color=TINTA_2)

    fig.subplots_adjust(left=0.30, right=0.985, top=1 - 1.25 / alto, bottom=0.75 / alto)
    salida = RAIZ / "figuras"
    salida.mkdir(exist_ok=True)
    for ext in ("png", "svg", "pdf"):
        fig.savefig(salida / f"ranking_causas_muerte_top{N}.{ext}", dpi=200)
    print(f"Generado figuras/ranking_causas_muerte_top{N}.*")


if __name__ == "__main__":
    main()
