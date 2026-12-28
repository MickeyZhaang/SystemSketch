# SystemSketch

Client-side architecture sketchpad. The current diagram autosaves to localStorage and restores on reload.

Use Node 24. Run `npm install`, then `npm run dev`.

| Module                                 | Owns                                                       |
| -------------------------------------- | ---------------------------------------------------------- |
| `App.tsx`                              | Layout and composition                                     |
| `components/`                          | Toolbar, palette, label draft, selection controls          |
| `editor/EditorProvider.tsx`            | Document commands using IDs, geometry and endpoints        |
| `editor/useDiagram.ts`                 | Current document and persistence lifecycle                 |
| `canvas/CanvasInteractionProvider.tsx` | Selected IDs, active tool, editing target and cancellation |
| `canvas/useCanvas.ts`                  | React Flow drag/resize previews and projected selection    |
| `canvas/adapter.ts`                    | Conversion between document and canvas coordinates         |
| `storage/localDiagram.ts`              | localStorage reads, validation, writes                     |
| `model/`                               | Diagram schema and pure operations                         |

Diagram IDs, geometry, labels, boundaries and connections are persisted. Selection and label drafts are session state. Existing version 1 saves remain compatible.

The toolbar lives outside the canvas interaction provider. The palette and canvas tools share its state. React Flow owns the viewport; canvas previews remain local until a gesture finishes and submits geometry through the editor commands. New diagrams reset the interaction session. Label drafts stay in the label editor until submitted.

Drag or click to add components. Connect their handles. Double-click to rename. Space + drag pans and Shift selects multiple elements.

Run `npm test`, `npm run build`, `npm run lint` and `npm run format:check` for verification.

Styles use styled-components beside their components, with shared controls and tokens supplied by AppThemeProvider. React Flow supplies its base stylesheet.
