import { useUiStore } from '../store/uiStore';
import type { HistoryFilter, HistorySort } from '../types/payment';
import { SearchIcon } from './icons';

const FILTERS: { value: HistoryFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'success', label: 'Success' },
  { value: 'failed', label: 'Failed' },
  { value: 'timeout', label: 'Timeout' },
];

const SORTS: { value: HistorySort; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'amount-desc', label: 'Highest amount' },
  { value: 'amount-asc', label: 'Lowest amount' },
];

export function HistoryToolbar({ counts }: { counts: Record<HistoryFilter, number> }) {
  const query = useUiStore((state) => state.historyQuery);
  const filter = useUiStore((state) => state.historyFilter);
  const sort = useUiStore((state) => state.historySort);
  const setQuery = useUiStore((state) => state.setHistoryQuery);
  const setFilter = useUiStore((state) => state.setHistoryFilter);
  const setSort = useUiStore((state) => state.setHistorySort);

  return (
    <div className="toolbar">
      <div className="field toolbar__search">
        <label htmlFor="history-search">Search</label>
        <div className="field__control">
          <SearchIcon size={16} className="input-icon" />
          <input
            id="history-search"
            type="search"
            className="has-icon"
            placeholder="ID, name, last 4 digits or amount"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
      </div>

      <div className="field toolbar__sort">
        <label htmlFor="history-sort">Sort by</label>
        <select
          id="history-sort"
          value={sort}
          onChange={(event) => setSort(event.target.value as HistorySort)}
        >
          {SORTS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="filters" role="group" aria-label="Filter by status">
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            className="chip"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {label}
            <span className="chip__count">{counts[value]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
