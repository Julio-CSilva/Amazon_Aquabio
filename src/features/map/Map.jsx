import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { useIdioma } from "@/i18n/contexto";
import { Reveal } from "@/components/motion/Reveal";
import { TituloDeSecao } from "@/components/ui/TituloDeSecao";
import { LimiteDeErro } from "@/components/ui/LimiteDeErro";
import { milhar } from "@/lib/format";

/**
 * Leaflet (~156 KB + CSS) e `ocorrencias.json` (45 KB) só são baixados quando
 * a seção do mapa entra perto da viewport (IntersectionObserver).
 */
const MapaLeaflet = lazy(() => import("./MapaLeaflet"));

const URL_DADOS = `${import.meta.env.BASE_URL}data/ocorrencias.json`;

export function Map() {
    const { t, idioma } = useIdioma();
    const secaoRef = useRef(null);
    const [proximoDaTela, setProximoDaTela] = useState(
        () => typeof IntersectionObserver === "undefined",
    );
    const [selecionada, setSelecionada] = useState("");
    const [dados, setDados] = useState(null);
    const [erro, setErro] = useState(null);

    useEffect(() => {
        const alvo = secaoRef.current;
        if (!alvo || proximoDaTela) return undefined;

        const observador = new IntersectionObserver(
            (entradas) => {
                if (entradas.some((e) => e.isIntersecting)) {
                    setProximoDaTela(true);
                    observador.disconnect();
                }
            },
            { rootMargin: "320px 0px" },
        );
        observador.observe(alvo);
        return () => observador.disconnect();
    }, [proximoDaTela]);

    // Uma única requisição compartilhada entre o seletor e o MapaLeaflet.
    useEffect(() => {
        if (!proximoDaTela) return undefined;
        let ativo = true;

        fetch(URL_DADOS)
            .then((resposta) => {
                if (!resposta.ok) throw new Error(`ocorrencias.json: ${resposta.status}`);
                return resposta.json();
            })
            .then((json) => {
                if (ativo) setDados(json);
            })
            .catch((e) => {
                if (ativo) setErro(e);
            });

        return () => {
            ativo = false;
        };
    }, [proximoDaTela]);

    const meta = useMemo(() => {
        if (!dados) return null;
        return {
            total: dados.meta.n_pontos,
            especies: dados.especies.map((e) => ({
                nome: e.especie,
                pontos: e.pontos.length,
            })),
        };
    }, [dados]);

    const contagem = useMemo(() => {
        if (!meta) return null;
        if (!selecionada) return meta.total;
        return meta.especies.find((e) => e.nome === selecionada)?.pontos ?? 0;
    }, [meta, selecionada]);

    const placeholderMapa = (
        <div className="grid h-full place-items-center bg-card">
            <p className="text-sm text-fg-muted">{t("mapa.carregando")}</p>
        </div>
    );

    return (
        <section id="mapa" ref={secaoRef} className="scroll-mt-24 py-20 md:py-28">
            <div className="mx-auto grid max-w-[110rem] items-center gap-10 px-4 md:grid-cols-2 md:gap-14 md:px-8">
                <div className="order-2 md:order-1">
                    <TituloDeSecao
                        indice={3}
                        etiqueta={t("mapa.etiqueta")}
                        titulo={t("mapa.titulo")}
                    />
                    <div className="prose-measure mt-6 space-y-4 pl-5 text-base leading-relaxed text-fg-muted">
                        <p>{t("mapa.corpo1")}</p>
                        <p>{t("mapa.corpo2")}</p>
                    </div>

                    {meta && (
                        <div className="mt-8 space-y-2 pl-5">
                            <label htmlFor="seletor-mapa" className="eyebrow block">
                                {t("mitogenoma.escolherEspecie")}
                            </label>
                            <select
                                id="seletor-mapa"
                                value={selecionada}
                                onChange={(evento) => setSelecionada(evento.target.value)}
                                className="w-full max-w-sm rounded-lg border border-border bg-card px-3 py-2 text-sm text-fg outline-none transition-colors focus:border-primary"
                            >
                                <option value="">{t("mapa.todasEspecies")}</option>
                                {meta.especies.map((especie) => (
                                    <option key={especie.nome} value={especie.nome}>
                                        {especie.nome} ({especie.pontos})
                                    </option>
                                ))}
                            </select>
                            <p
                                className="tabular text-sm text-fg-muted"
                                role="status"
                                aria-live="polite"
                            >
                                {contagem === 1
                                    ? t("mapa.ocorrencia")
                                    : t("mapa.ocorrencias", {
                                          n: milhar(contagem, idioma),
                                      })}
                            </p>
                        </div>
                    )}
                </div>

                <Reveal atraso={0.1} className="order-1 md:order-2">
                    <div className="h-[22rem] overflow-hidden rounded-xl border border-border md:h-[30rem]">
                        {proximoDaTela ? (
                            <LimiteDeErro
                                mensagem={t("mapa.erroModulo")}
                                rotuloTentar={t("analise.tentarNovamente")}
                            >
                                <Suspense fallback={placeholderMapa}>
                                    <MapaLeaflet
                                        dados={dados}
                                        erro={erro}
                                        especieSelecionada={selecionada}
                                    />
                                </Suspense>
                            </LimiteDeErro>
                        ) : (
                            placeholderMapa
                        )}
                    </div>
                </Reveal>
            </div>
        </section>
    );
}
