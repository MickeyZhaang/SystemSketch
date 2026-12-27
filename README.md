# SystemSketch

Client-side architecture sketchpad. The current diagram autosaves to localStorage and restores on reload.

Use Node 24. Run `npm install`, then `npm run dev`.

| Module                    | Owns                                               |
| ------------------------- | -------------------------------------------------- |
| `App.tsx`                 | Layout and composition                             |
| `components/`             | Toolbar, palette, label draft, selection controls  |
| `editor/useDiagram.ts`    | Current document and persistence lifecycle         |
| `canvas/useCanvas.ts`     | Drag/resize previews and selection                 |
| `canvas/adapter.ts`       | Conversion between document and canvas coordinates |
| `storage/localDiagram.ts` | localStorage reads, validation, writes             |
| `model/`                  | Diagram schema and pure operations                 |

Diagram IDs, geometry, labels, boundaries and connections are persisted. Selection and label drafts are session state. Existing version 1 saves remain compatible.

Drag or click to add components. Connect their handles. Double-click to rename. Space + drag pans and Shift selects multiple elements.

Run `npm test`, `npm run build`, `npm run lint` and `npm run format:check` for verification.

Styles use styled-components beside their components, with shared controls and tokens supplied by AppThemeProvider. React Flow supplies its base stylesheet.
