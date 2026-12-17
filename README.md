# Strata Roll

[Live gallery](https://brajesh31-dev.github.io/strata-roll/) · [Install guide](docs/COLLECTION-RELEASE.md) · [Releases](https://github.com/brajesh31-dev/strata-roll/releases) · [Discussions](https://github.com/brajesh31-dev/strata-roll/discussions)

Six browser-native components for browsing visual archives. Play them directly in their gallery cards or open standalone full demos. The original assets run from the repository without external requests or runtime dependencies.

| Component | What it does | Demo |
| --- | --- | --- |
| [Vertical Gallery](vertical-gallery/README.md) | Indexed scroll-and-drag reel with an immersive viewer | [Open](https://brajesh31-dev.github.io/strata-roll/vertical-gallery/full.html) |
| [Specimen Desk](specimen-desk/README.md) | Thumbnail gallery with close-up zoom, pan and swipe | [Open](https://brajesh31-dev.github.io/strata-roll/specimen-desk/full.html) |
| [Outcrop Layout](outcrop-layout/README.md) | Irregular plate grid with filters and a matching detail viewer | [Open](https://brajesh31-dev.github.io/strata-roll/outcrop-layout/full.html) |
| [Core Orbit](core-orbit/README.md) | Projected spatial tunnel with drag, drift and numbered plate views | [Open](https://brajesh31-dev.github.io/strata-roll/core-orbit/full.html) |
| [Drift Atlas](drift-atlas/README.md) | Repeating plane with inertial pan and a side detail viewer | [Open](https://brajesh31-dev.github.io/strata-roll/drift-atlas/full.html) |
| [Contact Grid](contact-grid/README.md) | Procedural infinite sheet with anchor-preserving canvas zoom | [Open](https://brajesh31-dev.github.io/strata-roll/contact-grid/full.html) |

## Installation

Take a single component or, after [configuring GitHub Packages](docs/COLLECTION-RELEASE.md), run `npm i @brajesh31-dev/strata-roll` for the umbrella package. Each component folder has its own CSS, JavaScript module, install command, API notes and HTML example. Release downloads also include the complete gallery starter and direct tarballs with checksums.

## Verify locally

Serve the project with `python -m http.server 8765`; no frontend build is needed. The checks below exercise both module logic and real keyboard, pointer, responsive and viewer behavior in Chromium.

```sh
node --test tests/engine.test.js
python -m pip install -r requirements-browser.txt
python -m playwright install chromium
python tests/browser.py
```

The hosted gallery deploys through GitHub Actions after testing. See the [architecture](docs/ARCHITECTURE.md), [artwork](docs/ARTWORK.md), [accessibility notes](docs/ACCESSIBILITY.md), [contributing guide](CONTRIBUTING.md) and [security policy](SECURITY.md). Original project code is MIT. The demo uses original image-generated photographs and mineral plates.
