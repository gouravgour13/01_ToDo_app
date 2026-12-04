'use client';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' },
  { key: 'overdue', label: 'Overdue' },
];

export default function TodoFilters({ activeFilter, counts, onChange }) {
  return (
    <div className="filters" role="tablist" aria-label="Filter tasks">
      {FILTERS.map(({ key, label }) => (
        <button
          key={key}
          type="button"
          className={`filter-btn ${activeFilter === key ? 'active' : ''}`}
          onClick={() => onChange(key)}
        >
          {label} <span className="count">{counts[key] ?? 0}</span>
        </button>
      ))}
    </div>
  );
}
