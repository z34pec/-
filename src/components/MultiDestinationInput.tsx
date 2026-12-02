import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronDown, Plus, X } from 'lucide-react';
import type { ComboboxOption } from './ComboboxInput.tsx';

interface MultiDestinationInputProps {
  destinations: string[];
  pendingValue: string;
  onPendingChange: (value: string) => void;
  onChangeDestinations: (next: string[]) => void;
  onPersistDestination?: (city: string) => Promise<void> | void;
  options: ComboboxOption[];
}

export function MultiDestinationInput({
  destinations,
  pendingValue,
  onPendingChange,
  onChangeDestinations,
  onPersistDestination,
  options,
}: MultiDestinationInputProps) {
  const inputId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const selectedLower = new Set(destinations.map((d) => d.toLowerCase()));
  const query = pendingValue.trim().toLowerCase();

  const availableOptions = options.filter((opt) => {
    if (selectedLower.has(opt.value.toLowerCase())) return false;
    if (!query) return true;
    return opt.value.toLowerCase().includes(query);
  });

  const exactOptionMatch = options.some(
    (opt) => opt.value.toLowerCase() === query
  );

  function addCity(raw: string) {
    const clean = raw.trim();
    if (!clean) return;
    if (!selectedLower.has(clean.toLowerCase())) {
      onChangeDestinations([...destinations, clean]);
    }
    const alreadyInDirectory = options.some(
      (opt) => opt.value.toLowerCase() === clean.toLowerCase()
    );
    if (!alreadyInDirectory && onPersistDestination) {
      void onPersistDestination(clean);
    }
    onPendingChange('');
    setOpen(false);
  }

  function removeCity(index: number) {
    onChangeDestinations(destinations.filter((_, i) => i !== index));
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      if (pendingValue.trim()) {
        e.preventDefault();
        addCity(pendingValue);
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="flex items-baseline justify-between gap-2 mb-1.5">
        <label htmlFor={inputId} className="block text-sm font-medium text-slate-800">
          Место на патување <span className="text-red-600">*</span>
        </label>
        <span className="text-xs text-slate-500">Може повеќе градови</span>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1 min-w-0">
          <input
            id={inputId}
            type="text"
            value={pendingValue}
            autoComplete="off"
            placeholder={
              destinations.length === 0
                ? 'На пр. Велес (или додадете повеќе)'
                : 'Додади следен град...'
            }
            onFocus={() => {
              if (availableOptions.length > 0 || pendingValue.trim()) setOpen(true);
            }}
            onChange={(e) => {
              onPendingChange(e.target.value);
              setOpen(true);
            }}
            onKeyDown={handleKeyDown}
            className="w-full h-10 rounded-lg border border-slate-300 bg-white pl-3.5 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A5F] focus:ring-2 focus:ring-[#1E3A5F]/15 transition-colors"
          />
          {availableOptions.length > 0 && (
            <button
              type="button"
              tabIndex={-1}
              aria-label="Прикажи зачувани места"
              onClick={() => setOpen((prev) => !prev)}
              className="absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <ChevronDown className={`w-4 h-4 transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => addCity(pendingValue)}
          disabled={!pendingValue.trim()}
          title="Додади град во посетата"
          className="h-10 px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed text-slate-800 text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Додади</span>
        </button>
      </div>

      {open && (availableOptions.length > 0 || (pendingValue.trim() && !exactOptionMatch)) && (
        <ul
          role="listbox"
          className="absolute z-30 mt-1.5 max-h-52 w-full overflow-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
        >
          {pendingValue.trim() && !exactOptionMatch && !selectedLower.has(query) && (
            <li>
              <button
                type="button"
                onClick={() => addCity(pendingValue)}
                className="flex w-full items-center gap-2 px-3.5 py-2 text-left text-sm font-medium text-[#1E3A5F] hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Додади „{pendingValue.trim()}“</span>
              </button>
            </li>
          )}

          {availableOptions.map((opt) => (
            <li key={opt.value}>
              <button
                type="button"
                onClick={() => addCity(opt.value)}
                className="flex w-full items-center justify-between gap-3 px-3.5 py-2 text-left text-sm text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <span className="font-medium truncate">{opt.value}</span>
                {opt.secondary && (
                  <span className="text-xs text-slate-500 tabular-nums shrink-0">{opt.secondary}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      {destinations.length > 0 && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {destinations.map((city, idx) => (
            <div
              key={`${city}-${idx}`}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 pl-2.5 pr-1.5 py-1 text-xs font-medium text-slate-800"
            >
              <span className="font-mono text-[11px] text-slate-500 tabular-nums">{idx + 1}.</span>
              <span>{city}</span>
              <button
                type="button"
                onClick={() => removeCity(idx)}
                aria-label={`Отстрани ${city}`}
                className="p-0.5 rounded text-slate-400 hover:text-red-600 hover:bg-slate-200/70 transition-colors cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
