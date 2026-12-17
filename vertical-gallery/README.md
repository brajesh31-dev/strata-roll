# Vertical Gallery

A dependency-free vertical image reel. The current photo is large and its neighbors are compact. Select an index entry, use the wheel or arrow keys, or drag vertically. The selected frame opens a native dialog with title, description and next/previous controls. Escape returns to the reel.

Import `index.js` and load `gallery.css`. Copy the structural markup from `full.html`. Supply one `[data-index]` button and one `figure[data-frame]` for each entry. Fill the frame's `data-title` and `data-description`. A frame can also include a hidden `video[data-viewer]` with its own sources; only the active modal receives a playback clone, which is removed on close. The image remains the reel poster.

`selectedIndex` is zero-based. Use `start` to choose the first frame. The optional `autoplay` attribute enables tours only while the gallery is visible and motion is allowed. A user action stops playback; `setTour(true)` resumes. The bubbling `verticalgallerychange` event reports the new index and the source of the action.
