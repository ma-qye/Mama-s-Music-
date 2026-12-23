# Naa Prah's music studio ❤️

A phone music studio: daily practice, two hymns taught two bars at a time, ear and voice training, and chords in every key.

It is a plain web page with no build step. Open `index.html` through any web server, or turn on GitHub Pages for the `main` branch.

- `index.html`: the page, with a security policy that blocks any outside script or connection
- `app.js`: sound, sheet music, ear training, chords, microphone
- `lessons.js`: scales, fingerings, exercises, licks, chord patterns, hymns
- `stage.js`: the practice stage, live keyboard input (MIDI), coach, pads and grooves
- `stage3d.js`: the 3D keyboard and the jointed hands
- `guide.js`: how to use the Casio CTK-4400, following Casio's user's guide
- `pages.js`, `analysis.js`: lesson pages, recordings, and the song listener
- `sw.js`, `manifest.webmanifest`: let it install on a phone and work offline
- `assets/`: fonts, icons, voice, VexFlow (MIT), three.js (MIT) and the hand model

The hand is adapted from the generic hand in WebXR Input Profiles (MIT, copyright Amazon), with a new forearm and skin.

Progress stays in the browser on each phone. Nothing is sent anywhere unless the person taps Send on WhatsApp.

The melodies are "Forest Green" (traditional English) and "Frogmore" (W. Parratt, 1841-1924). The left-hand parts are simple versions written for this app.

