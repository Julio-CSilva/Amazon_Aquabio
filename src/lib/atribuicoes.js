/**
 * Índice de comprovantes de atribuição das fotos (CC BY-NC-SA).
 *
 * As 33 imagens foram extraídas de base64 para arquivos estáticos em
 * `public/images/attributions/<id>.jpg`, reduzindo `atribuicoes.json` de 319 KB
 * para ~4 KB e eliminando `atob()`, vazamentos de Blob e bloqueio de popups
 * após `await fetch`.
 */
import { asset } from "@/lib/assets";

const URL_DADOS = `${import.meta.env.BASE_URL}data/atribuicoes.json`;

let promessa = null;
let indicePorId = null;

/** Carrega o índice de atribuições uma única vez por sessão. */
export function carregarAtribuicoes() {
    if (!promessa) {
        promessa = fetch(URL_DADOS)
            .then((resposta) => {
                if (!resposta.ok) throw new Error(`atribuicoes.json: ${resposta.status}`);
                return resposta.json();
            })
            .then((entradas) => {
                indicePorId = new Map(
                    entradas.map((item) => [Number(item.id), item.path || null]),
                );
                return indicePorId;
            })
            .catch((erro) => {
                promessa = null;
                throw erro;
            });
    }
    return promessa;
}

/** Retorna a URL pronta do comprovante (ou null) se o índice já estiver carregado. */
export function urlAtribuicaoEmCache(id) {
    if (!indicePorId) return undefined;
    const caminho = indicePorId.get(Number(id));
    return caminho ? asset(caminho) : null;
}

/** Busca o caminho do comprovante para uma espécie e devolve URL pública ou null. */
export async function resolverUrlAtribuicao(id) {
    const mapa = await carregarAtribuicoes();
    const caminho = mapa.get(Number(id));
    return caminho ? asset(caminho) : null;
}

/** Abre o comprovante numa aba nova com `noopener,noreferrer`. */
export async function abrirAtribuicao(id) {
    const url = await resolverUrlAtribuicao(id);
    if (!url) return false;
    window.open(url, "_blank", "noopener,noreferrer");
    return true;
}
