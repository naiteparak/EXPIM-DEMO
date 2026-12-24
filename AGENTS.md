# EXPIM engineering rules

## Source layout

- Keep application code, tests, SQL and CSS under src/. Keep the Vite HTML entry, tooling configuration, lockfile, documentation and local database at the project root.
- Use React 19, Vite and strict TypeScript. Keep Russian UI features in src/features, shared shadcn/ui primitives in src/components/ui and typed helpers in src/lib. Use Tailwind CSS for layout and interaction states, Lucide for icons and Recharts for financial charts.
- Keep calculations and validation outside JSX. Use TanStack Query hooks for REST data. Invalidate every affected report after creating a movement. Show loading, empty and error states.
- Use Express 5 routes under src/server/routes. Validate inputs with Zod, use Drizzle ORM with SQLite and keep the parameterized reporting query under src/server/db. Never import server modules into the browser.
- Keep the server bound to loopback. Do not commit real data, credentials, build output, dependencies or IDE state.

## Accounting and verification

- Use integer kopecks and Dinero.js for monetary calculations. Pool FIFO stock across marketplaces per product. Replay receipts before sales on the same day, break ties by ID and filter after allocation. Roll back a movement if any later sale would oversell.
- Preserve the root .prettierrc, including single quotes and semicolons. Run npm run format, npm run check (Prettier, ESLint and TypeScript), npm test (Vitest) and npm run build.
- Use DB=:memory: for manual writes. Check partial lots, historical edits, rollback, zero revenue and date boundaries. Keep the original test figures in readme.md.
- Check the overview, both chart modes, history, inventory, date filter and entry dialog at 320, 390 and 1280 px. Prevent horizontal page overflow. Give charts equivalent text and controls accessible names.
- Update readme.md when commands, business assumptions, schema or limitations change.

## Component decomposition

- Keep features focused on data, state and composition. Put reusable controls in src/components/ui and domain-specific presentation in named subfolders of src/components. Extract repeated patterns before adding another copy. Keep props typed and styles scoped to the component.
- Use Choice for all dropdowns, including form fields. Use Panel for accessible dialogs, desktop drawers and mobile sheets. Reuse Transaction and Breakdown in every operation list. Avoid native select/option and details/summary for these patterns.
- Preserve keyboard navigation, Escape dismissal, visible focus, focus return, touch targets and reduced-motion support. Test controls inside dialogs, long amounts, sales with multiple FIFO lots, receipts and both report groupings.
- Use DateField with React DayPicker, Russian locale and local calendar dates for all date inputs. Keep calendar styles scoped. Use catalog IDs in movements and resolve display names through useProductName. Never hardcode product choices or FIFO queues.
- Archive products reversibly. Keep their IDs, names, lots, sales and report totals. Filter only movement choices and active catalog views. Check product status inside the write transaction, including for backdated operations. Never switch an existing form to a different product silently.
- Keep npm run demo isolated in memory. Reconcile the six input rows and all original totals. Never reset the working SQLite database to prepare a demo.
- The assistant must be read-only and respect the dashboard period. Keep provider access server-side, disclose data sharing before submission, validate function names, display server figures and mark successful API responses with the model name. Show provider errors without silently substituting local reports. Mock external calls in tests and keep all secrets outside the repository.
- Maintain the Russian documentation in readme.md, architecture.md and operations.md. Distinguish implemented behavior, verified checks and proposed production work.
