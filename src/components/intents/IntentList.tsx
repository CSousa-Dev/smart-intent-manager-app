import { useMemo } from 'react';
import './IntentList.css';
import IntentTable from './IntentTable';
import type { IntentResponse } from '@/types/intents';

type ViewMode = 'byClient' | 'all';
type StatusFilter = 'ALL' | IntentResponse['status'];
export type SortField = 'createdAt' | 'label' | 'status';

interface IntentListProps {
  intents: IntentResponse[];
  loading?: boolean;
  error?: Error | null;
  viewMode: ViewMode;
  clientId: string;
  statusFilter: StatusFilter;
  searchQuery: string;
  sortField: SortField;
  sortDirection: 'asc' | 'desc';
  onView: (intent: IntentResponse) => void;
  onEdit: (intent: IntentResponse) => void;
  onDelete: (intent: IntentResponse) => void;
  onSort: (field: SortField) => void;
}

const IntentList = ({
  intents,
  loading = false,
  error,
  viewMode,
  clientId,
  statusFilter,
  searchQuery,
  sortField,
  sortDirection,
  onView,
  onEdit,
  onDelete,
  onSort,
}: IntentListProps) => {
  const filteredIntents = useMemo(() => {
    let filtered = [...intents];

    // Filtro por status
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter((intent) => intent.status === statusFilter);
    }

    // Filtro por busca
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (intent) =>
          intent.label.toLowerCase().includes(query) ||
          intent.description.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [intents, statusFilter, searchQuery]);

  if (error) {
    return (
      <div className="intent-list-error">
        <p className="error-message">Erro ao carregar intenções: {error.message}</p>
      </div>
    );
  }

  return (
    <div className="intent-list">
      <div className="intent-list-header">
        <h3>Intenções</h3>
        <span className="intent-count">
          {filteredIntents.length} {filteredIntents.length === 1 ? 'intenção' : 'intenções'}
        </span>
      </div>

      <IntentTable
        intents={filteredIntents}
        loading={loading}
        onView={onView}
        onEdit={onEdit}
        onDelete={onDelete}
        sortField={sortField}
        sortDirection={sortDirection}
        onSort={onSort}
      />
    </div>
  );
};

export default IntentList;

