/**
 * Spike Prototype: Reflow-Free Pointer & Keyboard Drag-and-Drop Controller
 *
 * Addresses Epic 2 Retro learnings (SliderComponent forced reflow, DialogComponent pointer capture):
 * - Reads getBoundingClientRect() and getComputedStyle().direction ONCE on pointerdown
 * - Invalidates cached DOMRects only via ResizeObserver or explicit scroll/resize hook
 * - Performs ZERO layout/style reads during pointermove
 * - Uses requestAnimationFrame batching and GPU translate3d deltas (flushes pending frame on endDrag)
 * - Provides full keyboard drag/reorder + aria-live announcements + RTL direction inversion
 */

export interface DropZoneRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export interface DropZoneTarget {
  id: string;
  getBoundingClientRect: () => DropZoneRect;
}

export interface PointerCaptureTarget {
  setPointerCapture?: (pointerId: number) => void;
  releasePointerCapture?: (pointerId: number) => void;
}

export interface DragPointerEvent {
  pointerId: number;
  clientX: number;
  clientY: number;
  target?: PointerCaptureTarget | null;
}

export interface CachedDropZone {
  id: string;
  rect: DropZoneRect;
}

export interface DragState {
  isDragging: boolean;
  itemId: string | null;
  translateX: number;
  translateY: number;
  activeDropZoneId: string | null;
  isRtl: boolean;
}

export interface KeyboardDragResult {
  active: boolean;
  grabbedItemId: string | null;
  targetIndex: number;
  targetZoneId: string | null;
  announcement: string;
  cancelled?: boolean;
}

export interface ReflowFreeDragOptions {
  isBrowser: boolean;
  hostElement: HTMLElement | null;
  documentRef?: Document | null;
  getComputedStyleFn?: (el: Element) => CSSStyleDeclaration;
  requestAnimationFrameFn?: (cb: (ts: number) => void) => number;
  cancelAnimationFrameFn?: (id: number) => void;
  ResizeObserverCtor?: typeof ResizeObserver;
}

export class ReflowFreeDragController {
  private readonly options: ReflowFreeDragOptions;
  private cachedDropZones: CachedDropZone[] = [];
  private cachedIsRtl = false;
  private startX = 0;
  private startY = 0;
  private activePointerId: number | null = null;
  private captureTarget: PointerCaptureTarget | null = null;
  private pendingRafId: number | null = null;
  private pendingMoveEvent: DragPointerEvent | null = null;
  private resizeObserver: ResizeObserver | null = null;

  private state: DragState = {
    isDragging: false,
    itemId: null,
    translateX: 0,
    translateY: 0,
    activeDropZoneId: null,
    isRtl: false,
  };

  constructor(options: ReflowFreeDragOptions) {
    this.options = options;
  }

  getState(): DragState {
    return { ...this.state };
  }

  /**
   * Starts pointer drag: caches dropzone DOMRects and RTL direction ONCE.
   */
  startDrag(event: DragPointerEvent, itemId: string, dropZones: DropZoneTarget[]): void {
    if (!this.options.isBrowser) return;

    if (this.state.isDragging) {
      this.resetInternal();
    }

    this.cachedIsRtl = this.detectRtlDirection();

    // Single geometry read per dropzone on pointerdown
    this.invalidateDropZones(dropZones);

    this.startX = event.clientX;
    this.startY = event.clientY;
    this.activePointerId = event.pointerId;
    this.captureTarget = event.target ?? null;
    try {
      this.captureTarget?.setPointerCapture?.(event.pointerId);
    } catch {
      /* pointer inactive or element detached */
    }

    this.state = {
      isDragging: true,
      itemId,
      translateX: 0,
      translateY: 0,
      activeDropZoneId: this.hitTestCachedZones(event.clientX, event.clientY),
      isRtl: this.cachedIsRtl,
    };
  }

  /**
   * Refreshes cached dropzone DOMRects on scroll or ResizeObserver invalidation.
   */
  invalidateDropZones(dropZones: DropZoneTarget[]): void {
    if (!this.options.isBrowser) return;
    this.cachedDropZones = dropZones.map(zone => ({
      id: zone.id,
      rect: zone.getBoundingClientRect(),
    }));
  }

  /**
   * Observes container resize via ResizeObserver to invalidate cached dropzones.
   */
  observeContainerResize(containerEl: Element, getDropZones: () => DropZoneTarget[]): void {
    if (!this.options.isBrowser || this.resizeObserver) return;
    const ResizeCtor =
      this.options.ResizeObserverCtor ??
      (typeof ResizeObserver !== 'undefined' ? ResizeObserver : null);
    if (!ResizeCtor) return;

    this.resizeObserver = new ResizeCtor(() => {
      if (this.state.isDragging) {
        this.invalidateDropZones(getDropZones());
      }
    });
    this.resizeObserver.observe(containerEl);
  }

  /**
   * Processes pointermove using ONLY cached geometry (zero layout reflows).
   */
  moveDrag(event: DragPointerEvent): void {
    if (!this.options.isBrowser || !this.state.isDragging) return;
    if (this.activePointerId !== null && event.pointerId !== this.activePointerId) {
      return;
    }

    this.pendingMoveEvent = event;
    if (this.pendingRafId !== null) return;

    const raf =
      this.options.requestAnimationFrameFn ??
      (cb =>
        typeof requestAnimationFrame !== 'undefined' ? requestAnimationFrame(cb) : (cb(0), 1));

    let ranSync = false;
    const id = raf(() => {
      ranSync = true;
      this.pendingRafId = null;
      this.applyPendingMove();
    });
    if (!ranSync) {
      this.pendingRafId = id;
    }
  }

  endDrag(): { droppedZoneId: string | null; itemId: string | null } {
    if (!this.options.isBrowser) {
      return { droppedZoneId: null, itemId: null };
    }
    this.applyPendingMove();
    const result = {
      droppedZoneId: this.state.activeDropZoneId,
      itemId: this.state.itemId,
    };
    this.resetInternal();
    return result;
  }

  cancelDrag(): void {
    this.resetInternal();
  }

  dispose(): void {
    this.resetInternal();
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
  }

  /**
   * Keyboard drag state machine with RTL arrow inversion and aria-live announcements.
   */
  handleKeyboardDrag(
    key: string,
    itemId: string,
    orderedZoneIds: string[],
    currentIndex: number,
    isRtlOverride?: boolean,
    startIndex?: number
  ): KeyboardDragResult {
    if (!this.options.isBrowser || orderedZoneIds.length === 0) {
      return {
        active: false,
        grabbedItemId: null,
        targetIndex: -1,
        targetZoneId: null,
        announcement: '',
      };
    }

    const isRtl = isRtlOverride ?? this.detectRtlDirection();
    const maxIndex = orderedZoneIds.length - 1;
    const clampedIndex = Math.min(Math.max(0, currentIndex), maxIndex);

    if (key === 'Space' || key === ' ') {
      const zoneId = orderedZoneIds[clampedIndex] ?? null;
      return {
        active: true,
        grabbedItemId: itemId,
        targetIndex: clampedIndex,
        targetZoneId: zoneId,
        announcement: `Grabbed ${itemId} in ${zoneId ?? 'list'}. Use arrow keys to move, Enter to drop, Escape to cancel.`,
      };
    }

    if (key === 'Enter') {
      const zoneId = orderedZoneIds[clampedIndex] ?? null;
      return {
        active: false,
        grabbedItemId: null,
        targetIndex: clampedIndex,
        targetZoneId: zoneId,
        announcement: `Dropped ${itemId} into ${zoneId ?? 'list'}.`,
      };
    }

    if (key === 'Escape') {
      const restoreIndex = Math.min(Math.max(0, startIndex ?? clampedIndex), maxIndex);
      return {
        active: false,
        grabbedItemId: null,
        targetIndex: restoreIndex,
        targetZoneId: orderedZoneIds[restoreIndex] ?? null,
        announcement: `Cancelled dragging ${itemId}. Restored to ${orderedZoneIds[restoreIndex] ?? 'list'}.`,
        cancelled: true,
      };
    }

    let step = 0;
    if (key === 'ArrowRight') {
      step = isRtl ? -1 : 1;
    } else if (key === 'ArrowLeft') {
      step = isRtl ? 1 : -1;
    } else if (key === 'ArrowDown') {
      step = 1;
    } else if (key === 'ArrowUp') {
      step = -1;
    } else {
      return {
        active: true,
        grabbedItemId: itemId,
        targetIndex: clampedIndex,
        targetZoneId: orderedZoneIds[clampedIndex] ?? null,
        announcement: '',
      };
    }

    const nextIndex = Math.min(Math.max(0, clampedIndex + step), maxIndex);
    const nextZoneId = orderedZoneIds[nextIndex] ?? null;
    return {
      active: true,
      grabbedItemId: itemId,
      targetIndex: nextIndex,
      targetZoneId: nextZoneId,
      announcement: `Moved ${itemId} over ${nextZoneId ?? 'list'}.`,
    };
  }

  private detectRtlDirection(): boolean {
    if (!this.options.isBrowser) return false;
    const getStyle =
      this.options.getComputedStyleFn ??
      (typeof window !== 'undefined' ? window.getComputedStyle.bind(window) : null);
    if (this.options.hostElement && getStyle) {
      const dir = getStyle(this.options.hostElement).direction;
      if (dir === 'rtl') return true;
      if (dir === 'ltr') return false;
    }
    const docDir =
      this.options.documentRef?.documentElement?.getAttribute('dir') ??
      this.options.hostElement?.ownerDocument?.documentElement?.getAttribute('dir');
    return docDir === 'rtl';
  }

  private applyPendingMove(): void {
    const latest = this.pendingMoveEvent;
    this.pendingMoveEvent = null;
    if (!latest || !this.state.isDragging) return;

    this.state = {
      ...this.state,
      translateX: latest.clientX - this.startX,
      translateY: latest.clientY - this.startY,
      activeDropZoneId: this.hitTestCachedZones(latest.clientX, latest.clientY),
    };
  }

  private hitTestCachedZones(clientX: number, clientY: number): string | null {
    for (const zone of this.cachedDropZones) {
      const r = zone.rect;
      if (r.width <= 0 || r.height <= 0) continue;
      if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
        return zone.id;
      }
    }
    return null;
  }

  private resetInternal(): void {
    if (this.pendingRafId !== null) {
      const cancelRaf =
        this.options.cancelAnimationFrameFn ??
        (id => {
          if (typeof cancelAnimationFrame !== 'undefined') cancelAnimationFrame(id);
        });
      cancelRaf(this.pendingRafId);
      this.pendingRafId = null;
    }
    if (this.activePointerId !== null) {
      try {
        this.captureTarget?.releasePointerCapture?.(this.activePointerId);
      } catch {
        /* capture already lost or element detached */
      }
    }
    this.pendingMoveEvent = null;
    this.activePointerId = null;
    this.captureTarget = null;
    this.cachedDropZones = [];
    this.state = {
      isDragging: false,
      itemId: null,
      translateX: 0,
      translateY: 0,
      activeDropZoneId: null,
      isRtl: false,
    };
  }
}
