# Corbera-GELECT: portfolio

Personal portfolio of Seth Augustine J. Corbera.

## Files
- `index.html`: the page
- `css/base.css`: colours, type, reset
- `css/layout.css`: header, cover, sections, footer
- `css/components.css`: shared components
- `css/themes.css`: one look per section (comic, retro, ledger) and the seams between them
- `js/main.js`: menu, progress bar, tabs, section-aware header
- `assets/images/`: all photos
- `assets/audio/`: the four songs (play from the Music section; for private academic use)

## Sections and looks
- Cartoons: comic (newsprint, halftone, panels)
- Music: retro (80s sunset, neon, grid)
- Panabo: vintage (aged paper, letterpress type, admission tickets, sepia photos)

Open `index.html` in a browser. No build step.

## Sources
Facts cite free, trusted sources (news outlets, government pages, Britannica, OpenStax, HBS). No Wikipedia. See the Sources section of `index.html`.

## Interaction notes
- Sources are collapsed in a `<details>` box and open only when "Show sources" (or a link to #references) is clicked.
- The two lenses / two establishments are large choice cards with a "Click to view" cue.
- Music: labelled Play/Pause buttons, a "Press play to listen" hint, click-the-record to play, and a shared volume slider (remembered in the browser; hidden on iPhones, which control volume with hardware buttons).
- `css/mobile.css` holds the phone refinements: 16px body text with 1.6 line height, no text under ~12.8px, a floating bottom navigation bar with a sliding bubble that follows the section on screen (Home, Cartoons, Music, Panabo, About), and a spinning disc above the bar while a song plays. On desktop, a "Now playing" chip with a spinning disc appears in the header.
- `css/comic.css` adds the extra comic styling for the Cartoons part (action rays, sound-effect bursts, narration box, halftone shading, caption boxes).
- Volume: a small speaker button appears on the right of the song that is playing and opens a slider.
- Clicking the spinning disc (header chip on desktop, floating disc on phones) opens a small control panel with pause/play, a song-position slider and a volume slider.
- `css/motion.css` + `setupAmbient()` in main.js: living backgrounds (comic stickers, neon shapes and a moving grid, dust and light leaks, cover blobs), a rotating neon outline on the song cards, and a different pop-up animation for the player panel, volume slider, lens panels and sources. All of it is switched off for visitors who prefer reduced motion.
- Scroll entrances now cover the cover, contents cards, sources and footer too, each with its own style, and they replay when you scroll back.
