# TALON 4.0 · Flat-plane V8 engine case study

A conceptual 4.0-litre, 90° flat-plane V8 for circuit racing: a fully moving SOLIDWORKS assembly, checked through its 720° cycle and documented on 13 drawing sheets. A project led by Mohamed Saffiddine (Mechanical Engineering Technology).

**Live site: https://mohamedsaffiddine0.github.io/talon-v8/**

![TALON 4.0 V8, front three-quarter view](assets/img/og-image.jpg)

## Status

A digital design study. The engine has **not been built or physically tested**, and the drawings are **not a manufacturing release**. Fits, GD&T and finishes are proposed, not validated. The site lists the open risks and what was not analysed.

## At a glance

| | |
|---|---|
| Layout | 90° V8, flat-plane crank, DOHC, 32 valves |
| Displacement | 3,997 cc (bore × stroke 94 × 72 mm) |
| Design speed | 10,500 rpm (design target, not tested) |
| Firing order | 1-5-3-7-4-8-2-6, even 90° intervals |
| Cam drive | Spur gear train, module 2.5 |
| Parts | 91 unique, 480 installed, 23 assembly files |
| CAD mass, dry | 161.8 kg |
| Drawings | 8 native drawings, 13 A3 sheets |

## What was verified

- **Motion.** One global variable, `CrankAngle`, drives the crankshaft, rods, pistons, camshafts, timing gears and all 32 valves through 87 assembly equations.
- **720° cycle sweep.** 144 positions in 5° steps with interference detection at every one: no interference beyond designed contacts. Valve lift matches the design cam law on all 16 valve pairs (0.00 mm deviation). Piston-to-valve clearance is 1.50 mm intake and 1.55 mm exhaust, confirmed by a 1° fine sweep.
- **Hand calculations.** Loads and stresses from part masses measured in SOLIDWORKS and an assumed 110 bar peak cylinder pressure. They led to stronger rod bolts and wrist pins in R2.
- **Drawings and BOM.** Native, associative drawings. The BOM matches an independent count of all 480 installed parts with 0 mismatches.

## How results are labelled

| Tag | Meaning |
|---|---|
| **CAD** | Defined or measured on the SOLIDWORKS model |
| **Calc** | Hand calculation |
| **Estimate** | Calculated from assumed inputs (for example power and torque) |
| **Target** | Design target, not tested |
| **Proposed** | Design intent, not validated (tolerances, fits, GD&T, finishes) |

## How it was made

TALON 4.0 is an AI-assisted engineering and CAD automation case study, built jointly by Mohamed Saffiddine and Claude (Anthropic's AI model).

Mohamed Saffiddine led the project: writing the brief and the requirements for each phase, setting the evidence standard, making the scope and priority decisions, reviewing the models and drawing sheets (dimensions, fits and GD&T callouts) in SOLIDWORKS, and reviewing each revision before accepting it.

Claude carried out the engineering work through the SOLIDWORKS API: specifications, calculations, parametric models, assembly equations, drawings, renders and verification. Every figure on the site comes from the model, a calculation on it, or a stated assumption. External references: ISO 286, ISO 1101, ISO 2768 and ISO 5459 for the proposed tolerancing.

## Repository contents

```
index.html                    the site (single page, no build step, no framework)
404.html                      not-found page
assets/css/style.css          styles
assets/js/main.js             navigation, lightbox, video controls, valve-lift chart
assets/js/valve-lift-data.js  measured valve lift used by the chart
assets/img/                   renders and drawing previews
assets/video/                 animations (H.264, 1920 × 1080)
docs/drawings/                drawing package (PDF)
docs/bom/                     bills of materials (CSV)
docs/data/valve_lift.csv      720° valve-lift sweep (CSV)
```

The native SOLIDWORKS files are not published.

## Viewing locally

The site is static. From the repository folder:

```
python -m http.server 8000
```

Then open http://localhost:8000.

## Tools

SOLIDWORKS · SOLIDWORKS API · Python

## Contact

Mohamed Saffiddine · moncefsaffiddine5@gmail.com

## Rights

© 2026 Mohamed Saffiddine. All rights reserved. The models, drawings, renders and animations are shared for portfolio viewing only.
