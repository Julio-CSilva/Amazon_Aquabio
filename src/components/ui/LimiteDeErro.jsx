import { Component } from "react";

/**
 * ErrorBoundary localizado para módulos carregados sob demanda (Plotly, Leaflet).
 *
 * Evita que uma falha de rede ou troca de hash de chunk derrube a página
 * inteira para o erro global do roteador.
 */
export class LimiteDeErro extends Component {
    constructor(props) {
        super(props);
        this.state = { falhou: false };
    }

    static getDerivedStateFromError() {
        return { falhou: true };
    }

    componentDidCatch(erro) {
        console.error("[LimiteDeErro]", erro);
    }

    tentarNovamente = () => {
        this.setState({ falhou: false });
    };

    render() {
        if (this.state.falhou) {
            const {
                mensagem = "Não foi possível carregar este módulo.",
                rotuloTentar = "Tentar novamente",
                superficie = "site",
            } = this.props;

            const claro = superficie === "papel";

            return (
                <div
                    role="alert"
                    className={
                        claro
                            ? "flex flex-col items-center justify-center gap-3 rounded-lg border border-amber-300 bg-amber-50 p-6 text-center text-sm text-amber-950"
                            : "flex h-full min-h-[12rem] flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card p-6 text-center text-sm text-fg-muted"
                    }
                >
                    <p>{mensagem}</p>
                    <button
                        type="button"
                        onClick={this.tentarNovamente}
                        className={
                            claro
                                ? "rounded-full bg-(--paper-teal) px-4 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                                : "rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90"
                        }
                    >
                        {rotuloTentar}
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}
