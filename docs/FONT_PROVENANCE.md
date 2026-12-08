# Font provenance and offline builds

Recorded: November 14, 2026.

The website now keeps the genuine Inter and JetBrains Mono WOFF2 assets that were already present in its local static export. No font was downloaded, replaced, converted, re-subsetted or otherwise modified. Each file under `public/fonts/` is a byte-for-byte copy of the corresponding pre-existing `out/_next/static/media/` file listed below.

This removes the build-time Google Fonts download dependency. The application retains the same two font families, normal styles, variable weight ranges, all 13 Unicode subsets, `font-display: swap`, and the original Arial fallback metrics. It does not replace the fonts with mocked responses or system fonts.

## Font identities

The already-installed `next/dist/compiled/@next/font/dist/fontkit` decoder read the following metadata from every copied font:

| Family | Embedded version | Variable weight | Subsets |
| --- | --- | --- | --- |
| Inter | 4.001; git-66647c0bb | 100–900 (default 400) | Cyrillic extended, Cyrillic, Greek extended, Greek, Vietnamese, Latin extended, Latin |
| JetBrains Mono | 2.211 | 100–800 (default 400) | Cyrillic extended, Cyrillic, Greek, Vietnamese, Latin extended, Latin |

The source `next/font/google` calls selected `subsets: ["latin"]` for preloading. Their generated CSS still included the other subsets. These are all retained; the two Latin assets remain the preload targets: `/fonts/inter-latin.woff2` and `/fonts/jetbrains-mono-latin.woff2`.

## CSS preservation

`app/fonts.css` retains the complete original `@font-face` blocks, changing only each font URL to its readable local path. It retains the exact Unicode ranges, including their original CSS wildcard notation. The classes `font-inter` and `font-jetbrains` expose the existing `--font-inter` and `--font-jetbrains` variables. The layout applies both classes and preloads only the Latin files.

The original fallback descriptors are:

| Fallback face | Local source | Ascent override | Descent override | Line gap override | Size adjust |
| --- | --- | --- | --- | --- | --- |
| Inter Fallback | Arial | 90.44% | 22.52% | 0.0% | 107.12% |
| JetBrains Mono Fallback | Arial | 75.79% | 22.29% | 0.0% | 134.59% |

The existing development compiler CSS under `.next/dev/static/chunks/` supplied the readable original declarations. Its font filenames match the existing static export:

| Original generated CSS | SHA-256 |
| --- | --- |
| `[next]_internal_font_google_inter_c15e96cb_module_css_1igg3k2-ikub5._.single.css` | `c4da03d3522f3becd15a276b1468991fc77df2b4277a482f426c4e6a4be20b7e` |
| `[next]_internal_font_google_jetbrains_mono_f8290d5a_module_css_1igg3k2-ikub5._.single.css` | `9682ed5b80eb14e5e030ab79d76c4d6ef8b718534e4beb3d04b853be8284007e` |

Ordinary local CSS preserves per-subset Unicode ranges explicitly. The installed `next/font/local` source array accepts only path, weight and style per file; its extra declarations apply to every source in a call. A simple two-call migration would therefore not preserve these distinct Unicode-range declarations. Retaining just the Latin files would also drop existing character coverage.

## Asset checksums

All paths in the first column are relative to `public/fonts/`; original filenames are relative to the pre-existing `out/_next/static/media/`.

| Local asset | Original export filename | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| `inter-cyrillic-ext.woff2` | `46a9e2f250689b4a-s.0-dom-5bn10r2.woff2` | 25844 | `fccca918fea40089dacadc7045861314d1a6bc91f1f323cc1eeb22ebcdb321b5` |
| `inter-cyrillic.woff2` | `76b70a1dbe058eb5-s.1y4-pdgsjb-pw.woff2` | 18744 | `aebf2ab4a4ce6810d73c1ac7be7cafb4e5ec4cee2d6db5fb3e09691747ec4bd6` |
| `inter-greek-ext.woff2` | `2fb76073e23fd9e4-s.3lvt2whj97whp.woff2` | 11272 | `a2e2c783ca6f9c20486e81e72a279203e86730bbf8f01ff6a5ee9dbd09e1c271` |
| `inter-greek.woff2` | `6131cbbf5549afa2-s.2uwcyprjm3xu3.woff2` | 19044 | `46dd4cdca58c26ae87cc6927657bf83b2e8abfc39ffd0ab176e301a8d28d22bf` |
| `inter-vietnamese.woff2` | `45462fd7b7c12654-s.0k62hbripvv8p.woff2` | 10280 | `8db00ff46c67b22cda8bed865acf7077651cac8d2841d5b40980556b48961931` |
| `inter-latin-ext.woff2` | `ba63f6a0e436df8e-s.3-6t-g6q0vh0a.woff2` | 85272 | `a28eb6d3ccb534ae0c94ca999371df024aab60b08c3c8a5720ee9e32fa0faaa2` |
| `inter-latin.woff2` | `07c7676b89ed2778-s.p.2bn3s6zvc0dyp.woff2` | 48432 | `c940764593d0fe5d596be327ca7558855e018039fb78509aa21921fd3644c3e4` |
| `jetbrains-mono-cyrillic-ext.woff2` | `258bd0ab5fdd762a-s.2f7nqdagzwx2-.woff2` | 2020 | `992eea2f70210457ddd1196de4df3240919ffe068ad188c79d985fba4565d3bf` |
| `jetbrains-mono-cyrillic.woff2` | `99a2019bdfa8519b-s.176arc174-8zp.woff2` | 12064 | `af7486955880be1c2b972e9c766acffb776768d669b6576ed9a0919ce72e7ca6` |
| `jetbrains-mono-greek.woff2` | `44e0cb21b0d052b7-s.0bp8oijd_gu96.woff2` | 9084 | `3edf363dbf9d5fa0cdc784ae2b431a8a4152f4055a8a8858028c0bd668808273` |
| `jetbrains-mono-vietnamese.woff2` | `f9cd5a77d065db98-s.1fby2rem9ngyr.woff2` | 7468 | `1390e86cc2823e759358918c01c4fcc1b6e4f01bca915bdbeb6d68eb5c244405` |
| `jetbrains-mono-latin-ext.woff2` | `954d21e04331b2ae-s.0vfdmo25voy_0.woff2` | 15204 | `7db7affbce1fdee69c1ffc2641bbca289b049867f524c9d861fe35ab6670bf29` |
| `jetbrains-mono-latin.woff2` | `53897e768d329f66-s.p.3t6q91iet4nsy.woff2` | 40480 | `1e06740a02a443fb7f3eeda8fcaa685a0f6c620e3f01e6666e847295469ce3ad` |

## Copyright and license records

Embedded copyright strings were preserved unchanged in every font:

- Copyright 2016 The Inter Project Authors (https://github.com/rsms/inter)
- Copyright 2020 The JetBrains Mono Project Authors (https://github.com/JetBrains/JetBrainsMono)

The Inter metadata points to `https://openfontlicense.org`; JetBrains Mono points to `https://scripts.sil.org/OFL`. The embedded name tables supply these license URLs, not the complete license text.

`public/fonts/JetBrainsMono-OFL.txt` is an unchanged copy of the complete SIL Open Font License 1.1 notice already available locally in the bundled `canvas-design/canvas-fonts/JetBrainsMono-OFL.txt` resource. Its copyright matches the current font metadata. The source file SHA-256 is `4d9694c4844a13ea377458c3f98c90d2bf83d3c214612dcae2b7808406520708`.

`public/fonts/Inter-OFL.txt` is the **official upstream licence file**, downloaded on 2026-11-27 (Phase 3B, with owner approval) from https://raw.githubusercontent.com/rsms/inter/master/LICENSE.txt. It is SIL OFL 1.1, beginning "Copyright (c) 2016 The Inter Project Authors (https://github.com/rsms/inter)": 4,380 bytes, SHA-256 `262481e844521b326f5ecd053e59b98c8b2da78c8ee1bdbb6e8174305e54935a`. It replaces the locally assembled notice used before, which lacked the "(c)". No other font package or typography from that resource was copied.

Apart from that licence file, no external licence page, upstream release or font service was accessed. The JetBrains Mono notice's copyright line was compared with the official https://github.com/JetBrains/JetBrainsMono/blob/master/OFL.txt (2026-11-27) and matches exactly. Future font updates should bring their upstream copyright/licence notices with them and update the hashes and identity records here.

## Verification scope

During this change, all 13 source WOFF2 files were decoded using the existing fontkit dependency. Family, version and variable-weight metadata were consistent within each family. Original and copied font bytes, the complete `@font-face` declarations apart from URLs, the two CSS variables, and the local OFL text were compared directly. Build and browser verification are separate checks and are recorded with the Phase 1 validation evidence.
