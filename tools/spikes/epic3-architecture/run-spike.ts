/**
 * Automated Spike Harness: Epic 3 Architecture (Canvas/SVG Token Bridging, Strict CSP PDFViewer, Reflow-Free Drag-and-Drop)
 * Executable via: npm run spike:epic3
 */

import { JSDOM } from 'jsdom';
import { Canvas2DTransformTarget, OrigoCanvasTokenBridge } from './canvas-token-bridge';
import {
  auditPdfViewerCspCompliance,
  createStrictCspPdfWorkerUrl,
  PdfPageRenderController,
} from './pdf-csp-strategy';
import { ReflowFreeDragController } from './reflow-free-drag';

interface TestResult {
  title: string;
  passed: boolean;
  details?: string;
}

const results: TestResult[] = [];

function assert(condition: boolean, title: string, details?: string): void {
  if (condition) {
    results.push({ title, passed: true });
    console.log(`  [PASS] ${title}`);
  } else {
    results.push({ title, passed: false, details });
    console.error(`  [FAIL] ${title} - Details: ${details ?? 'Assertion failed'}`);
  }
}

async function runSpikeSuite(): Promise<void> {
  console.log('\n================================================================');
  console.log('  ORIGO DESIGN SYSTEM - SPIKE: EPIC 3 VISUALIZATIONS, CSP & DRAG');
  console.log('================================================================\n');

  const dom = new JSDOM(
    `<!DOCTYPE html>
    <html lang="en" dir="ltr" class="theme-light">
    <head>
      <title>Epic 3 Architecture Spike</title>
      <style>
        .theme-light {
          --origo-color-primary: #3b82f6;
          --origo-color-surface-default: #ffffff;
          --origo-color-text-primary: #0f172a;
          --origo-color-border-subtle: #e2e8f0;
        }
        .theme-dark {
          --origo-color-primary: #60a5fa;
          --origo-color-surface-default: #0f172a;
          --origo-color-text-primary: #f8fafc;
          --origo-color-border-subtle: #334155;
        }
        .high-contrast {
          --origo-color-primary: #ffff00;
        }
      </style>
    </head>
    <body class="theme-light">
      <div id="app-root">
        <origo-chart-host id="chart-host"></origo-chart-host>
        <origo-kanban-host id="kanban-host"></origo-kanban-host>
      </div>
    </body>
    </html>`,
    { url: 'http://localhost' }
  );

  const { window } = dom;
  const { document } = window;

  // =========================================================================
  // Pillar 1: Canvas & SVG --origo-* Token Bridging in Shadow DOM (AC-2)
  // =========================================================================
  console.log('Pillar 1: Testing Canvas & SVG --origo-* Token Bridging in Shadow DOM...');

  const chartHost = document.getElementById('chart-host') as HTMLElement;
  const chartShadow = chartHost.attachShadow({ mode: 'open' });

  // SVG inside Shadow DOM consumes var(--origo-*) attributes & reduced-motion styles
  const svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const svgStyle = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  svgStyle.textContent = '@media (prefers-reduced-motion: reduce) { rect { transition: none; } }';
  const rectEl = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  rectEl.setAttribute('fill', 'var(--origo-color-primary)');
  rectEl.setAttribute('stroke', 'var(--origo-color-border-subtle)');
  rectEl.setAttribute('stop-color', 'var(--origo-color-primary)');
  rectEl.setAttribute('font-family', 'var(--origo-font-family-sans)');
  svgEl.appendChild(svgStyle);
  svgEl.appendChild(rectEl);
  chartShadow.appendChild(svgEl);

  assert(
    chartShadow.contains(svgEl) &&
      rectEl.getAttribute('fill') === 'var(--origo-color-primary)' &&
      rectEl.getAttribute('stop-color') === 'var(--origo-color-primary)' &&
      svgStyle.textContent?.includes('prefers-reduced-motion') === true,
    'AC-2: SVG inside Shadow DOM binds --origo-* attributes and prefers-reduced-motion rules'
  );

  const resizeObserverState: { cb: ((entries: ResizeObserverEntry[]) => void) | null } = {
    cb: null,
  };
  let resizeDisconnected = false;
  class MockResizeObserver {
    constructor(cb: (entries: ResizeObserverEntry[]) => void) {
      resizeObserverState.cb = cb;
    }
    observe(): void {
      /* noop */
    }
    unobserve(): void {
      /* noop */
    }
    disconnect(): void {
      resizeDisconnected = true;
    }
  }

  let callbackCount = 0;
  let lastPrimaryColor = '';
  const bridge = new OrigoCanvasTokenBridge({
    hostElement: chartHost,
    documentRef: document,
    isBrowser: true,
    tokenMap: {
      primary: '--origo-color-primary',
      surface: '--origo-color-surface-default',
      text: '--origo-color-text-primary',
    },
    fallbacks: {
      primary: '#000000',
      surface: '#ffffff',
      text: '#111111',
    },
    onTokensChanged: tokens => {
      callbackCount++;
      lastPrimaryColor = tokens['primary'];
    },
    getComputedStyleFn: el => window.getComputedStyle(el),
    MutationObserverCtor: window.MutationObserver,
    ResizeObserverCtor: MockResizeObserver as unknown as typeof ResizeObserver,
  });

  // Call observeThemeChanges before resolveTokens to verify initialization race fix
  bridge.observeThemeChanges();
  const initialTokens = bridge.resolveTokens();
  assert(
    initialTokens['primary'] === '#3b82f6' && initialTokens['surface'] === '#ffffff',
    'AC-2: OrigoCanvasTokenBridge resolves light theme --origo-* tokens via getComputedStyle'
  );

  document.documentElement.classList.remove('theme-light');
  document.documentElement.classList.add('theme-dark');
  document.body.classList.remove('theme-light');
  document.body.classList.add('theme-dark');
  await new Promise(resolve => setTimeout(resolve, 10));

  assert(
    callbackCount >= 1 && lastPrimaryColor === '#60a5fa',
    'AC-2: MutationObserver detects .theme-dark switch and re-resolves Canvas tokens without polling'
  );

  // High-contrast host override detection
  chartHost.classList.add('high-contrast');
  document.documentElement.classList.add('high-contrast');
  await new Promise(resolve => setTimeout(resolve, 10));
  assert(
    lastPrimaryColor === '#ffff00',
    'AC-2: MutationObserver detects .high-contrast theme change on host/documentElement'
  );

  // DPR canvas scaling + ctx.setTransform + ResizeObserver + 0-dimension guard
  const canvas = document.createElement('canvas');
  chartShadow.appendChild(canvas);
  let transformArgs: number[] = [];
  const mockCtx: Canvas2DTransformTarget = {
    setTransform: (a, b, c, d, e, f) => {
      transformArgs = [a, b, c, d, e, f];
    },
  };
  const scaled = bridge.scaleCanvasForDpr(canvas, 300, 150, 2, mockCtx);
  const zeroScaled = bridge.scaleCanvasForDpr(canvas, 0, 0, 2, mockCtx);

  let observedWidth = 0;
  bridge.observeCanvasResize(chartHost, w => {
    observedWidth = w;
  });
  resizeObserverState.cb?.([{ contentRect: { width: 420, height: 210 } } as ResizeObserverEntry]);

  assert(
    scaled.backingWidth === 600 &&
      scaled.backingHeight === 300 &&
      scaled.transformed &&
      transformArgs.join(',') === '2,0,0,2,0,0' &&
      zeroScaled.backingWidth === 0 &&
      observedWidth === 420 &&
      !canvas.getAttribute('style'),
    'AC-2: Canvas DPR scaling applies ctx.setTransform, ResizeObserver, 0-size guard, and zero inline styles'
  );

  // Dispose cleans up both MutationObserver and ResizeObserver
  const countBeforeDispose = callbackCount;
  bridge.dispose();
  document.documentElement.classList.remove('theme-dark', 'high-contrast');
  document.documentElement.classList.add('theme-light');
  await new Promise(resolve => setTimeout(resolve, 10));
  assert(
    callbackCount === countBeforeDispose && resizeDisconnected,
    'AC-2: OrigoCanvasTokenBridge.dispose() disconnects MutationObserver and ResizeObserver cleanly'
  );

  // SSR safety for CanvasTokenBridge
  const ssrBridge = new OrigoCanvasTokenBridge({
    hostElement: null,
    documentRef: null,
    isBrowser: false,
    tokenMap: { primary: '--origo-color-primary' },
    fallbacks: { primary: '#3b82f6' },
  });
  ssrBridge.observeThemeChanges();
  const ssrTokens = ssrBridge.resolveTokens();
  ssrBridge.dispose();
  assert(
    ssrTokens['primary'] === '#3b82f6',
    'AC-1 & AC-2: OrigoCanvasTokenBridge safely no-ops in SSR and returns fallback tokens'
  );

  // =========================================================================
  // Pillar 2: Strict CSP PDFViewer Strategy (AC-3)
  // =========================================================================
  console.log('\nPillar 2: Testing Strict CSP PDFViewer Worker & Canvas Strategy...');

  const validWorkerUrl = createStrictCspPdfWorkerUrl(
    'https://app.origo.design/viewer/',
    './pdf.worker.mjs'
  );
  assert(
    validWorkerUrl === 'https://app.origo.design/viewer/pdf.worker.mjs',
    'AC-3: Static module worker URL resolves to same-origin script (worker-src self)'
  );

  const rejectedUrls = [
    'blob:https://app.origo.design/123',
    'bl\tob:https://app.origo.design/123',
    'https://cdn.example.com/pdf.worker.mjs',
    './index.html',
  ];
  const allRejected = rejectedUrls.every(url => {
    try {
      createStrictCspPdfWorkerUrl('https://app.origo.design/', url);
      return false;
    } catch {
      return true;
    }
  });
  assert(
    allRejected,
    'AC-3: Blob, control-char obfuscated, cross-origin, and non-JS worker URLs are rejected'
  );

  const compliantSample = `
    const worker = new Worker(new URL('./pdf.worker.mjs', import.meta.url), { type: 'module' });
    canvas.getContext('2d');
  `;
  const nonCompliantSample = `
    importScripts('https://cdn.example.com/worker.js');
    const w = new Worker(URL.createObjectURL(new Blob([''])));
    document.body.innerHTML = '<embed src="doc.pdf" style=width:100%><style>.x{}</style>';
  `;
  const passAudit = auditPdfViewerCspCompliance(compliantSample);
  const failAudit = auditPdfViewerCspCompliance(nonCompliantSample);

  assert(
    passAudit.compliant &&
      passAudit.violations.length === 0 &&
      !failAudit.compliant &&
      failAudit.violations.length >= 4,
    'AC-3: Strict CSP audit passes compliant module worker and flags importScripts/blob/embed/style violations'
  );

  const ssrPdfController = new PdfPageRenderController({ isBrowser: false });
  const ssrPdfResult = ssrPdfController.preparePageRender(1, 800, 1000, 2, 5);
  const browserPdfController = new PdfPageRenderController({ isBrowser: true });
  const browserPdfResult = browserPdfController.preparePageRender(1, 800, 1000, 2, 5);
  const invalidPdfResult = browserPdfController.preparePageRender(0, -10, 1000, 2);

  assert(
    !ssrPdfResult.rendered &&
      ssrPdfResult.reason === 'ssr-noop' &&
      browserPdfResult.rendered &&
      browserPdfResult.backingWidth === 1600 &&
      browserPdfResult.textLayerEnabled &&
      browserPdfResult.ariaLabel === 'PDF Page 1 of 5' &&
      !invalidPdfResult.rendered &&
      invalidPdfResult.reason === 'invalid-input',
    'AC-1 & AC-3: PdfPageRenderController handles SSR no-op, browser DPR + ARIA text layer, and invalid input'
  );

  // =========================================================================
  // Pillar 3: Reflow-Free Drag-and-Drop & Gesture Architecture (AC-4)
  // =========================================================================
  console.log('\nPillar 3: Testing Reflow-Free Drag-and-Drop & Keyboard/RTL Parity...');

  const kanbanHost = document.getElementById('kanban-host') as HTMLElement;
  let rectReadCount = 0;
  let styleReadCount = 0;

  const mockZoneA = {
    id: 'todo',
    getBoundingClientRect: () => {
      rectReadCount++;
      return { left: 0, top: 0, right: 200, bottom: 400, width: 200, height: 400 };
    },
  };
  const mockZoneB = {
    id: 'in-progress',
    getBoundingClientRect: () => {
      rectReadCount++;
      return { left: 220, top: 0, right: 420, bottom: 400, width: 200, height: 400 };
    },
  };
  const collapsedZone = {
    id: 'collapsed',
    getBoundingClientRect: () => ({
      left: 250,
      top: 50,
      right: 250,
      bottom: 50,
      width: 0,
      height: 0,
    }),
  };

  let capturedPointerId: number | null = null;
  let releasedPointerId: number | null = null;
  const mockDraggableEl = {
    setPointerCapture: (id: number) => {
      capturedPointerId = id;
    },
    releasePointerCapture: (id: number) => {
      releasedPointerId = id;
    },
  };

  let queuedRafCallbacks: Array<(ts: number) => void> = [];
  const dragResizeState: { cb: (() => void) | null } = { cb: null };
  class MockDragResizeObserver {
    constructor(cb: () => void) {
      dragResizeState.cb = cb;
    }
    observe(): void {
      /* noop */
    }
    unobserve(): void {
      /* noop */
    }
    disconnect(): void {
      /* noop */
    }
  }

  const dragCtrl = new ReflowFreeDragController({
    isBrowser: true,
    hostElement: kanbanHost,
    documentRef: document,
    getComputedStyleFn: el => {
      styleReadCount++;
      return window.getComputedStyle(el);
    },
    requestAnimationFrameFn: cb => {
      queuedRafCallbacks.push(cb);
      return queuedRafCallbacks.length;
    },
    cancelAnimationFrameFn: () => {
      queuedRafCallbacks = [];
    },
    ResizeObserverCtor: MockDragResizeObserver as unknown as typeof ResizeObserver,
  });

  dragCtrl.observeContainerResize(kanbanHost, () => [collapsedZone, mockZoneA, mockZoneB]);
  dragCtrl.startDrag(
    { pointerId: 7, clientX: 50, clientY: 50, target: mockDraggableEl },
    'card-1',
    [collapsedZone, mockZoneA, mockZoneB]
  );

  const rectsAfterStart = rectReadCount;
  const stylesAfterStart = styleReadCount;

  // Simulate 50 rapid pointermove events BEFORE rAF flushes (coalescing test)
  for (let i = 1; i <= 50; i++) {
    dragCtrl.moveDrag({ pointerId: 7, clientX: 50 + i * 4, clientY: 50 + i });
  }

  assert(
    queuedRafCallbacks.length === 1 &&
      rectsAfterStart === 2 &&
      stylesAfterStart === 1 &&
      rectReadCount === 2 &&
      styleReadCount === 1,
    'AC-4: 50 pointermove events coalesce into 1 rAF with zero getBoundingClientRect/getComputedStyle calls'
  );

  // Trigger ResizeObserver invalidation mid-drag
  dragResizeState.cb?.();
  assert(
    rectReadCount === 4,
    'AC-4: ResizeObserver invalidation refreshes cached dropzones on container resize'
  );

  // Fast pointerup BEFORE rAF runs: endDrag() must flush pendingMoveEvent
  const endResult = dragCtrl.endDrag();
  assert(
    capturedPointerId === 7 &&
      releasedPointerId === 7 &&
      endResult.droppedZoneId === 'in-progress' &&
      !dragCtrl.getState().isDragging,
    'AC-4: endDrag() flushes pending rAF move, ignores collapsed zones, and releases pointer capture'
  );

  // Keyboard + automatic DOM dir="rtl" detection + Escape restore + unrelated key no-op
  document.documentElement.setAttribute('dir', 'rtl');
  const rtlDragCtrl = new ReflowFreeDragController({
    isBrowser: true,
    hostElement: kanbanHost,
    documentRef: document,
    getComputedStyleFn: el => window.getComputedStyle(el),
  });
  const grabRes = rtlDragCtrl.handleKeyboardDrag(
    'Space',
    'card-1',
    ['todo', 'in-progress', 'done'],
    0
  );
  const moveRtlRes = rtlDragCtrl.handleKeyboardDrag(
    'ArrowLeft',
    'card-1',
    ['todo', 'in-progress', 'done'],
    0
  );
  const tabRes = rtlDragCtrl.handleKeyboardDrag(
    'Tab',
    'card-1',
    ['todo', 'in-progress', 'done'],
    1
  );
  const escRes = rtlDragCtrl.handleKeyboardDrag(
    'Escape',
    'card-1',
    ['todo', 'in-progress', 'done'],
    1,
    undefined,
    0
  );

  assert(
    grabRes.active &&
      moveRtlRes.targetIndex === 1 &&
      moveRtlRes.targetZoneId === 'in-progress' &&
      tabRes.announcement === '' &&
      !escRes.active &&
      escRes.cancelled === true &&
      escRes.targetIndex === 0,
    'AC-4: Keyboard drag auto-detects DOM dir="rtl", ignores Tab, and restores startIndex on Escape'
  );

  // SSR no-op for ReflowFreeDragController
  const ssrDragCtrl = new ReflowFreeDragController({ isBrowser: false, hostElement: null });
  ssrDragCtrl.startDrag({ pointerId: 1, clientX: 0, clientY: 0 }, 'card-1', [mockZoneA]);
  const ssrKb = ssrDragCtrl.handleKeyboardDrag('Space', 'card-1', ['todo'], 0);
  assert(
    !ssrDragCtrl.getState().isDragging && !ssrKb.active && ssrKb.targetIndex === -1,
    'AC-1 & AC-4: ReflowFreeDragController safely no-ops in SSR for both pointer and keyboard APIs'
  );
  dragCtrl.dispose();

  console.log('\n================================================================');
  const total = results.length;
  const passedCount = results.filter(r => r.passed).length;
  console.log(`SPIKE SUMMARY: ${passedCount}/${total} assertions passed.`);
  console.log('================================================================\n');

  if (passedCount !== total) {
    process.exit(1);
  }
}

runSpikeSuite().catch(err => {
  console.error('Epic 3 spike execution failed:', err);
  process.exit(1);
});
