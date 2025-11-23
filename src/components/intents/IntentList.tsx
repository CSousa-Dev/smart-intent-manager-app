import { useMemo } from 'react';
import './IntentList.css';
import IntentTable from './IntentTable';
import { useTenants } from '@/hooks/useTenants';
import type { IntentResponse } from '@/types/intents';

type ViewMode = 'byTenant' | 'all';
type StatusFilter = 'ALL' | IntentResponse['status'];
export type SortField = 'createdAt' | 'label' | 'status';

interface IntentListProps {
  intents: IntentResponse[];
  loading?: boolean;
  error?: Error | null;
  viewMode: ViewMode;
  tenantId: string;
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
  tenantId,
  statusFilter,
  searchQuery,
  sortField,
  sortDirection,
  onView,
  onEdit,
  onDelete,
  onSort,
}: IntentListProps) => {
  const { getTenantName } = useTenants();
  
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

  const tenantName = viewMode === 'byTenant' && tenantId ? getTenantName(tenantId) : null;

  return (
    <div className="intent-list">
      <div className="intent-list-header">
        <div className="intent-list-title-section">
          <h3>Intenções</h3>
          {tenantName && (
            <span className="intent-list-tenant-badge">
              <span className="tenant-badge-icon">🏢</span>
              <span className="tenant-badge-text">{tenantName}</span>
            </span>
          )}
        </div>
        <span className="intent-count">
          {filteredIntents.length} {filteredIntents.length === 1 ? 'intenção' : 'intenções'}
        </span>
      </div>

      <IntentTable
        intents={filteredIntents}
        loading={loading}
        currentTenantId={viewMode === 'byTenant' ? tenantId : undefined}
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

