<div align="center">

<img src="public/images/amazon-com-fundo-branco.png" alt="Amazon Aquabio logo" width="420" />

# Amazon Aquabio

**A web platform to explore the mitogenomic diversity of Amazonian fish.**

🌐 **[Open the application](https://julio-csilva.github.io/Amazon_Aquabio/)**

🇬🇧 English &nbsp;|&nbsp; 🇧🇷 [Português](README.md)

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![GitHub Pages](https://img.shields.io/badge/Deploy-GitHub_Pages-222?logo=github&logoColor=white)
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.20634179.svg)](https://doi.org/10.5281/zenodo.20634179)
![License: Research NC · No-AI](https://img.shields.io/badge/License-Research_NC_%C2%B7_No--AI-amber)
![Images](https://img.shields.io/badge/Images-CC_BY--NC--SA-blue)

</div>

---

## 📖 About

**Amazon Aquabio** is a bilingual (Portuguese / English) single-page application (SPA) presenting the results
of a **mitogenomics study of Amazonian fish**. Through *data mining* of public **NCBI** repositories, the project
reconstructed **100 mitogenomes from 34 species** of Amazonian fish and provides interactive exploration of:

- an interactive SVG circular mitogenome viewer built from the published gene annotations;
- a species gallery with conservation data (IUCN Red List) and full split-view detail modals;
- per-sample analyses — **synteny, RSCU, and D-loop tandem repeats are interactive**, calculated from the data the site publishes; circularized mitogenome and tRNA diagrams remain as high-resolution images with zoom;
- a side-by-side **comparison tool** across selected samples (SRAs);
- the full five-step bioinformatics pipeline;
- an interactive Leaflet distribution map across the Amazon Basin (1,136 occurrence records);
- the research team directory and institutional contact channel.

The project is maintained by the **BioME (Bioinformatics Multidisciplinary Environment)** group at the
**Digital Metropolis Institute (IMD/UFRN)**.

---

## ✨ Features

- 🌍 **Bilingual (PT-BR / EN) & Dark/Light Theme** — real-time switching with browser detection and `localStorage` persistence.
- 🧬 **Interactive Circular Mitogenome SVG** — 37 genes and D-loop control region rendered from `sintenia.json` and `tandem_repeats.json`.
- 🐟 **Species Gallery** — search by common name, scientific name, or SRA accession, with IUCN Red List filter chips.
- 🔬 **Split-View Detail Modal** — per-species card, image license attribution, per-sample tabs, 5 analysis tabs, image zoom, and FASTA / NCBI / Genes FASTA downloads.
- 🧪 **Comparison Tool** — searchable SRA selector with floating selection island opening comparative charts in a new tab.
- 🗺️ **Interactive Map (Leaflet)** — 1,136 occurrence points with per-species highlighting, lazy-loaded near the viewport.
- 📚 **Scroll-Driven Methodology** — pinned GSAP ScrollTrigger walkthrough across all 5 pipeline stages (respecting `prefers-reduced-motion`).
- 👥 **Researchers Directory** — filterable and searchable team grid with full biography modal and Lattes, LinkedIn, and ORCID links.
- 📨 **Contact Form** — EmailJS submission with validation and institutional Google Maps embed.

---

## 🛠️ Tech Stack

| Category | Tools |
|----------|-------|
| **Core** | [React 18](https://react.dev/), [Vite 6](https://vitejs.dev/) |
| **Routing** | [React Router 7](https://reactrouter.com/) (`createHashRouter`, lazy routes) |
| **UI / Styling** | [Tailwind CSS 4](https://tailwindcss.com/), [Radix UI](https://www.radix-ui.com/) / [shadcn/ui](https://ui.shadcn.com/) |
| **Motion** | [Motion](https://motion.dev/) and [GSAP + ScrollTrigger](https://gsap.com/) |
| **Charts** | [Plotly.js](https://plotly.com/javascript/) (`cartesian` bundle, lazy-loaded) |
| **Map** | [Leaflet](https://leafletjs.com/) + [react-leaflet](https://react-leaflet.js.org/) (OpenStreetMap tiles, Canvas renderer) |
| **Typography** | Space Grotesk · Inter · JetBrains Mono via [Fontsource](https://fontsource.org/) |
| **Images** | [sharp](https://sharp.pixelplumbing.com/) generating multi-width AVIF/WebP variants + manifest |
| **Icons** | [lucide-react](https://lucide.dev/) & [react-icons](https://react-icons.github.io/react-icons/) |
| **Quality / CI** | [ESLint 9](https://eslint.org/), `node --test`, Python `unittest`, GitHub Actions |

---

## 📂 Project Structure

```
Amazon_Aquabio/
├── index.html                  # Root HTML (meta, OG, JSON-LD Dataset, anti-FOUC theme)
├── vite.config.js              # base "/Amazon_Aquabio/", @/ alias, manualChunks
├── eslint.config.js            # ESLint 9 flat config
├── .env.example                # EmailJS variables (copy to .env.local)
├── .github/workflows/          # CI (lint, tests, build) and GitHub Pages deploy
├── scripts/
│   ├── otimizar-imagens.mjs    # PNG/JPG -> AVIF/WebP + src/data/imagens.json (prebuild)
│   ├── fluxograma-metodologia.mjs # draw.io exports -> 5 aligned methodology stages
│   ├── extrair-ocorrencias.mjs # legacy map -> public/data/ocorrencias.json
│   ├── conferir-arquivos.mjs   # verifies especies.json references against public/
│   └── test-core.mjs           # Node unit tests (i18n, IUCN contrast, geometry, utils)
├── public/
│   ├── data/                   # Runtime JSON datasets (sintenia, rscu, tandem_repeats, ocorrencias, atribuicoes)
│   ├── images/                 # Source assets + attributions/ + generated AVIF/WebP variants
│   └── docs/b8/                # Downloadable FASTA, gene FASTA, and NCBI feature tables
├── pipeline/                   # Python 3.10+ stdlib data generation + test_pipeline.py
└── src/
    ├── app/                    # router, Layout, providers, secoes.js
    ├── styles/                 # tokens.css ("Águas Escuras" dark/light) & globals.css
    ├── i18n/                   # pt.js · en.js · provider · contexto
    ├── theme/                  # dark/light theme provider
    ├── lib/                    # assets · atribuicoes · especies · format · gsap · iucn · utils
    ├── hooks/                  # useScrollSpy · useReducedMotion · useConsultaDeMidia
    ├── data/                   # especies.json · imagens.json · metodologia.jsx · pesquisadores.js
    ├── components/             # ui/ · motion/ · layout/
    ├── features/               # hero · mitogenome · stats · map · methodology · gallery · comparator · researchers · analises
    └── pages/                  # HomePage · ContactPage · ComparisonPage · NotFoundPage
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) **20+** (LTS recommended)
- Python **3.10+** (only needed to regenerate `public/data/*.json` or run pipeline tests)

```bash
git clone https://github.com/Julio-CSilva/Amazon_Aquabio.git
cd Amazon_Aquabio
npm install
cp .env.example .env.local   # optional: configure EmailJS keys
npm run dev
```

Open **http://localhost:5173/Amazon_Aquabio/**.

---

## 📜 Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Vite development server with HMR. |
| `npm run build` | Generate AVIF/WebP variants (`prebuild`) and build production bundle in `dist/`. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run ESLint 9 across the repository (zero warnings allowed). |
| `npm test` | Run core JS unit tests (`node --test`). |
| `npm run test:pipeline` | Run Python stdlib `unittest` suite for pipeline & dataset integrity. |
| `npm run imagens` | Generate missing AVIF/WebP image variants and update `src/data/imagens.json`. |
| `npm run conferir-arquivos` | Verify referenced paths in `src/data/especies.json` exist in `public/`. |
| `npm run deploy` | Manual deploy of `dist/` to GitHub Pages (or use GitHub Actions workflow). |

To regenerate interactive analysis datasets from the published gene FASTA and TRF tables:

```bash
python3 pipeline/build_all.py --validar
```

---

## 🧪 Methodology (5 Stages)

1. **Sample selection** — automated NCBI E-utilities mining filtering `ILLUMINA`, `PAIRED`, `WGS` runs for Amazonian fish with GenBank gaps (100 mitogenomes from 34 species, notably `PRJEB48774`).
2. **Mitogenome assembly** — [Mitomine](https://github.com/gleisonm/mitomine) Nextflow pipeline with **NOVOPlasty v4.3** (*Pygocentrus nattereri* `NC_015840.1` universal seed), **BWA-MEM** + **Bedtools v2.30** + **Unicycler** cross-validation, **BLAST v2.16**, and *Heteroplasmy Caller*.
3. **Functional annotation** — dual annotation of the 37 genes and D-loop using **MitoAnnotator / MitoFish v4.03** and **MITOS2 v2.1.9**.
4. **Primer design** — species-specific primers via [Primer-BLAST](https://www.ncbi.nlm.nih.gov/tools/primer-blast/) (70–250 bp, Tm 57–63 °C) and family consensus primers (**MAFFT v7** + **EMBOSS Cons v6.5.7**).
5. **Bioinformatic analyses** — maximum-likelihood phylogeny (**MAFFT v7**, **MEGA 11**, **IQ-TREE v2.3.6**, **iTOL v6.9.1**) and Python v3.12.5 scripts for RSCU, D-loop tandem repeats (TRF v4.10.0), synteny, heteroplasmy, compositional skew, coverage (**SAMtools v1.24**), and intergenic overlaps.

---

## 📨 Contact

**Jorge Estefano Santana de Souza** *(corresponding author)*  
Bioinformatics Multidisciplinary Environment (BioME) — Digital Metropolis Institute, UFRN — Natal/RN, Brazil  
✉️ jorge@imd.ufrn.br

---

## 📄 License

- **Source code, web platform, and derived datasets:** governed by the **[Amazon Aquabio Academic Research, Non-Commercial & No-AI License (v1.0)](LICENSE)**:
  - ✅ **Permitted:** use, copying, reproduction, modification, and redistribution for non-commercial academic, educational, and scientific research purposes with proper attribution (`DOI: 10.5281/zenodo.20634179`).
  - 🚫 **No Commercial Use / Sale:** selling, commercial licensing, or incorporating the work into commercial products or services is prohibited without prior written permission from BioME / IMD / UFRN.
  - 🚫 **No AI Training / TDM Opt-Out:** using the code, text, visualizations, or datasets to train, fine-tune, or build AI/ML models — or scraping/TDM for that purpose — is expressly prohibited (also signaled via `public/robots.txt` and `<meta name="tdm-reservation" content="1">`).
- **Species photography:** **[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)** with attribution records in `public/images/attributions/`.
