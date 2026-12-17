# Arabic3D Studio

**Search & create** · Enter a public topic or a single command. Optional online search retrieves Wikipedia excerpts and Commons images, up to 12 content slides and 6 images plus a credit page. Review accuracy, image matches and licenses before sharing. Run stays local. Drag added elements, pull the corner to resize, and use the toolbar for opacity and rotation. Save large projects as JSON.

[Use commands](COMMANDS.md) · Type “Create a presentation about solar energy with 6 slides” in the box above the canvas and press **Run**.

[Director guide](CINEMA.md) · Open **dist/city.html** to try a branching story without changing your project.

**Build an Arabic or English presentation and take it offline in one HTML file.**

[الدليل العربي](README.ar.md) · [Contributing](CONTRIBUTING.md) · [Roadmap](ROADMAP.md)

![Procedural illustration of Saturn from the included 3D scene](assets/0.webp)

Arabic3D serves teachers, technical presenters and students who want Arabic text to stay selectable and readable over an animated background. Each text block chooses its own writing direction. Interface language, slide alignment and text direction are independent.

## Try it in a minute

1. Open the included **dist/index.html** in a current desktop browser. The editor works directly from disk. To serve it on a network, serve only the dist folder.
2. Choose **العربية** for a right-to-left interface. Edit the title on the first slide. The example deck contains five slides.
3. Select a background. Try **Design** to change the title font, accent, size or transition. A planet scene reacts to pointer movement when WebGL is enabled. Choose Ink or Dusk for a quiet title slide.
4. Use **Present** to start from the current slide. Use Left, Right, Space, Page Up, Page Down, Home or End. On a touchscreen, swipe horizontally or tap to reveal the controls. Escape returns to editing. A fullscreen browser may consume the first Escape.
5. Choose **Export** and save an editable JSON backup. Export an HTML copy for your audience. The HTML player opens at slide one with embedded fonts and graphics and omits speaker notes.

## Teach a gear ratio

Open the chevron next to the project name and choose **Gear ratio example**. Export your current project first if you want to keep it. Four Arabic slides explain a 16-tooth driver turning a 32-tooth gear. Watch the orange pointer complete two turns for each turn of the turquoise pointer. **Design** controls playback speed and scale. The animation is intentionally slowed and uses a stylized SVG profile, independent of WebGL.

The [editable example](examples/gear-ratio.json) includes presenter notes. You can also add **Gears** to any slide using the background picker.

## Files and privacy

The editor keeps one deck in browser local storage when available. Storage is specific to that browser and origin. It may be unavailable on file URLs or disappear after clearing site data. Changes in another open tab may overwrite it. There is no account, server-side deck store, remote font call or analytics in the application. The editable JSON includes notes.

The chevron by the deck name opens the file menu. New, opening a JSON file, and loading the example each ask before replacing the current deck. Duplicate, delete or reorder slides with the controls above the stage. Drag thumbnails on desktops. Undo and redo are also in the file menu on small screens.

## Develop

Use Node.js 20 or later. The default build and test suite use Node built-ins. No install step is necessary.

~~~sh
npm test
npm run build
python3 -m http.server 8000 --directory dist
~~~

Open http://localhost:8000 in your browser. Edit source files and rebuild before refreshing. The optional preview server requires Python 3.

| Location | Purpose |
| --- | --- |
| src/model.js | Versioned JSON validation and sample deck |
| src/app.js, src/labels.js | Editor state, localization and export |
| src/engine.js, src/scene.frag, src/scene.vert | Stage, WebGL shading, star field and text fitting |
| src/player.js | Shared player with keyboard and touch navigation |
| tools/build.js | Inline fonts, posters, styles and scripts |
| examples/solar-system.json | Editable example for import |
| tools/posters.py | Optional poster generation with Linux Mesa EGL, OpenGL ES and Pillow |

The shader traces an orthographic ray through a sphere and an inclined ring plane. The light, axis and cloud textures change with time. These are artistic illustrations. Sizes, colors and distances are illustrative. Without WebGL the viewer uses locally rendered posters with animated stars. Reduced motion preferences pause the initial animation. Scaling the planet scenes requires WebGL.

## Scope of 0.2.0

Up to 100 slides per deck. Each slide accepts an overline (45 UTF-16 units), title (90), subtitle (260), and private speaker notes (4000). Long text shrinks to fit. Prefer concise text and preview before presenting. This version supports the bundled backgrounds and its own JSON format. It exports silent 720p video on compatible browsers. PowerPoint import is unsupported.

Code and original visuals are distributed under the [MIT license](LICENSE). Embedded Inter and Noto fonts are covered by the SIL Open Font License in [Inter-LICENSE](assets/Inter-LICENSE.txt) and [Noto-LICENSE](assets/Noto-LICENSE.txt).
