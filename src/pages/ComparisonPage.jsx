import { useMemo, useRef } from "react";
import { Link, useSearchParams } from "react-router";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import Zoom from "react-medium-image-zoom";
import "react-medium-image-zoom/dist/styles.css";
import { Figura } from "@/components/ui/figura";
import { useIdioma } from "@/i18n/contexto";
import especies from "@/data/especies.json";
import SinteniaPlot from "@/features/analises/SinteniaPlot";
import RscuPlot from "@/features/analises/RscuPlot";
import TandemRepeatsPlot from "@/features/analises/TandemRepeatsPlot";
import { AbasPapel } from "@/features/analises/AbasPapel";

function FaixaDeImagens({ amostras, campo, alturaClasse }) {
    const { t } = useIdioma();
    const trilho = useRef(null);

    const rolar = (direcao) => {
        const el = trilho.current;
        if (el) el.scrollBy({ left: direcao * el.clientWidth * 0.9, behavior: "smooth" });
    };

    const seta =
        "absolute top-1/2 z-10 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-(--paper-teal-dark) shadow-md transition-colors hover:bg-white";

    return (
        <div className="relative">
            <div
                ref={trilho}
                className="flex snap-x snap-mandatory items-start gap-5 overflow-x-auto pb-4"
            >
                {amostras.map((amostra) => (
                    <div
                        key={`${campo}-${amostra.sra}`}
                        className="flex shrink-0 snap-start flex-col gap-2"
                    >
                        <p className="tabular text-sm font-medium text-neutral-600">
                            {amostra.sra}{" "}
                            <i className="font-sans font-normal text-neutral-500">
                                ({amostra.especie})
                            </i>
                        </p>
                        <Zoom>
                            <Figura
                                src={amostra[campo]}
                                alt={`${amostra.especie} ${amostra.sra} (${campo})`}
                                tamanhos="(min-width: 768px) 760px, 300px"
                                className={`min-w-[280px] cursor-zoom-in rounded-md bg-white object-contain shadow-md md:min-w-[700px] ${alturaClasse}`}
                            />
                        </Zoom>
                    </div>
                ))}
            </div>

            {amostras.length > 1 && (
                <>
                    <button
                        type="button"
                        className={`${seta} left-2`}
                        aria-label={t("visualizador.anterior")}
                        onClick={() => rolar(-1)}
                    >
                        <ChevronLeft className="size-5" />
                    </button>
                    <button
                        type="button"
                        className={`${seta} right-2`}
                        aria-label={t("visualizador.proximo")}
                        onClick={() => rolar(1)}
                    >
                        <ChevronRight className="size-5" />
                    </button>
                </>
            )}
        </div>
    );
}

function Secao({ titulo, subtitulo, tipo, children }) {
    const { t } = useIdioma();
    const interativo = tipo === "interativo";

    return (
        <div>
            <h2 className="mb-1 flex flex-wrap items-center gap-2 font-display text-lg font-semibold text-(--paper-teal-dark)">
                {titulo}
                <span
                    className={
                        interativo
                            ? "rounded-full bg-(--paper-teal) px-2 py-0.5 text-[0.65rem] font-medium uppercase tracking-wide text-white"
                            : "rounded-full bg-neutral-200 px-2 py-0.5 text-[0.65rem] font-medium uppercase tracking-wide text-neutral-700"
                    }
                >
                    {interativo ? t("visualizador.interativo") : t("visualizador.imagem")}
                </span>
            </h2>
            <p className="mb-3 text-sm text-neutral-600">{subtitulo}</p>
            <div className="rounded-lg bg-white p-2 shadow-sm md:p-4">{children}</div>
        </div>
    );
}

export function ComparisonPage() {
    const { t } = useIdioma();
    const [params] = useSearchParams();
    const srasBruto = params.get("sras") || "";

    const { amostras, srasValidos, listaEspecies } = useMemo(() => {
        const pedidos = new Set(
            srasBruto
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
        );
        const encontradas = especies.flatMap((especie) =>
            especie.amostras
                .filter((amostra) => pedidos.has(amostra.sra))
                .map((amostra) => ({ ...amostra, especie: especie.especie })),
        );
        return {
            amostras: encontradas,
            srasValidos: encontradas.map((a) => a.sra),
            listaEspecies: [...new Set(encontradas.map((a) => a.especie))],
        };
    }, [srasBruto]);

    if (amostras.length === 0) {
        return (
            <div className="min-h-[60vh] bg-(--paper-bg) p-8">
                <div className="mx-auto max-w-[1500px] space-y-4">
                    <p className="text-neutral-700">{t("visualizador.nenhuma")}</p>
                    <Link
                        to="/#comparador"
                        className="inline-flex items-center gap-2 rounded-full bg-(--paper-teal) px-4 py-2 text-sm font-semibold text-white hover:opacity-95"
                    >
                        <ArrowLeft className="size-4" />
                        {t("visualizador.voltar")}
                    </Link>
                </div>
            </div>
        );
    }

    const contagem = (n, chaveSingular, chavePlural) =>
        `${n} ${n === 1 ? t(chaveSingular) : t(chavePlural)}`;

    return (
        <div className="min-h-screen bg-(--paper-bg) p-4 md:p-8">
            <div className="mx-auto flex max-w-[1500px] flex-col gap-4">
                <div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h1 className="font-display text-2xl font-semibold text-(--paper-teal-dark)">
                            {t("visualizador.titulo")}
                        </h1>
                        <Link
                            to="/#comparador"
                            className="inline-flex items-center gap-1.5 rounded-full border border-(--paper-teal) bg-white px-3.5 py-1.5 text-xs font-semibold text-(--paper-teal-dark) transition-colors hover:bg-(--paper-teal-hover)"
                        >
                            <ArrowLeft className="size-3.5" />
                            {t("visualizador.voltar")}
                        </Link>
                    </div>
                    <p className="mt-1 text-sm text-neutral-600">
                        {contagem(
                            amostras.length,
                            "visualizador.amostra",
                            "visualizador.amostras",
                        )}{" "}
                        ·{" "}
                        {contagem(
                            listaEspecies.length,
                            "visualizador.especie",
                            "visualizador.especies",
                        )}
                    </p>
                    <ul className="mt-2 flex flex-wrap gap-2">
                        {amostras.map((amostra) => (
                            <li
                                key={amostra.sra}
                                className="rounded-full bg-(--paper-teal) px-2 py-1 text-xs text-white"
                            >
                                <span className="tabular">{amostra.sra}</span>{" "}
                                <i className="opacity-90">{amostra.especie}</i>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="rounded-lg bg-white p-2 shadow-sm md:p-4">
                    <AbasPapel
                        abas={[
                            {
                                valor: "sintenia",
                                rotulo: t("abas.sintenia"),
                                conteudo: (
                                    <Secao
                                        titulo={t("abas.sintenia")}
                                        subtitulo={t("visualizador.subSintenia")}
                                        tipo="interativo"
                                    >
                                        <SinteniaPlot sras={srasValidos} />
                                    </Secao>
                                ),
                            },
                            {
                                valor: "rscu",
                                rotulo: t("abas.rscu"),
                                conteudo: (
                                    <Secao
                                        titulo={t("abas.rscu")}
                                        subtitulo={t("visualizador.subRscu")}
                                        tipo="interativo"
                                    >
                                        <RscuPlot sras={srasValidos} />
                                    </Secao>
                                ),
                            },
                            {
                                valor: "dloop",
                                rotulo: t("abas.dloop"),
                                conteudo: (
                                    <Secao
                                        titulo={t("abas.dloop")}
                                        subtitulo={t("visualizador.subDloop")}
                                        tipo="interativo"
                                    >
                                        <TandemRepeatsPlot
                                            sras={srasValidos}
                                            especies={listaEspecies}
                                        />
                                    </Secao>
                                ),
                            },
                            {
                                valor: "circular",
                                rotulo: t("abas.circular"),
                                conteudo: (
                                    <Secao
                                        titulo={t("abas.circular")}
                                        subtitulo={t("visualizador.subImagem")}
                                        tipo="imagem"
                                    >
                                        <FaixaDeImagens
                                            amostras={amostras}
                                            campo="path_mito_circularized"
                                            alturaClasse="h-[22rem] md:h-[42rem]"
                                        />
                                    </Secao>
                                ),
                            },
                            {
                                valor: "trna",
                                rotulo: t("abas.trna"),
                                conteudo: (
                                    <Secao
                                        titulo={t("abas.trna")}
                                        subtitulo={t("visualizador.subImagem")}
                                        tipo="imagem"
                                    >
                                        <FaixaDeImagens
                                            amostras={amostras}
                                            campo="path_trna"
                                            alturaClasse="h-[26rem] md:h-[54rem]"
                                        />
                                    </Secao>
                                ),
                            },
                        ]}
                    />
                </div>
            </div>
        </div>
    );
}
