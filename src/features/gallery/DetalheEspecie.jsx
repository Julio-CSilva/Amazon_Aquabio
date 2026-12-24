import { useEffect, useState } from "react";
import { Dialog } from "radix-ui";
import { motion } from "motion/react";
import { Dna, Download, ExternalLink, Info, X } from "lucide-react";
import "react-medium-image-zoom/dist/styles.css";

import { cn } from "@/lib/utils";
import { asset } from "@/lib/assets";
import { useIdioma } from "@/i18n/contexto";
import { gradienteIucn, tintaIucn } from "@/lib/iucn";
import { autorDaFoto, descricao, nomeComum } from "@/lib/especies";
import { resolverUrlAtribuicao, urlAtribuicaoEmCache } from "@/lib/atribuicoes";
import { existe } from "@/data/arquivos-ausentes";
import { Figura } from "@/components/ui/figura";
import { AbasPapel } from "@/features/analises/AbasPapel";
import AbasDaAmostra from "@/features/analises/AbasDaAmostra";

function BotaoDeDownload({ caminho, rotulo, tom = "primary" }) {
    const { t } = useIdioma();

    if (!existe(caminho)) {
        return (
            <span
                className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs text-fg-subtle opacity-60"
                title={t("especie.indisponivel")}
            >
                <Download className="size-3.5" />
                {rotulo}
            </span>
        );
    }

    return (
        <a
            href={asset(caminho)}
            download
            className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold shadow-xs transition-all hover:scale-105 hover:opacity-95",
                tom === "primary"
                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                    : "bg-gold text-gold-fg hover:bg-gold/90",
            )}
        >
            <Download className="size-3.5" />
            {rotulo}
        </a>
    );
}

function PainelDaAmostra({ amostra, especie }) {
    const { t } = useIdioma();

    return (
        <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-300/80 bg-white p-3.5 shadow-sm">
                <a
                    href={`https://www.ncbi.nlm.nih.gov/sra/?term=${encodeURIComponent(amostra.sra)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-river-300/70 bg-river-50 px-3 py-1.5 text-sm font-bold text-river-900 shadow-xs transition-all hover:border-river-500 hover:bg-river-100"
                    title={t("especie.verNoSra", { sra: amostra.sra })}
                >
                    <Dna className="size-4 text-river-600" />
                    <span className="font-mono tracking-wider">{amostra.sra}</span>
                    <ExternalLink className="size-3.5 text-river-600 opacity-80" />
                </a>

                <div className="flex flex-wrap items-center gap-2">
                    <BotaoDeDownload
                        caminho={amostra.path_fasta}
                        rotulo={t("especie.baixarFasta")}
                    />
                    <BotaoDeDownload
                        caminho={amostra.path_NCBI}
                        rotulo={t("especie.baixarNcbi")}
                    />
                    <BotaoDeDownload
                        caminho={amostra.path_gensFasta}
                        rotulo={t("especie.baixarGens")}
                        tom="gold"
                    />
                </div>
            </div>

            <div className="min-h-[360px]">
                <AbasDaAmostra amostra={amostra} especie={especie} />
            </div>
        </div>
    );
}

/**
 * Modal de Detalhe da Espécie com Split-View no desktop e rolagem unificada
 * no mobile (evita comprimir os gráficos em uma tira estreita abaixo da foto).
 */
export function DetalheEspecie({ especie, aoFechar }) {
    const { t, idioma } = useIdioma();
    const [urlAtribuicao, setUrlAtribuicao] = useState(() =>
        especie ? urlAtribuicaoEmCache(especie.id) : null,
    );

    useEffect(() => {
        if (!especie) return undefined;
        let ativo = true;
        resolverUrlAtribuicao(especie.id)
            .then((url) => {
                if (ativo) setUrlAtribuicao(url);
            })
            .catch(() => {
                if (ativo) setUrlAtribuicao(null);
            });
        return () => {
            ativo = false;
        };
    }, [especie]);

    if (!especie) return null;

    const status = especie.redlist_status;
    const autor = autorDaFoto(especie.by);
    const popular = nomeComum(especie, idioma);
    const amostras = especie.amostras ?? [];

    return (
        <Dialog.Root open={Boolean(especie)} onOpenChange={(aberto) => !aberto && aoFechar()}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
                <Dialog.Content
                    className={cn(
                        "fixed left-1/2 top-1/2 z-50 flex flex-col",
                        "h-[min(94vh,60rem)] max-h-[94vh] w-[min(96vw,98rem)]",
                        "-translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-3xl",
                        "border border-primary/25 bg-bg/95 text-fg shadow-2xl backdrop-blur-xl",
                        "duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
                        "focus:outline-hidden",
                    )}
                    aria-describedby={undefined}
                >
                    {status && (
                        <div
                            className="flex shrink-0 items-center justify-between px-6 py-2 text-xs font-bold tracking-wide"
                            style={{
                                backgroundImage: gradienteIucn(status),
                                color: tintaIucn(status),
                            }}
                        >
                            <span>
                                {t("especie.statusIucn")}: {t(`iucn.${status}`)} ({status})
                            </span>
                            <span className="opacity-95">
                                {amostras.length}{" "}
                                {amostras.length === 1
                                    ? t("visualizador.amostra")
                                    : t("visualizador.amostras")}
                            </span>
                        </div>
                    )}

                    <div className="flex shrink-0 items-center justify-between gap-4 border-b border-border/80 bg-card/40 px-6 py-3.5">
                        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
                            <Dialog.Title className="truncate font-display text-xl font-bold italic text-fg md:text-2xl">
                                {especie.especie}
                            </Dialog.Title>
                            {popular && (
                                <span className="truncate text-sm font-medium text-primary/90">
                                    — {popular}
                                </span>
                            )}
                        </div>

                        <Dialog.Close
                            aria-label={t("especie.fechar")}
                            className="grid size-9 shrink-0 place-items-center rounded-full border border-border bg-surface-elevated text-fg-muted transition-all hover:scale-105 hover:border-primary hover:text-fg focus:outline-hidden"
                        >
                            <X className="size-4.5" />
                        </Dialog.Close>
                    </div>

                    {/* Rolagem unificada no mobile; split-view independente a partir de lg. */}
                    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
                        <div className="flex shrink-0 flex-col gap-4 border-b border-border/70 bg-card/30 p-5 md:p-6 lg:w-[380px] lg:overflow-y-auto lg:border-b-0 lg:border-r xl:w-[420px] 2xl:w-[460px]">
                            <motion.div
                                layoutId={`foto-${especie.id}`}
                                className="aspect-4/3 overflow-hidden rounded-2xl border border-primary/20 bg-surface-elevated shadow-md"
                            >
                                <Figura
                                    src={especie.path}
                                    alt={especie.especie}
                                    tamanhos="(min-width: 1024px) 460px, 94vw"
                                    className="size-full object-cover transition-transform duration-500 hover:scale-105"
                                />
                            </motion.div>

                            <div className="flex items-center justify-between gap-2 border-b border-border/50 pb-3">
                                <div className="flex min-w-0 items-center gap-2">
                                    <img
                                        src={asset("images/by-nc-sa.png")}
                                        alt="CC BY-NC-SA"
                                        className="h-4 w-auto shrink-0"
                                        loading="lazy"
                                    />
                                    {autor &&
                                        (urlAtribuicao ? (
                                            <a
                                                href={urlAtribuicao}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                title={t("especie.verLicenca")}
                                                className="truncate text-xs text-fg-muted underline underline-offset-2 transition-colors hover:text-primary"
                                            >
                                                {t("especie.atribuicao", { autor })}
                                            </a>
                                        ) : (
                                            <span className="truncate text-xs text-fg-muted">
                                                {t("especie.atribuicao", { autor })}
                                            </span>
                                        ))}
                                </div>
                            </div>

                            <div className="flex-1 space-y-2">
                                {popular && (
                                    <div>
                                        <p className="text-[0.7rem] font-bold uppercase tracking-wider text-fg-subtle">
                                            {t("especie.nomePopular")}
                                        </p>
                                        <p className="text-base font-semibold text-fg">{popular}</p>
                                    </div>
                                )}

                                <div className="pt-1">
                                    <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-fg-subtle">
                                        <Info className="size-3.5 text-primary" />
                                        <span>{t("especie.descricaoBiologica")}</span>
                                    </p>
                                    <p className="text-pretty text-sm leading-relaxed text-fg-muted">
                                        {descricao(especie, idioma) || t("especie.semNomePopular")}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="flex min-w-0 flex-1 flex-col bg-(--paper-soft) p-4 md:p-6 lg:overflow-y-auto">
                            {amostras.length > 0 ? (
                                <AbasPapel
                                    key={especie.id}
                                    className="flex flex-1 flex-col"
                                    abas={amostras.map((amostra, indice) => ({
                                        valor: amostra.sra,
                                        rotulo: `${t("especie.amostra")} ${indice + 1}`,
                                        conteudo: (
                                            <PainelDaAmostra
                                                amostra={amostra}
                                                especie={especie.especie}
                                            />
                                        ),
                                    }))}
                                />
                            ) : (
                                <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 p-8 text-center">
                                    <p className="text-sm font-medium text-fg-muted">
                                        {t("especie.semAmostras")}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
