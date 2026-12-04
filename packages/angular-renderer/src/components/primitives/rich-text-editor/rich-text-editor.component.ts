import {
  Component,
  input,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  forwardRef,
  viewChild,
  ViewContainerRef,
  output,
  computed,
  inject,
  ElementRef,
  SecurityContext,
  signal,
  effect,
  untracked,
} from '@angular/core';
import { InteractionContract } from '@origostudio/core';
import { OrigoAdapter, coerceContractProps } from '../../../adapters/web/adapter';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DomSanitizer } from '@angular/platform-browser';

export interface RichTextEditorProps {
  permissions?: Record<string, string>;
  rules?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  toolbar?: string[];
  'aria-label'?: string;
  'aria-describedby'?: string;
}

@Component({
  selector: 'origo-rich-text-editor',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './rich-text-editor.component.html',
  styleUrls: ['./rich-text-editor.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.ShadowDom,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => RichTextEditorComponent),
      multi: true,
    },
  ],
  host: {
    '[class.origo-rich-text-editor]': 'true',
    '[attr.data-testid]': 'contract().id',
    '[attr.aria-label]': 'computedAriaLabel()',
    '[attr.aria-describedby]': 'computedAriaDescribedBy()',
  },
})
export class RichTextEditorComponent
  implements OrigoAdapter<RichTextEditorProps>, ControlValueAccessor
{
  static readonly contractSchema = {
    permissions: 'object',
    rules: 'object',
    metadata: 'object',
    toolbar: 'object', // array of strings
    'aria-label': 'string',
    'aria-describedby': 'string',
  } as const;
  static readonly strictContract = false;

  contract = input.required<InteractionContract<RichTextEditorProps>>();
  vc = viewChild.required('vc', { read: ViewContainerRef });
  contentRef = viewChild<ElementRef<HTMLElement>>('contentEl');

  focus = output<FocusEvent>();
  blur = output<FocusEvent>();

  protected props = computed(() => {
    return coerceContractProps<RichTextEditorProps>(
      this.contract().props,
      RichTextEditorComponent.contractSchema
    );
  });

  computedToolbar = computed(() => {
    const t = this.props()?.toolbar;
    return Array.isArray(t) ? t : ['bold', 'italic', 'underline'];
  });

  computedAriaLabel = computed(() => this.props()?.['aria-label'] || null);
  computedAriaDescribedBy = computed(() => this.props()?.['aria-describedby'] || null);

  disabled = false;
  activeFormats = signal<Record<string, boolean>>({});
  private pendingHtml: string | null = null;
  private savedRange: Range | null = null;

  private sanitizer = inject(DomSanitizer);

  constructor() {
    effect(() => {
      const el = this.contentRef()?.nativeElement;
      untracked(() => {
        if (el && this.pendingHtml !== null) {
          if (el.innerHTML !== this.pendingHtml) {
            el.innerHTML = this.pendingHtml;
          }
          this.pendingHtml = null;
        }
      });
    });
  }

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onChange: (value: string) => void = () => {};
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onTouched: () => void = () => {};

  writeValue(obj: unknown): void {
    const val = typeof obj === 'string' ? obj : '';
    const safeHtml = this.sanitizer.sanitize(SecurityContext.HTML, val) || '';
    this.pendingHtml = safeHtml;

    const el = this.contentRef()?.nativeElement;
    if (el) {
      if (el.innerHTML !== safeHtml) {
        el.innerHTML = safeHtml;
      }
      this.pendingHtml = null;
      this.savedRange = null;
      this.activeFormats.set({});
    }
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState?(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  onInput(event: Event) {
    if (this.disabled) return;
    const target = event.target as HTMLElement;
    this.onChange(target.innerHTML);
    this.syncSelectionState();
  }

  onFocus(event: FocusEvent) {
    this.syncSelectionState();
    this.focus.emit(event);
  }

  onBlur(event: FocusEvent) {
    this.onTouched();
    this.blur.emit(event);
  }

  syncSelectionState() {
    const el = this.contentRef()?.nativeElement;
    if (!el) return;
    const range = this.resolveActiveRange(el);
    if (range) {
      this.savedRange = range.cloneRange();
      this.activeFormats.set({
        bold: this.hasAncestorTag(range.commonAncestorContainer, el, ['b', 'strong']),
        italic: this.hasAncestorTag(range.commonAncestorContainer, el, ['i', 'em']),
        underline: this.hasAncestorTag(range.commonAncestorContainer, el, ['u']),
      });
    }
  }

  isCommandActive(command: string): boolean {
    return !!this.activeFormats()[command];
  }

  getButtonGlyph(command: string): string {
    switch (command) {
      case 'bold':
        return 'B';
      case 'italic':
        return 'I';
      case 'underline':
        return 'U';
      default:
        return command.slice(0, 1).toUpperCase();
    }
  }

  getButtonTitle(command: string): string {
    return command.charAt(0).toUpperCase() + command.slice(1);
  }

  private hasAncestorTag(node: Node | null, boundary: HTMLElement, tags: string[]): boolean {
    let curr: Node | null = node;
    while (curr && curr !== boundary) {
      if (curr.nodeType === Node.ELEMENT_NODE) {
        const tag = (curr as Element).tagName.toLowerCase();
        if (tags.includes(tag)) return true;
      }
      curr = curr.parentNode;
    }
    return false;
  }

  private findClosestFormatAncestor(
    node: Node | null,
    boundary: HTMLElement,
    tags: string[]
  ): HTMLElement | null {
    let curr: Node | null = node;
    while (curr && curr !== boundary) {
      if (curr.nodeType === Node.ELEMENT_NODE) {
        const el = curr as HTMLElement;
        if (tags.includes(el.tagName.toLowerCase())) {
          return el;
        }
      }
      curr = curr.parentNode;
    }
    return null;
  }

  private resolveActiveRange(el: HTMLElement): Range | null {
    const rootNode = el.getRootNode() as ShadowRoot & { getSelection?: () => Selection | null };
    if (typeof rootNode?.getSelection === 'function') {
      const shadowSel = rootNode.getSelection();
      if (shadowSel && shadowSel.rangeCount > 0) {
        const r = shadowSel.getRangeAt(0);
        if (el.contains(r.commonAncestorContainer)) {
          return r;
        }
      }
    }

    const winSel = typeof window !== 'undefined' ? window.getSelection() : null;
    if (winSel) {
      const composedSel = winSel as Selection & {
        getComposedRanges?: (options: { shadowRoots: ShadowRoot[] }) => StaticRange[];
      };
      if (typeof composedSel.getComposedRanges === 'function' && rootNode instanceof ShadowRoot) {
        try {
          const composed = composedSel.getComposedRanges({ shadowRoots: [rootNode] });
          if (composed.length > 0) {
            const sr = composed[0];
            if (el.contains(sr.startContainer) && el.contains(sr.endContainer)) {
              const range = document.createRange();
              range.setStart(sr.startContainer, sr.startOffset);
              range.setEnd(sr.endContainer, sr.endOffset);
              return range;
            }
          }
        } catch {
          // Ignore getComposedRanges errors and fall back
        }
      }

      if (winSel.rangeCount > 0) {
        const r = winSel.getRangeAt(0);
        if (el.contains(r.commonAncestorContainer)) {
          return r;
        }
      }
    }

    if (this.savedRange && el.contains(this.savedRange.commonAncestorContainer)) {
      return this.savedRange;
    }
    return null;
  }

  private applySelectionRange(el: HTMLElement, range: Range): void {
    const rootNode = el.getRootNode() as ShadowRoot & { getSelection?: () => Selection | null };
    const sel =
      (typeof rootNode?.getSelection === 'function' ? rootNode.getSelection() : null) ??
      (typeof window !== 'undefined' ? window.getSelection() : null);
    if (sel) {
      try {
        sel.removeAllRanges();
        sel.addRange(range);
      } catch {
        // Ignore selection errors in headless JSDOM
      }
    }
    this.savedRange = range.cloneRange();
  }

  execCommand(command: string) {
    if (this.disabled || typeof document === 'undefined') return;
    const tagMap: Record<string, { primary: string; aliases: string[] }> = {
      bold: { primary: 'b', aliases: ['b', 'strong'] },
      italic: { primary: 'i', aliases: ['i', 'em'] },
      underline: { primary: 'u', aliases: ['u'] },
    };
    const spec = tagMap[command];
    if (!spec) return;

    const el = this.contentRef()?.nativeElement;
    if (!el) return;

    const range = this.resolveActiveRange(el);
    el.focus();
    if (!range) {
      if (typeof document.execCommand === 'function') {
        try {
          document.execCommand(command, false);
          this.onChange(el.innerHTML);
          this.syncSelectionState();
        } catch {
          // Ignore unsupported execCommand
        }
      }
      return;
    }

    const existingWrapper = this.findClosestFormatAncestor(
      range.commonAncestorContainer,
      el,
      spec.aliases
    );

    if (existingWrapper && !range.collapsed) {
      // Unwrap only the selected range while preserving sibling formatting
      const parent = existingWrapper.parentNode;
      if (parent) {
        const beforeRange = document.createRange();
        beforeRange.setStart(existingWrapper, 0);
        beforeRange.setEnd(range.startContainer, range.startOffset);

        const afterRange = document.createRange();
        afterRange.setStart(range.endContainer, range.endOffset);
        afterRange.setEnd(existingWrapper, existingWrapper.childNodes.length);

        const beforeFrag = beforeRange.extractContents();
        const selectedFrag = range.extractContents();
        const afterFrag = afterRange.extractContents();

        const tagName = existingWrapper.tagName.toLowerCase();
        const frag = document.createDocumentFragment();
        if (beforeFrag.textContent || beforeFrag.firstElementChild) {
          const beforeEl = document.createElement(tagName);
          beforeEl.appendChild(beforeFrag);
          frag.appendChild(beforeEl);
        }

        const firstSelected = selectedFrag.firstChild;
        const lastSelected = selectedFrag.lastChild;
        frag.appendChild(selectedFrag);

        if (afterFrag.textContent || afterFrag.firstElementChild) {
          const afterEl = document.createElement(tagName);
          afterEl.appendChild(afterFrag);
          frag.appendChild(afterEl);
        }

        parent.replaceChild(frag, existingWrapper);
        if (firstSelected && lastSelected) {
          const newRange = document.createRange();
          newRange.setStartBefore(firstSelected);
          newRange.setEndAfter(lastSelected);
          this.applySelectionRange(el, newRange);
        }
      }
    } else if (range.collapsed) {
      // Try native execCommand for collapsed caret inside contentEditable, else insert styled container
      if (typeof document.execCommand === 'function') {
        try {
          document.execCommand(command, false);
        } catch {
          // Ignore if unsupported
        }
      }
    } else {
      const newNode = document.createElement(spec.primary);
      try {
        range.surroundContents(newNode);
      } catch {
        newNode.appendChild(range.extractContents());
        range.insertNode(newNode);
      }
      const newRange = document.createRange();
      newRange.selectNodeContents(newNode);
      this.applySelectionRange(el, newRange);
    }

    this.onChange(el.innerHTML);
    this.syncSelectionState();
  }
}
