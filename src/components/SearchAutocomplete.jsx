import { useState, useEffect, useRef } from 'react';
import { getStockSymbols } from '../api/finnhub';

export function SearchAutocomplete({ value, onChange, onSelect, placeholder }) {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [symbols, setSymbols] = useState([]);
  const wrapperRef = useRef(null);

  useEffect(() => {
    setLoading(true);
    getStockSymbols()
      .then((data) => {
        const list = (data || []).filter((s) => s.symbol && s.description);
        setSymbols(list);
      })
      .catch(() => setSymbols([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!value.trim()) {
      setSuggestions([]);
      return;
    }
    const q = value.toUpperCase();
    const matches = symbols
      .filter((s) => (s.symbol && String(s.symbol).startsWith(q)) || (s.description || '').toUpperCase().includes(q))
      .slice(0, 8);
    setSuggestions(matches);
  }, [value, symbols]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (item) => {
    onSelect?.(item.symbol);
    setShowDropdown(false);
    setSuggestions([]);
  };

  return (
    <div ref={wrapperRef} className="relative flex-1">
      <input
        type="text"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setShowDropdown(true);
        }}
        onFocus={() => setShowDropdown(true)}
        placeholder={placeholder}
        className="w-full pl-12 pr-4 py-3 bg-slate-900/50 backdrop-blur-md border border-white/5 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50"
      />
      {showDropdown && suggestions.length > 0 && (
        <ul className="absolute z-50 mt-1 w-full rounded-xl border border-white/5 backdrop-blur-md bg-slate-900/95 py-2 shadow-xl max-h-64 overflow-auto">
          {suggestions.map((item) => (
            <li key={item.symbol}>
              <button
                type="button"
                onClick={() => handleSelect(item)}
                className="w-full text-left px-4 py-2 hover:bg-slate-800/80 transition-colors flex justify-between items-center"
              >
                <span className="font-medium text-slate-100">{item.symbol}</span>
                <span className="text-slate-400 text-sm truncate ml-2">{item.description}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
