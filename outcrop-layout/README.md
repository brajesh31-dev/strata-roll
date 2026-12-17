# Outcrop Layout

An editorial grid of unevenly sized plates with mild pointer parallax. Category filters preserve source order and remove hidden buttons from keyboard navigation. Open a plate to view its notes and browse the currently filtered set. The optional visible autoplay cycles filters and stops when someone interacts.

Load `index.js` and `layout.css`; adapt the full-demo markup with your own images. Call `filter(category)` to update the set. The bubbling `outcropfilter` event includes the category and visible count. Use `--span` for row height and `--stagger` for the small vertical offset.

GitHub Packages install (after release): `npm i @brajesh31-dev/outcrop-layout`.
