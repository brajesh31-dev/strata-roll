# Drift Atlas

An endlessly repeating plane of tiles with drag inertia and optional edge movement. The atlas recycles a bounded grid of visible buttons, so a long drag does not grow the DOM. Each tile opens a side detail viewer. Keyboard users can pan in four directions and use the stable numbered index to open a plate.

Include `index.js` and `atlas.css`, then adapt the image template and index in `full.html`. Authored metadata lives in the template. Pass `autoplay` for gentle in-view drift. Reduced motion disables auto-drift, edge motion and inertia while preserving direct pan. The `pan` property reports the displacement in CSS pixels.
