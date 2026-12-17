# Architecture

The gallery embeds each component's full demo with an embed query flag; the same JavaScript and CSS run on both surfaces. The packages contain no bundled dependencies. Use the release starter for complete demo markup and page chrome. Each standalone package contains the same original images as its demo, or you can supply your own collection. Components own their state and clean up listeners, observers and animation loops on disconnect.

Vertical Gallery projects items into a circular ordering with explicit visible priority. Specimen Desk synchronizes its stage, thumbnails and modal media. Outcrop Layout filters native DOM controls rather than merely hiding their pixels. Core Orbit projects depth onto a bounded set of media elements. Drift Atlas recycles a fixed viewport grid, while Contact Grid draws only visible photographic cells and preserves the pointer anchor during zoom.

The deployment workflow verifies the actual gallery entry points using desktop and mobile Chromium. GitHub Pages stores its exact commit in revision.txt. The release job refuses to publish without exact-commit Pages and CodeQL plus archive and registry integrity checks.

Before testing or packaging, the asset check verifies the expected original photo inventory, WebP format, unique content fingerprints, live references and which assets each package exports. The verification deliberately rejects artwork fallback formats in these six galleries.
