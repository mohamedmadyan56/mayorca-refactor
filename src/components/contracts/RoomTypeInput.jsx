export const RoomTypeInput = ({ label, fieldName, value, onChange }) => (
  <div>
    <label className="block text-[11px] text-gray-400 mb-1">{label}</label>
    <input
      type="number"
      min="0"
      placeholder="0"
      value={value === undefined ? '' : value}
      onChange={e => onChange(fieldName, e.target.value === '' ? undefined : parseInt(e.target.value, 10))}
      className="w-full bg-[#152238] border border-white/5 rounded-lg px-3 py-1.5 text-white outline-none focus:border-[var(--color-secondary)] text-xs font-mono"
    />
  </div>
);
