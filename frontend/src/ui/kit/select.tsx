import { type KeyboardEvent, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import type { SelectProps } from './form';

/** Select-only combobox: arrows, Home/End, typeahead, Enter, Escape and Tab. */
export const Select = (p: SelectProps) => {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const selected = Math.max(
    0,
    p.options.findIndex((o) => o.value === p.value)
  );
  const [active, setActive] = useState(selected);
  const [box, setBox] = useState({ top: 0, left: 0, width: 0, maxHeight: 280 });
  const search = useRef({ text: '', at: 0 });
  const choose = (index: number) => {
    const option = p.options[index];
    if (option) p.onChange(option.value);
    setOpen(false);
  };
  const show = () => {
    setActive(selected);
    setOpen(true);
  };
  useLayoutEffect(() => {
    if (!open || !button.current) return;
    const r = button.current.getBoundingClientRect();
    const height = Math.min(280, p.options.length * 46 + 12);
    const below = window.innerHeight - r.bottom - 12;
    const up = below < Math.min(height, 180) && r.top > below;
    setBox({
      top: up ? Math.max(8, r.top - height - 6) : r.bottom + 6,
      left: Math.max(8, Math.min(r.left, window.innerWidth - r.width - 8)),
      width: r.width,
      maxHeight: up ? Math.min(height, r.top - 14) : Math.min(height, below),
    });
  }, [open, p.options.length]);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!button.current?.contains(e.target as Node) && !list.current?.contains(e.target as Node))
        setOpen(false);
    };
    const close = (e: Event) => {
      if (!list.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    window.addEventListener('resize', close);
    document.addEventListener('scroll', close, true);
    return () => {
      document.removeEventListener('pointerdown', outside);
      window.removeEventListener('resize', close);
      document.removeEventListener('scroll', close, true);
    };
  }, [open]);
  useEffect(() => {
    if (!open || !list.current) return;
    const option = list.current.children[active] as HTMLElement | undefined;
    if (option) {
      const top = option.offsetTop;
      if (top < list.current.scrollTop) list.current.scrollTop = top;
      else if (top + option.offsetHeight > list.current.scrollTop + list.current.clientHeight)
        list.current.scrollTop = top + option.offsetHeight - list.current.clientHeight;
    }
  }, [open, active]);
  const keydown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = p.options.length - 1;
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      return;
    }
    if (e.key === 'Tab') {
      if (open) choose(active);
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (open) choose(active);
      else show();
      return;
    }
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      setOpen(true);
      setActive((i) =>
        e.key === 'Home'
          ? 0
          : e.key === 'End'
            ? last
            : !open
              ? selected
              : Math.max(0, Math.min(last, i + (e.key === 'ArrowDown' ? 1 : -1)))
      );
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      search.current.text =
        performance.now() - search.current.at < 700 ? search.current.text + e.key : e.key;
      search.current.at = performance.now();
      const i = p.options.findIndex((o) =>
        o.label.toLocaleLowerCase().startsWith(search.current.text.toLocaleLowerCase())
      );
      if (i >= 0) {
        e.preventDefault();
        setOpen(true);
        setActive(i);
      }
    }
  };
  return (
    <div className={`field${p.error ? ' field--error' : ''}`}>
      <label id={id + '-label'} className="field__label" htmlFor={id}>
        {p.label}
        {p.required ? <span className="field__req"> *</span> : null}
      </label>
      <input type="hidden" name={p.name} value={p.value} />
      <button
        ref={button}
        id={id}
        type="button"
        className="field__input custom-select"
        role="combobox"
        aria-labelledby={id + '-label'}
        aria-controls={id + '-list'}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-required={p.required}
        aria-invalid={p.error ? true : undefined}
        aria-describedby={p.error ? id + '-error' : undefined}
        aria-activedescendant={open ? id + '-option-' + active : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={keydown}
        onBlur={() => setOpen(false)}
      >
        <span>{p.options.find((o) => o.value === p.value)?.label ?? p.placeholder ?? '—'}</span>
        <span className="custom-select__chevron" aria-hidden>
          ⌄
        </span>
      </button>
      {open &&
        createPortal(
          <div
            ref={list}
            id={id + '-list'}
            role="listbox"
            aria-labelledby={id + '-label'}
            className="custom-select__list"
            data-lenis-prevent
            style={{ ...box, direction: document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr' }}
          >
            {p.options.map((o, i) => (
              <div
                key={o.value}
                id={id + '-option-' + i}
                role="option"
                aria-selected={i === active}
                data-current={o.value === p.value}
                className="custom-select__option"
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => {
                  choose(i);
                  button.current?.focus({ preventScroll: true });
                }}
                onPointerMove={() => setActive(i)}
              >
                <span>{o.label}</span>
                {o.value === p.value ? <span aria-hidden>✓</span> : null}
              </div>
            ))}
          </div>,
          document.body
        )}
      {p.error ? (
        <span className="field__error" id={id + '-error'} role="alert">
          {p.error}
        </span>
      ) : null}
    </div>
  );
};
