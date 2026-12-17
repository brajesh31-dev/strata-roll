# Strata Roll v1.0.0

Six independently installable browser-native gallery components. [Live collection](https://brajesh31-dev.github.io/strata-roll/).

| Component | Install with GitHub Packages configured |
| --- | --- |
| Vertical Gallery | `npm i @brajesh31-dev/vertical-gallery` |
| Specimen Desk | `npm i @brajesh31-dev/specimen-desk` |
| Outcrop Layout | `npm i @brajesh31-dev/outcrop-layout` |
| Core Orbit | `npm i @brajesh31-dev/core-orbit` |
| Drift Atlas | `npm i @brajesh31-dev/drift-atlas` |
| Contact Grid | `npm i @brajesh31-dev/contact-grid` |
| Entire collection | `npm i @brajesh31-dev/strata-roll` |

Add `@brajesh31-dev:registry=https://npm.pkg.github.com` to the npm settings for your installation. Authenticate to the GitHub npm registry with package-read access. Never commit tokens. These are GitHub Packages; no public npmjs.com release is implied.

Each package exposes its JavaScript module, CSS, and original generated photographs through its assets export. The umbrella has named component subpaths, for example `@brajesh31-dev/strata-roll/core-orbit` and `@brajesh31-dev/strata-roll/core-orbit/orbit.css`. The GitHub release also offers seven standalone tarballs, a starter ZIP, an inventory, and SHA-256 checksums. Verify downloaded bytes against `SHA256SUMS`. The starter includes all demo artwork and does not need a build step.
