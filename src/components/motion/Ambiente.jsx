import { useId } from "react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * O ambiente da página: profundidade, aurora por gradiente radial, malha e
 * cáusticas.
 *
 * Usa gradientes radiais puros no lugar de `blur-[100px]` sobre divs de 70vw —
 * mesmo visual suave com custo de GPU muito menor em notebooks e mobile. Os
 * tokens `--aurora-base` e `--caustica` respondem ao tema claro e escuro.
 */
export function Ambiente({ className }) {
    const id = useId().replace(/:/g, "");
    const reduzido = useReducedMotion();

    const derivas = [
        {
            animacao: "deriva-a 19s ease-in-out infinite",
            classe: "left-[-15%] top-[-10%] size-[70vw]",
            cor: "var(--tinta-secao)",
            opacidade: 0.24,
        },
        {
            animacao: "deriva-b 23s ease-in-out infinite",
            classe: "right-[-20%] top-[15%] size-[55vw]",
            cor: "var(--glow)",
            opacidade: 0.08,
        },
        {
            animacao: "deriva-c 29s ease-in-out infinite",
            classe: "bottom-[-10%] left-[20%] size-[65vw]",
            cor: "var(--aurora-base)",
            opacidade: 0.22,
        },
    ];

    return (
        <div
            aria-hidden="true"
            className={cn(
                "pointer-events-none fixed inset-0 z-0 overflow-hidden",
                className,
            )}
        >
            <div className="depth-gradient absolute inset-0" />

            {derivas.map((deriva, i) => (
                <div
                    key={i}
                    className={cn(
                        "absolute rounded-full will-change-transform light:opacity-60",
                        deriva.classe,
                    )}
                    style={{
                        opacity: deriva.opacidade,
                        background: `radial-gradient(circle, ${deriva.cor} 0%, transparent 68%)`,
                        animation: reduzido ? undefined : deriva.animacao,
                        transform: "translate3d(0, 0, 0)",
                        contain: "paint",
                    }}
                />
            ))}

            <div className="malha-tecnica absolute inset-0" />

            {!reduzido && (
                <svg
                    className="pointer-events-none absolute inset-0 size-full light:opacity-50"
                    preserveAspectRatio="none"
                >
                    <defs>
                        <filter id={`caustica-${id}`} x="0%" y="0%" width="100%" height="100%">
                            <feTurbulence
                                type="fractalNoise"
                                baseFrequency="0.014 0.034"
                                numOctaves="2"
                                seed="7"
                                result="ruido"
                            />
                            <feColorMatrix in="ruido" type="saturate" values="0" result="cinza" />
                            <feComponentTransfer in="cinza">
                                <feFuncA
                                    type="discrete"
                                    tableValues="0 0 0 0 0 0.35 0 0 0 0"
                                />
                            </feComponentTransfer>
                        </filter>
                    </defs>
                    <rect
                        width="100%"
                        height="100%"
                        filter={`url(#caustica-${id})`}
                        style={{ color: "var(--caustica)" }}
                        fill="currentColor"
                        opacity={0.035}
                    />
                </svg>
            )}

            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,var(--bg)_95%)] opacity-45" />
        </div>
    );
}
