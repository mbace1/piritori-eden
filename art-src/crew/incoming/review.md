# PR #141 — delivery and QA, 1 Jan 2027

All 53 requested asset PNGs are delivered, plus the test-together.png comparison.
Driver and Fixer neutral style pilot explicitly approved by owner 1 January.
All other images are candidates for the owner and art/game pipeline review, not runtime promotion.

| Request | PNG files |
|---|---:|
| Six neutral crew, each A–D | 24 |
| Wounded head-and-shoulders portraits | 8 |
| 16 fight icons, ordered sheet | 1 |
| Docker and courier, paired front/back | 4 |
| Six tram passengers | 6 |
| Police pair, front/back and dialogue poses | 6 |
| 14 inventory props, two sheets | 2 |
| 18 wall decals/signs, two sheets | 2 |
| Total (excludes comparison) | 53 |

QA:
- Look matches the existing cast, with the exact Esa A used in the pilot.
- Neutral and dialogue variants use 1024×1536 transparent PNGs. For each B/C/D variant the AI-generated expression source was registered to A; only the relevant feature patch was transferred. Pixel comparisons confirmed identical alpha across the entire image and identical RGBA outside the designated mouth/eye patch. Reviewed all 18 expressions next to A.
- Eight wounded portraits and six passengers use full-size 1254×1254 RGBA masters (above 1024 requirement). Each injury remains subtle, and passengers have distinct identities, no seat.
- Four front/back pairs (1536×1024) show orthographic T poses, no cutoffs; high-opacity silhouette bounding-box edge differences ≤4 pixels within each pair. Confirmed visually comparable shoulder, waist, feet and clothing placements. Model/rig conversion is a separate task; no rig or physics certification implied.
- signs.png is 3548×888 RGBA: 8 columns × 2 rows, first 8 icons across top and next 8 across bottom. All 16 recognizable and in requested order, reviewed at 30 px; use rounded fractional cell boundaries.
- things-1/2.png are 3500×500 RGBA (seven 500×500 transparent cells per sheet). Main generated components isolated and packed in requested order. Each prop is nontechnical stylized art.
- walls-1.png: 4×3, 12 paper/paint decals, no lettering. walls-2.png: 2×3, all six signs spelled as specified: KAHVI, GRILLI, KORJAAMO, PARTURI, KIRPPIS, SAUNA. Reviewed transparent masters over gray.
- Prompt texts beside each asset record generation prompts and assembly notes when applicable. Test comparison assembled from the two exact candidates and original Esa.
- No game code, assets outside the requested incoming directory, runtime art mapping, deployment or merge performed.

## Owner review — 1 Jan 2027, 23:29 Helsinki

Owner feedback on final review: “Great, no to the one with a child.”

- **REJECTED: `tram-4.png` (mother and child).** Retain as review history only; must not be added to runtime, included in passenger rotation, or treated as an approved asset. Do not generate a replacement unless requested.
- The remaining 52 delivered PNGs are the accepted art batch, with runtime integration and model conversion still separate.
