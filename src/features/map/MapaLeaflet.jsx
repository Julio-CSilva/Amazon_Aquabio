import { useEffect, useMemo } from "react";
import { CircleMarker, MapContainer, TileLayer, Tooltip, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useIdioma } from "@/i18n/contexto";

const CENTRO = [-2.9936, -58.4748];
const ZOOM = 5;
const ZOOM_MINIMO = 4;

const COR = {
    realce: { borda: "#0e8272", preenchimento: "#27a18c" },
    recuado: { borda: "#9c9889", preenchimento: "#9c9889" },
};

function AjustarAoContainer() {
    const mapa = useMap();

    useEffect(() => {
        const alvo = mapa.getContainer();
        const observador = new ResizeObserver(() => mapa.invalidateSize());
        observador.observe(alvo);
        return () => observador.disconnect();
    }, [mapa]);

    return null;
}

export default function MapaLeaflet({ dados, erro, especieSelecionada }) {
    const { t } = useIdioma();

    const pontos = useMemo(() => {
        if (!dados) return [];
        return dados.especies.flatMap((grupo) =>
            grupo.pontos.map((coordenada, indice) => ({
                chave: `${grupo.especie}-${indice}`,
                especie: grupo.especie,
                posicao: coordenada,
            })),
        );
    }, [dados]);

    if (erro) {
        return (
            <div className="grid h-full place-items-center rounded-xl border border-border bg-card p-6 text-center">
                <p className="text-sm text-fg-muted">{t("mapa.erro")}</p>
            </div>
        );
    }

    if (!dados) {
        return (
            <div className="grid h-full place-items-center rounded-xl border border-border bg-card p-6">
                <p className="text-sm text-fg-muted">{t("mapa.carregando")}</p>
            </div>
        );
    }

    return (
        <MapContainer
            center={CENTRO}
            zoom={ZOOM}
            minZoom={ZOOM_MINIMO}
            preferCanvas
            scrollWheelZoom={false}
            className="size-full rounded-xl"
            aria-label={t("mapa.titulo_acessivel")}
        >
            <AjustarAoContainer />
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>'
                url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                referrerPolicy="strict-origin-when-cross-origin"
                className="[filter:saturate(0.72)_brightness(0.86)_contrast(1.04)] light:[filter:none]"
            />

            {pontos.map((ponto) => {
                const realcado =
                    !especieSelecionada || ponto.especie === especieSelecionada;
                return (
                    <CircleMarker
                        key={ponto.chave}
                        center={ponto.posicao}
                        radius={realcado ? 5 : 3}
                        pathOptions={{
                            color: realcado ? COR.realce.borda : COR.recuado.borda,
                            weight: realcado ? 1.5 : 0.5,
                            fillColor: realcado
                                ? COR.realce.preenchimento
                                : COR.recuado.preenchimento,
                            fillOpacity: realcado ? 0.75 : 0.18,
                        }}
                    >
                        <Tooltip direction="top" offset={[0, -4]}>
                            <i>{ponto.especie}</i>
                        </Tooltip>
                    </CircleMarker>
                );
            })}
        </MapContainer>
    );
}
