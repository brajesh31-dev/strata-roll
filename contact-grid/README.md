# Contact Grid

An endless Canvas 2D contact sheet with original generated photographic plates. Drag or use arrow keys to pan, and zoom with visible controls, plus/minus keys, or the wheel while the canvas has focus. Wheel zoom keeps the point under the pointer fixed. A reset control returns the view to its starting point.

Include `index.js`, `contact.css`, and the canvas plus controls from `full.html`. The component redraws only visible cells and decodes same-origin photographic assets and uses no external layout dependencies. Optional autoplay drifts in view. Reduced motion keeps the sheet steady until you move it yourself.

`scale` and `pan` expose the current transform. The package also exports the pure `anchoredZoom` math helper.
