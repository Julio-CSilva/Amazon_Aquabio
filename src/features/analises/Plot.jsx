import { Suspense, lazy } from "react";
import { useIdioma } from "@/i18n/contexto";
import { LimiteDeErro } from "@/components/ui/LimiteDeErro";
import { CONFIG_PADRAO } from "./configPlot";
import { Spinner } from "./Spinner";

const PlotlyLazy = lazy(() => import("./plotlyBundle"));

const Carregando = () => {
    const { t } = useIdioma();
    return (
        <div className="flex h-[220px] flex-col items-center justify-center gap-3">
            <Spinner />
            <p className="text-sm text-neutral-600">{t("analise.carregandoGrafico")}</p>
        </div>
    );
};

/**
 * Plotly com carregamento sob demanda, proteção de erro local e rolagem
 * horizontal controlada em telas estreitas.
 */
const Plot = ({ config, ...props }) => {
    const { t } = useIdioma();
    return (
        <div className="w-full overflow-x-auto [&_.js-plotly-plot_.plotly_.modebar]:top-[-4px]">
            <LimiteDeErro
                superficie="papel"
                mensagem={t("analise.erroModulo")}
                rotuloTentar={t("analise.tentarNovamente")}
            >
                <Suspense fallback={<Carregando />}>
                    <PlotlyLazy
                        config={{ ...CONFIG_PADRAO, ...config }}
                        useResizeHandler
                        style={{ width: "100%", minWidth: "300px" }}
                        {...props}
                    />
                </Suspense>
            </LimiteDeErro>
        </div>
    );
};

export default Plot;
