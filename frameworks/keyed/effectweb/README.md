# EffectWeb keyed benchmark

Uses published EffectWeb 0.17.0 packages with Effect 4.2.1. Vite compiles JSX into direct DOM updates. State transitions use `program`; snapshots remain immutable; `collection(row => row.id)` supplies stable row identity.

```sh
npm ci
npm run build-prod
```

From the repository root, start the benchmark server with `npm start`. The implementation is served at `http://localhost:8080/frameworks/keyed/effectweb/dist/`.

```sh
cd webdriver-ts
node dist/isKeyed.js --headless --chromeBinary /usr/bin/chromium --framework keyed/effectweb
node dist/benchmarkRunner.js --headless --chromeBinary /usr/bin/chromium --smoketest --framework keyed/effectweb --benchmark 01_ 02_ 03_ 04_ 05_ 06_ 07_ 08_ 09_
```

The upstream keyed check and all nine CPU smoke tests passed on 6 September 2026. The entry performs no direct DOM mutations and does not modify EffectWeb itself.
