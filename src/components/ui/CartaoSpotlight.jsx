import { useRef } from "react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function CartaoSpotlight({
    children,
    className,
    as: Tag = "div",
    intensidade = 0.09,
    style,
    onMouseMove,
    ...resto
}) {
    const referencia = useRef(null);
    const reduzido = useReducedMotion();

    const aoMover = (evento) => {
        if (!reduzido) {
            const elemento = referencia.current;
            if (elemento) {
                const caixa = elemento.getBoundingClientRect();
                elemento.style.setProperty("--foco-x", `${evento.clientX - caixa.left}px`);
                elemento.style.setProperty("--foco-y", `${evento.clientY - caixa.top}px`);
            }
        }
        onMouseMove?.(evento);
    };

    return (
        <Tag
            ref={referencia}
            onMouseMove={reduzido && !onMouseMove ? undefined : aoMover}
            style={{ "--foco-intensidade": intensidade, ...style }}
            className={cn(
                "relative overflow-hidden border border-border bg-card/70 backdrop-blur-sm",
                "transition-colors duration-300 hover:border-line-strong",
                !reduzido && "foco-cursor",
                className,
            )}
            {...resto}
        >
            {children}
        </Tag>
    );
}
