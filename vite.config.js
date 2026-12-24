import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const pkg = JSON.parse(
    readFileSync(new URL("./package.json", import.meta.url), "utf8"),
);

function lerDataDosDados() {
    try {
        const sintenia = JSON.parse(
            readFileSync(new URL("./public/data/sintenia.json", import.meta.url), "utf8"),
        );
        return sintenia?.meta?.gerado_em ?? null;
    } catch {
        return null;
    }
}

const CAMINHO_MANIFESTO = fileURLToPath(
    new URL("./src/data/imagens.json", import.meta.url),
);
const DIR_PUBLIC = fileURLToPath(new URL("./public", import.meta.url));

/**
 * Filtra `src/data/imagens.json` em memória para expor ao `<Figura>` apenas as
 * variantes AVIF/WebP que realmente existem em `public/`. Como as variantes são
 * ignoradas pelo Git e geradas sob demanda por `npm run imagens` (`prebuild`),
 * isso evita 404 em `<picture><source>` durante `npm run dev` ou builds sem
 * pré-otimização, preservando `largura`/`altura` e o fallback para o original.
 */
function manifestoDeImagensReais() {
    const varianteExiste = (caminho, largura, formato) => {
        const semExtensao = caminho.replace(/\.[^./]+$/, "");
        return existsSync(resolve(DIR_PUBLIC, `${semExtensao}-${largura}.${formato}`));
    };

    return {
        name: "manifesto-imagens-reais",
        enforce: "pre",
        load(id) {
            const limpo = id.split("?")[0];
            if (resolve(limpo) !== resolve(CAMINHO_MANIFESTO)) return null;

            const bruto = JSON.parse(readFileSync(CAMINHO_MANIFESTO, "utf8"));
            const filtrado = {};
            for (const [caminho, info] of Object.entries(bruto)) {
                const largurasOrig = info.larguras ?? [];
                const formatosOrig = info.formatos ?? [];
                const formatos = formatosOrig.filter(
                    (formato) =>
                        largurasOrig.length > 0 &&
                        largurasOrig.every((largura) =>
                            varianteExiste(caminho, largura, formato),
                        ),
                );
                filtrado[caminho] = {
                    largura: info.largura,
                    altura: info.altura,
                    ...(formatos.length > 0
                        ? { larguras: largurasOrig, formatos }
                        : {}),
                };
            }
            return JSON.stringify(filtrado);
        },
    };
}

export default defineConfig({
    // O site vive num subcaminho do GitHub Pages. Isto alimenta
    // `import.meta.env.BASE_URL`, de onde saem os fetches de `public/data/` e a
    // URL que o comparador abre em nova aba.
    base: "/Amazon_Aquabio/",
    plugins: [manifestoDeImagensReais(), react(), tailwindcss()],
    resolve: {
        alias: {
            "@": fileURLToPath(new URL("./src", import.meta.url)),
        },
    },
    define: {
        __APP_VERSION__: JSON.stringify(pkg.version),
        __DATA_GENERATED_AT__: JSON.stringify(lerDataDosDados()),
    },
    build: {
        rollupOptions: {
            output: {
                manualChunks: {
                    "vendor-react": ["react", "react-dom", "react-router"],
                    "vendor-motion": ["motion"],
                    // Plotly sozinho pesa mais que todo o resto do app. Mantê-lo num
                    // chunk próprio tira-o do carregamento inicial: só as abas de
                    // análise o puxam.
                    plotly: ["plotly.js-cartesian-dist-min"],
                    gsap: ["gsap", "gsap/ScrollTrigger", "@gsap/react"],
                },
            },
        },
    },
});
