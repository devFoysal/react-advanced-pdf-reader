# Contributing to react-advanced-pdf-reader

Thank you for considering contributing!

## Development Setup

```bash
git clone https://github.com/devFoysal/react-advanced-pdf-reader.git
cd react-advanced-pdf-reader
npm install
```

## Useful Scripts

- `npm run dev` — watch and rebuild `dist/` on file changes
- `npm run typecheck` — run TypeScript strict type checking (`tsc --noEmit`)
- `npm run build` — produce ESM, CJS, `.d.ts`, and `dist/styles.css`
- `npm test` — run unit tests (`node --test tests/*.test.mjs`)

## Project Structure

- `src/components/` — React UI components (`AdvancedPDFReader`, `LoadingShowcase`, `Icons`)
- `src/styles/` — Isolated `.apr-*` stylesheet with `--apr-*` CSS custom properties
- `src/types/` — Public TypeScript interfaces and types
- `src/utils/` — Pure helper functions (page clamping, digit normalization, progress math)
- `tests/` — Automated unit tests
- `examples/` — Minimal React/Vite and Next.js integration examples

## Pull Request Checklist

1. Keep CSS strictly scoped under `.apr-*` with zero external UI framework dependencies.
2. Run `npm run typecheck && npm run build && npm test` and verify everything passes.
3. Update `README.md` and `CHANGELOG.md` when adding or changing public props.
