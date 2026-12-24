#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Testes unitários (stdlib) do pipeline e de integridade dos dados do site.

Executar com:
    python3 -m unittest discover -s pipeline -p "test_*.py" -v
"""

from __future__ import annotations

import json
import sys
import unittest
from collections import Counter
from pathlib import Path

PIPELINE_DIR = Path(__file__).resolve().parent
if str(PIPELINE_DIR) not in sys.path:
    sys.path.insert(0, str(PIPELINE_DIR))

import _comum as c  # noqa: E402
import build_rscu  # noqa: E402
import sintenia_io as sio  # noqa: E402


class TestPipelineHelpers(unittest.TestCase):
    def test_dataset_path_points_to_especies_json(self):
        self.assertEqual(c.FOTOS.name, "especies.json")
        self.assertTrue(c.FOTOS.is_file(), f"Dataset ausente: {c.FOTOS}")
        amostras = c.amostras_do_site()
        self.assertEqual(len(amostras), 100)

    def test_chave_especie_normalizes_separators(self):
        self.assertEqual(
            c.chave_especie("Apistogramma sp Cuieiras"),
            c.chave_especie("Apistogramma_sp'Cuieiras'"),
        )
        self.assertEqual(
            c.chave_especie("Acarichthys heckelii"),
            c.chave_especie("Acarichthys_heckelii"),
        )

    def test_rscu_code_table_has_64_codons_and_60_sense_codons(self):
        self.assertEqual(len(build_rscu.CODIGO), 64)
        self.assertEqual(len(build_rscu.CODONS), 60)
        stops = {k for k, v in build_rscu.CODIGO.items() if v == "*"}
        self.assertEqual(stops, {"TAA", "TAG", "AGA", "AGG"})

    def test_rscu_calculation_per_complete_family(self):
        counts = Counter({"CGA": 50, "CGC": 14, "CGG": 8, "CGT": 4})
        vals = build_rscu.rscu(counts)
        idx_cga = build_rscu.CODONS.index("CGA")
        self.assertAlmostEqual(vals[idx_cga], round(4 * 50 / 76, 4), places=4)

        ser_codons = [k for k in build_rscu.CODONS if build_rscu.CODIGO[k] == "S"]
        self.assertEqual(len(ser_codons), 6)
        uniform_ser = Counter({k: 5 for k in ser_codons})
        ser_vals = build_rscu.rscu(uniform_ser)
        for cod in ser_codons:
            self.assertAlmostEqual(ser_vals[build_rscu.CODONS.index(cod)], 1.0)

    def test_contar_codons_ignores_stops_and_incomplete_tail(self):
        counts = build_rscu.contar_codons(["ATGCGATAAAG"])
        self.assertEqual(counts, Counter({"ATG": 1, "CGA": 1}))

    def test_sintenia_canonicalize_bed_and_fasta(self):
        self.assertEqual(sio.canonicalize("COXI")[:2], ("cox1", sio.PCG))
        self.assertEqual(sio.canonicalize("Cytb")[:2], ("cob", sio.PCG))
        self.assertEqual(sio.canonicalize("12S RNA")[:2], ("rrnS", sio.RRNA))
        self.assertEqual(sio.canonicalize("trnL2(taa)"), ("trnL2", sio.TRNA, "taa"))
        self.assertEqual(sio.canonicalize("tRNA-Phe"), ("trnF", sio.TRNA, ""))


class TestDatasetIntegrity(unittest.TestCase):
    def test_atribuicoes_json_paths_exist(self):
        atrib = json.loads((c.SAIDA / "atribuicoes.json").read_text(encoding="utf-8"))
        especies = json.loads(c.FOTOS.read_text(encoding="utf-8"))
        self.assertEqual(len(atrib), len(especies))

        for entry in atrib:
            path = entry.get("path")
            if path is not None:
                self.assertTrue(
                    (c.PUBLIC / path).is_file(),
                    f"Comprovante de atribuição ausente para id={entry['id']}: {path}",
                )

    def test_tandem_repeats_maps_apistogramma_via_sra_para_especie(self):
        tr = json.loads((c.SAIDA / "tandem_repeats.json").read_text(encoding="utf-8"))
        chave = tr["sra_para_especie"].get("ERR10768272")
        self.assertIsNotNone(chave)
        self.assertIn(chave, tr["individuos"])
        self.assertGreater(tr["individuos"][chave]["cr_pb"], 0)

    def test_generated_analysis_jsons_exist_and_have_meta(self):
        for name in ("sintenia.json", "rscu.json", "tandem_repeats.json", "ocorrencias.json"):
            file_path = c.SAIDA / name
            self.assertTrue(file_path.is_file(), f"Arquivo de dados ausente: {name}")
            payload = json.loads(file_path.read_text(encoding="utf-8"))
            self.assertIn("meta", payload)


if __name__ == "__main__":
    unittest.main()
