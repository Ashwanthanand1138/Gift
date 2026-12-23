# Sathana 20th Birthday Interactive Web Page

An interactive multi-scene birthday web experience built with **HTML**, **CSS**, and **JavaScript**, featuring custom poems, a password-protected secret letter, photo slots, video slots, a scratch-to-reveal portrait, and a live customize drawer.

## Project Files

- `index.html` — Page structure, scenes, gift modals, and customize drawer.
- `style.css` — Styling, animations, responsive grids, starfield/confetti layers, and modal/card themes.
- `script.js` — Scene transitions, bow-and-arrow heart game, photo/video upload handlers, poem & letter editing, password unlock, scratch canvas, and state persistence.

## Features Included

1. **Scene 1 — Bow, Arrow & Heart Transition:** Pull back the bowstring and release to shoot the arrow into the heart and enter the birthday card.
2. **Scene 2 — Birthday Card & Main Photo:** Editable heading and badge plus **Photo 1** upload slot.
3. **Scene 3 — Three Gift Boxes:**
   - **Gift 1 (Poem & Secret):** **Photo 2**, an editable poem card, and a `💗` button that opens a passcode prompt (`20` by default) to reveal an editable **Secret Letter**.
   - **Gift 2 (Photo Memories & Wish):** **Photo 3**, **Photo 4**, **Photo 5 / Video 1** slot, and an editable 20th birthday wish.
   - **Gift 3 (Doraemon & Nobita Hug + Video):** Animated characters with floating hearts, **Video 2 / Photo 6** slot, and an editable poem/note.
4. **Scene 4 — Scratch Portrait & Birthday Letter:** Scratch **Photo 6** on the canvas to reveal it alongside an editable birthday letter.
5. **Scene 5 — Final Question & Celebration:** Playful dodging **No** button, **Yes** button celebration with confetti, and a replay option.

## How to Run Locally

1. Place `index.html`, `style.css`, and `script.js` in the same folder.
2. Open `index.html` in any modern web browser (or serve the folder with a local static server).

## Customizing Photos, Videos & Poems

- **Live in Browser:** Click **⚙ Customize** in the top-right corner (or click directly on photo/video slots and editable poem/letter areas). Changes auto-save to `localStorage`.
- **Export / Backup:** Use **Export JSON** or **Download Standalone HTML** inside the Customize drawer to save your edits and media.