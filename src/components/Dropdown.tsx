"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Icon, { type IconName } from "./Icon";

export interface DropdownOption {
  value: string;
  label: string;
  /** Small text on the right, e.g. an event count. */
  hint?: string;
  /** Options with the same group are listed under that heading. */
  group?: string;
}

interface Props {
  id?: string;
  /** Accessible name, e.g. "City". */
  label: string;
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  icon?: IconName;
  /** Adds a search box (useful for long lists like cities). */
  searchable?: boolean;
  searchPlaceholder?: string;
  placeholder?: string;
  className?: string;
}

/** Styled replacement for <select>: listbox popover with keyboard support, groups and optional search. */
export default function Dropdown({
  id, label, value, options, onChange, icon, searchable, searchPlaceholder = "Search", placeholder = "Select", className,
}: Props) {
  const autoId = useId();
  const baseId = id ?? `dd${autoId.replace(/:/g, "")}`;
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selected = options.find((o) => o.value === value);
  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase();
    return n ? options.filter((o) => o.label.toLowerCase().includes(n)) : options;
  }, [options, q]);

  // Open: reset search, highlight the selected option, focus search or list.
  useEffect(() => {
    if (!open) return;
    setQ("");
    const idx = Math.max(0, options.findIndex((o) => o.value === value));
    setActive(idx);
    requestAnimationFrame(() => {
      (searchable ? searchRef.current : listRef.current)?.focus();
      listRef.current?.querySelector<HTMLElement>(`[data-index="${idx}"]`)?.scrollIntoView({ block: "nearest" });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Close on outside click.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const choose = (v: string) => {
    onChange(v);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(filtered.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(filtered.length - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const o = filtered[active];
      if (o) choose(o.value);
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  let lastGroup: string | undefined;

  return (
    <div className={`dd ${open ? "open" : ""} ${className ?? ""}`} ref={rootRef} onKeyDown={onKey}>
      <button
        ref={triggerRef}
        id={baseId}
        type="button"
        className="dd-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${baseId}-list`}
        aria-label={`${label}: ${selected?.label ?? placeholder}`}
        onClick={() => setOpen((o) => !o)}
      >
        {icon && <Icon name={icon} size={16} className="dd-icon" />}
        <span className={`dd-value ${selected ? "" : "placeholder"}`}>{selected?.label ?? placeholder}</span>
        <Icon name="chevron-down" size={16} className="dd-chevron" />
      </button>

      {open && (
        <div className="dd-panel">
          {searchable && (
            <div className="dd-search">
              <Icon name="search" size={16} />
              <input
                ref={searchRef}
                aria-label={searchPlaceholder}
                placeholder={searchPlaceholder}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setActive(0);
                }}
                aria-controls={`${baseId}-list`}
                aria-activedescendant={filtered[active] ? `${baseId}-opt-${active}` : undefined}
              />
            </div>
          )}
          <ul
            ref={listRef}
            id={`${baseId}-list`}
            role="listbox"
            aria-label={label}
            tabIndex={-1}
            className="dd-list"
            aria-activedescendant={filtered[active] ? `${baseId}-opt-${active}` : undefined}
          >
            {filtered.length === 0 && <li className="dd-empty">No matches</li>}
            {filtered.map((o, i) => {
              const heading = o.group && o.group !== lastGroup ? o.group : null;
              lastGroup = o.group;
              return (
                <li key={o.value} role="presentation">
                  {heading && <div className="dd-group" role="presentation">{heading}</div>}
                  <div
                    id={`${baseId}-opt-${i}`}
                    data-index={i}
                    role="option"
                    aria-selected={o.value === value}
                    className={`dd-option ${i === active ? "active" : ""} ${o.value === value ? "selected" : ""}`}
                    onMouseEnter={() => setActive(i)}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => choose(o.value)}
                  >
                    <span className="dd-check">{o.value === value && <Icon name="check" size={14} strokeWidth={3} />}</span>
                    <span className="dd-label">{o.label}</span>
                    {o.hint && <span className="dd-hint">{o.hint}</span>}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
