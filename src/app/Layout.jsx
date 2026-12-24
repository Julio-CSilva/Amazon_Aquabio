import { useEffect } from "react";
import { Outlet, useLocation } from "react-router";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Ambiente } from "@/components/motion/Ambiente";
import { ProgressoDeLeitura } from "@/components/motion/ProgressoDeLeitura";

/**
 * A casca de todas as páginas.
 *
 * `overflow-x: clip` no lugar de `hidden`: `hidden` num ancestral cria um
 * contexto de rolagem que quebra o pin do GSAP ScrollTrigger na metodologia.
 */
export function Layout() {
    const { pathname, hash } = useLocation();

    // Redefine a rolagem ao trocar de página (ex.: Home -> Contato), exceto
    // quando a URL traz âncora de seção (`#/#galeria`), tratada pela HomePage.
    useEffect(() => {
        if (!hash) {
            window.scrollTo({ top: 0, behavior: "instant" });
        }
    }, [pathname, hash]);

    return (
        <div className="relative flex min-h-dvh flex-col overflow-x-clip">
            <Ambiente />
            <ProgressoDeLeitura />
            <Header />
            <main
                id="conteudo"
                tabIndex={-1}
                className="relative z-10 flex-1 pt-[4.5rem] outline-none"
            >
                <Outlet />
            </main>
            <div className="relative z-10">
                <Footer />
            </div>
        </div>
    );
}
