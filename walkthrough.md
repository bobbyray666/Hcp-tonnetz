# Security Summary

This audit reviewed the entire **HCP Tonnetz** web application, including Next.js configuration, HTTP headers, client React components, WebGL rendering, Web Audio synthesis, Web MIDI message parsing, Service Worker offline caching, export generators, and npm dependencies.

## Scope & Files Reviewed

- `next.config.ts`
- `app/layout.tsx`, `app/page.tsx`, `app/manifest.ts`, `app/globals.css`
- `public/sw.js`
- `hooks/use-mobile.ts`, `hooks/usePWAInstall.ts`
- `lib/hcp.ts`, `lib/midiService.ts`, `lib/recorder.ts`, `lib/midiExport.ts`, `lib/watermark.ts`
- `components/HcpTonnetzApp.tsx`, `components/HcpLatticeScene.tsx`, `components/TonnetzHud.tsx`, `components/StudioDrawer.tsx`, `components/PWAInstallControl.tsx`
- `package.json`

## Issues Fixed

1. **Missing HTTP Security Headers & Server Fingerprinting (`next.config.ts:1-66`)**
   - *Risk:* Responses previously exposed `X-Powered-By: Next.js`, omitted `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy`, and permitted unused remote `picsum.photos` image patterns.
   - *Fix:* Enabled `poweredByHeader: false`, removed unused remote image allowlists, and configured `async headers()` with a strict `Content-Security-Policy` (omitting `'unsafe-eval'` in production builds while preserving WebGL/WebAudio `blob:`/`data:` assets and preview iframe compatibility), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Permitted-Cross-Domain-Policies: none`, `Cross-Origin-Opener-Policy: same-origin-allow-popups`, and scoped `Permissions-Policy` permitting only `usb=(self)` and `midi=(self)` while blocking camera, microphone, geolocation, and payment APIs.

2. **External Render-Blocking Stylesheet & Font Exposure (`app/layout.tsx:1-58`, `app/globals.css:3-6`)**
   - *Risk:* Loading Google Fonts via runtime `<link>` tags introduced external origin dependencies, triggered Next.js font linting warnings, and prevented strict `'self'` `font-src` policies and offline PWA typography rendering.
   - *Fix:* Migrated `Plus Jakarta Sans` and `JetBrains Mono` to self-hosted `next/font/google` build-time bundling and bound them cleanly via Tailwind `@theme inline` CSS variables.

3. **Service Worker Cache Poisoning & Unchecked Fallback (`public/sw.js:4-88`)**
   - *Risk:* The previous service worker cached any same-origin response where `res.ok` was true without checking `res.type === 'basic'` or HTTP status `200` (which fails on `206` partial responses), and could resolve `undefined` on offline misses.
   - *Fix:* Enforced `isCacheableResponse` (`res.ok && res.status === 200 && res.type === 'basic'`), validated `http:`/`https:` URL schemes, excluded range requests and `/api/` paths, bumped cache version to `hcp-tonnetz-shell-v2`, and returned `Response.error()` as a clean non-null offline fallback.

4. **Unvalidated External Web MIDI Bytes & Device Strings (`lib/midiService.ts:99-155, 417-425`)**
   - *Risk:* Raw hardware/virtual MIDI messages could pass non-integer or out-of-range byte values (`< 0` or `> 127`) or non-finite MIDI note values into pitch calculations, and raw device strings lacked control-character stripping and length bounds.
   - *Fix:* Added strict 7-bit byte validation (`0..127`) and status-byte verification (`0x80..0xff`) in `parseRawMidiMessage`, clamped `rawMidiInput` in `mapMidiToCellFrequency`, and stripped control characters with an 80-character cap in `sanitizeMidiDeviceLabel`.

5. **Download Filename & Numeric Export Boundary Validation (`lib/recorder.ts:160-200`, `lib/midiExport.ts:54-90`, `lib/watermark.ts:105-120`)**
   - *Risk:* Non-finite BPM/reference-Hz/transposition values or special characters inside chord symbols could produce invalid export headers or unsafe download filenames; immediate `URL.revokeObjectURL` calls could truncate downloads on Safari/iOS WebKit.
   - *Fix:* Validated and clamped numeric export bounds (`bpm`, `concertRefHz`, `transposeSemitones`), sanitized PNG download filenames via `buildSnapshotWatermarkFilename`, added signed provenance watermarks across JSON, `.mid`, and `.png` exports, and delayed `URL.revokeObjectURL` cleanup safely.

6. **React Hook State Effect Bug (`hooks/use-mobile.ts:1-34`)**
   - *Risk:* Synchronous `setState` inside `useEffect` triggered cascading client re-renders and failed ESLint (`react-hooks/set-state-in-effect`).
   - *Fix:* Replaced the effect with `React.useSyncExternalStore` subscribed to `matchMedia` and `resize` events with an SSR-safe server snapshot.

## Verified Safeguards

| Area | Verification Result |
| --- | --- |
| Unsafe DOM / Eval Sinks | Zero usage of `dangerouslySetInnerHTML`, `innerHTML`, `eval`, or `new Function` across `app/`, `components/`, `lib/`, and `hooks/`. |
| Client Secret Exposure | Zero `process.env` secrets or `NEXT_PUBLIC_` credentials exposed in client bundles; `.env.example` contains template placeholders only. |
| Provenance Watermarking | Live viewport corner mark (`© 2026 Bobby Ray Crisler · HCP Tonnetz`), verifiable `hcp-wm1-*` signatures in JSON/MIDI exports, and visible + signed `.png` 3D snapshots (`lib/watermark.ts`). |
| Dependency Audit (`bun audit`) | Nine transitive advisories exist in build/dev tooling (`firebase-tools`, `eslint`, `@tailwindcss/typography`, and Next.js internal `postcss` / `minimatch` / `@google/genai` transitive chains). None of those packages execute on untrusted user input or run in the client bundle; runtime CSS is compiled statically at build time. |

## PoC Verification

### 1. HTTP Security Headers & CSP Verification
1. Start the server and request headers from `http://localhost:3000` (`curl -sI http://localhost:3000`).
2. Observed response headers confirm `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Permitted-Cross-Domain-Policies: none`, `Cross-Origin-Opener-Policy: same-origin-allow-popups`, and `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(self), midi=(self)`, with `X-Powered-By` absent.
3. Loaded `http://localhost:3000` in headless Chromium (`playwright-cli`) and confirmed `0` console errors and `0` console warnings across initial load, watermarked PNG snapshot capture, and clean-graph Zen mode.

### 2. Automated Unit & Integrity Suite (`npx --yes tsx --test lib/*.test.ts`)
- The **41/41** result below is a historical result recorded when this walkthrough was written; it is not a claim that the suite was rerun for the current research corrections. Re-run the command against the current commit before citing a current pass count.
- At the time of that recorded run, the suite included `lib/watermark.test.ts`:
  - Verifies deterministic `hcp-wm1-*` provenance signatures fail verification if exported chord/tempo/step data is altered.
  - Verifies JSON exports sanitize invalid `NaN` / out-of-range values and embed a valid `WatermarkRecord`.
  - Verifies Standard MIDI (`.mid`) Track 0 embeds `0xFF 0x02` copyright notice at byte 22 followed by the signed `0xFF 0x01` watermark text meta-event.
  - Verifies `parseRawMidiMessage` rejects malformed/out-of-range MIDI bytes (`200`, `-5`, invalid status `0x40`) and `buildSnapshotWatermarkFilename` neutralizes path traversal characters (`../../`).
