# Fonts

## symbols-nerd-font-mono.woff2

Dean's icons. A cut-down copy of Symbols Nerd Font Mono from
[Nerd Fonts](https://github.com/ryanoasis/nerd-fonts) v3.5.1
(`NerdFontsSymbolsOnly.zip`), holding only the glyphs listed in
`src/components/os/nerdGlyphs.ts`. The full font is 2.6 MB; this is about 7 KB.

Licences:
- The font is under the SIL Open Font License 1.1; see `LICENSE-nerd-fonts.md`.
- The glyphs come from Material Design Icons (Apache 2.0) and, for Tux,
  Font Logos (unlicensed).

To add a glyph:
1. Find its name and codepoint in Nerd Fonts'
   [glyphnames.json](https://github.com/ryanoasis/nerd-fonts/blob/master/glyphnames.json)
   and add it to `nerdGlyphs.ts`.
2. Rebuild this file with fontTools (`pip install fonttools brotli`, run
   anywhere outside the repo):

   ```sh
   U=$(grep -oE '0x[0-9a-f]{4,5}' src/components/os/nerdGlyphs.ts | sed 's/0x/U+/' | sort -u | paste -sd, -)
   pyftsubset SymbolsNerdFontMono-Regular.ttf --unicodes="$U" --flavor=woff2 \
     --layout-features='' --no-hinting --desubroutinize \
     --output-file=src/assets/fonts/symbols-nerd-font-mono.woff2
   ```
