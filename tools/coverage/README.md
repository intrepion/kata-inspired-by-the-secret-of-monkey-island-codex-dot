# Authored app coverage
With Node 24, run `npm ci --prefix tools/coverage --ignore-scripts --no-audit --no-fund`
then `npm run coverage`. The reporter instruments all five authored runtime
TypeScript modules before transforming them for Node, runs the original
tests and one voyage scenario, and checks identical maps before merging.
The generated Vite bundle is not committed or counted. Tests, declarations,
assets and build tooling are excluded. The report enforces no threshold.

The voyage test invokes the actual click and keyboard handlers with a DOM and
storage double. It verifies progression, the ending and save/load/restart,
not a real browser, visual layout or browser storage.
