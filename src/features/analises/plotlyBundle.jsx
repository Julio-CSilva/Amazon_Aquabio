/**
 * Wrapper React enxuto sobre `plotly.js-cartesian-dist-min`.
 *
 * Substitui `react-plotly.js`, cuja peer dependency puxava o pacote completo
 * `plotly.js` + `maplibre-gl` no lockfile e no build mesmo usando apenas o
 * bundle `cartesian`. Carregado via `React.lazy` em `Plot.jsx`.
 */
import { useEffect, useRef } from "react";
import Plotly from "plotly.js-cartesian-dist-min";

export default function PlotlyChart({
    data,
    layout,
    config,
    style,
    className,
    useResizeHandler = true,
}) {
    const containerRef = useRef(null);

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        Plotly.react(el, data || [], layout || {}, config || {});
    }, [data, layout, config]);

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return undefined;

        let observer;
        if (useResizeHandler && typeof ResizeObserver !== "undefined") {
            observer = new ResizeObserver(() => {
                if (el.offsetParent !== null) {
                    Plotly.Plots.resize(el);
                }
            });
            observer.observe(el);
        }

        return () => {
            observer?.disconnect();
            Plotly.purge(el);
        };
    }, [useResizeHandler]);

    return <div ref={containerRef} className={className} style={style} />;
}
