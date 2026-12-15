# Contributing to Arabic3D

Before starting a large change, describe the use case and the smallest useful example. Reports in Arabic or English are welcome. Please use invented slide content to demonstrate bugs.

1. Work on a short branch with a single purpose.
2. Change files in src, tools, tests or assets. Preserve the licenses of all included fonts.
3. Run npm test. It rebuilds dist/index.html. Include the updated artifact for changes that affect the player.
4. Check the editor with English and Arabic interfaces at phone and desktop widths. Test an Arabic title with an English acronym, punctuation and diacritics.
5. Export JSON, open it again and compare slide order and notes. Open the HTML export with the network disconnected. Verify that speaker notes are absent.
6. Describe what changed, what you tested and any remaining limitations. Include screenshots only with non-sensitive sample content.

For new scenes, update the scene selector, allowed values, localized labels, renderer, posters and tests together. For data-format changes, preserve version 1 imports or document a migration.
