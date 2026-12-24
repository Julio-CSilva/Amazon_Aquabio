import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { CODIGOS_IUCN, corIucn, ehAmeacado, gradienteIucn, tintaIucn } from "../src/lib/iucn.js";
import { autorDaFoto, filtrarEspecies, nomeComum, statusPresentes } from "../src/lib/especies.js";
import { desnormalizarEspecie, formatarEspecie, milhar, ordinal } from "../src/lib/format.js";
import { montarSegmentos, polar, setorAnel } from "../src/features/mitogenome/geometria.js";
import pt from "../src/i18n/pt.js";
import en from "../src/i18n/en.js";

function luminancia(hex) {
    const clean = hex.replace("#", "");
    const rgb = [0, 2, 4].map((i) => parseInt(clean.slice(i, i + 2), 16) / 255);
    const lin = rgb.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contraste(c1, c2) {
    const [l1, l2] = [luminancia(c1), luminancia(c2)].sort((a, b) => b - a);
    return (l1 + 0.05) / (l2 + 0.05);
}

test("i18n: pt.js e en.js têm exatamente as mesmas chaves", () => {
    const chaves = (obj, pref = "") =>
        Object.entries(obj).flatMap(([k, v]) =>
            v && typeof v === "object" && !Array.isArray(v)
                ? chaves(v, `${pref}${k}.`)
                : [`${pref}${k}`],
        );

    const sPt = new Set(chaves(pt));
    const sEn = new Set(chaves(en));
    assert.deepEqual([...sPt].filter((k) => !sEn.has(k)), []);
    assert.deepEqual([...sEn].filter((k) => !sPt.has(k)), []);
    assert.ok(sPt.size > 200);
});

test("IUCN: todas as 9 categorias atendem contraste WCAG AA (>= 4.5:1) no gradiente", () => {
    for (const codigo of CODIGOS_IUCN) {
        const fg = tintaIucn(codigo);
        const base = corIucn(codigo);
        const grad = gradienteIucn(codigo);
        const cores = grad.match(/#[0-9a-fA-F]{6}/g) ?? [base];

        for (const bg of cores) {
            const ratio = contraste(fg, bg);
            assert.ok(
                ratio >= 4.5,
                `IUCN ${codigo}: contraste ${ratio.toFixed(2)}:1 (${fg} sobre ${bg}) abaixo de 4.5:1`,
            );
        }
    }
    assert.equal(ehAmeacado("VU"), true);
    assert.equal(ehAmeacado("LC"), false);
});

test("format.js: milhar, ordinal, formatarEspecie e desnormalizarEspecie", () => {
    assert.equal(milhar(16712, "pt"), "16.712");
    assert.equal(milhar(16712, "en"), "16,712");
    assert.equal(ordinal(1, "pt"), "1ª");
    assert.equal(ordinal(1, "en"), "1st");
    assert.equal(ordinal(2, "en"), "2nd");
    assert.equal(ordinal(3, "en"), "3rd");
    assert.equal(ordinal(4, "en"), "4th");
    assert.equal(ordinal(11, "en"), "11th");
    assert.equal(ordinal(21, "en"), "21st");
    assert.deepEqual(formatarEspecie("Apistogramma sp Cuieiras"), {
        italico: "Apistogramma",
        resto: " sp Cuieiras",
    });
    assert.equal(desnormalizarEspecie("Acaronia_nassa"), "Acaronia nassa");
});

test("especies.js: filtros, nomeComum e autorDaFoto", () => {
    const amostra = [
        {
            especie: "Arapaima gigas",
            nome: "Pirarucu",
            nome_en: "Arapaima",
            by: "by(Tanya_Dewey)",
            redlist_status: "DD",
            amostras: [{ sra: "ERR2143719" }],
        },
        {
            especie: "Cichla temensis",
            nome: "Tucunaré-açu",
            nome_en: "Speckled peacock bass",
            by: "by(Fürderer_Heike)",
            redlist_status: "LC",
            amostras: [{ sra: "ERR10768310" }],
        },
    ];

    assert.equal(nomeComum(amostra[0], "pt"), "Pirarucu");
    assert.equal(nomeComum(amostra[0], "en"), "Arapaima");
    assert.equal(autorDaFoto(amostra[0].by), "Tanya Dewey");
    assert.equal(filtrarEspecies(amostra, { busca: "ERR2143719" }).length, 1);
    assert.equal(filtrarEspecies(amostra, { status: "LC" }).length, 1);
    assert.deepEqual(statusPresentes(amostra, CODIGOS_IUCN), ["DD", "LC"]);
});

test("geometria.js: polar, setorAnel e montarSegmentos com Apistogramma sp Cuieiras", async () => {
    const p0 = polar(100, 50, 0);
    assert.ok(Math.abs(p0.x - 100) < 1e-9);
    assert.ok(Math.abs(p0.y - 50) < 1e-9);
    assert.ok(setorAnel(100, 40, 60, 0, 90).endsWith("Z"));

    const sintenia = JSON.parse(await readFile("public/data/sintenia.json", "utf8"));
    const tr = JSON.parse(await readFile("public/data/tandem_repeats.json", "utf8"));
    const sra = "ERR10768272";
    const chave = tr.sra_para_especie[sra];
    const crPb = tr.individuos[chave].cr_pb;

    const mapa = montarSegmentos(sintenia, sra, crPb, "escuro");
    assert.ok(mapa);
    assert.equal(mapa.medido, true);
    assert.equal(mapa.controlePb, crPb);
    assert.equal(mapa.segmentos.at(-1).controle, true);
});
