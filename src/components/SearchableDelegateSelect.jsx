import { useState, useRef } from 'react';
import { normalizeArabic } from '../lib/store';

export const SearchableDelegateSelect = ({ delegates, value, onChange, placeholder = 'مندوب / غير محدد' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const wrapperRef = useRef(null);

  const selectedDel = delegates.find(d => d.id === value);
  const filtered = delegates.filter(d => normalizeArabic(d.nameAr).includes(normalizeArabic(search)));

  return (
    <div className="relative" ref={wrapperRef} tabIndex={0} onBlur={(e) => {
      if (!wrapperRef.current?.contains(e.relatedTarget)) {
        setIsOpen(false);
      }
    }}>
      <div
        className="bg-[#152238] border border-white/5 rounded-lg px-4 py-2 text-white cursor-pointer min-h-[40px] flex items-center justify-between"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>{selectedDel ? selectedDel.nameAr : placeholder}</span>
        <span className="text-gray-500 text-xs">▼</span>
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-[#152238] border border-white/10 rounded-lg shadow-xl max-h-60 flex flex-col">
          <div className="p-2 border-b border-white/5 shrink-0">
            <input
              type="text"
              autoFocus
              placeholder="ابحث عن مندوب..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#0A192F] border border-white/10 rounded px-3 py-1.5 text-sm text-white outline-none focus:border-[var(--color-secondary)]"
            />
          </div>
          <div className="overflow-y-auto flex-1">
            <div
              className={`px-4 py-2 text-sm cursor-pointer hover:bg-white/5 ${!value ? 'text-[var(--color-secondary)] font-bold' : 'text-gray-300'}`}
              onClick={() => { onChange(''); setIsOpen(false); setSearch(''); }}
            >
              {placeholder}
            </div>
            {filtered.map(d => (
              <div
                key={d.id}
                className={`px-4 py-2 text-sm cursor-pointer hover:bg-white/5 ${value === d.id ? 'text-[var(--color-secondary)] font-bold' : 'text-white'}`}
                onClick={() => { onChange(d.id); setIsOpen(false); setSearch(''); }}
              >
                {d.nameAr}
              </div>
            ))}
            {filtered.length === 0 && <div className="px-4 py-3 text-xs text-gray-500 text-center">لم يتم العثور على مناديب</div>}
          </div>
        </div>
      )}
    </div>
  );
};
