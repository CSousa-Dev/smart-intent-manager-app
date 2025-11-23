import React from 'react';
import './IntentFilters.css';
import TenantSelect from '../shared/TenantSelect';
import type { IntentResponse } from '@/types/intents';

type ViewMode = 'byTenant' | 'all';
export type StatusFilter = 'ALL' | IntentResponse['status'];

interface IntentFiltersProps {
  viewMode: ViewMode;
  tenantId: string;
  statusFilter: StatusFilter;
  searchQuery: string;
  onViewModeChange: (mode: ViewMode) => void;
  onTenantIdChange: (tenantId: string) => void;
  onStatusFilterChange: (status: StatusFilter) => void;
  onSearchChange: (query: string) => void;
  onApply: () => void;
  onClear: () => void;
}

const IntentFilters = ({
  viewMode,
  tenantId,
  statusFilter,
  searchQuery,
  onViewModeChange,
  onTenantIdChange,
  onStatusFilterChange,
  onSearchChange,
  onApply,
  onClear,
}: IntentFiltersProps) => {
  const hasFilters = viewMode === 'byTenant' || statusFilter !== 'ALL' || searchQuery.length > 0;

  return (
    <div className="intent-filters">
      <div className="filters-row">
        <div className="filter-group">
          <label className="filter-label">Modo de Visualização</label>
          <div className="toggle-buttons">
            <button
              className={`toggle-btn ${viewMode === 'byTenant' ? 'active' : ''}`}
              onClick={() => onViewModeChange('byTenant')}
            >
              Por Tenant
            </button>
            <button
              className={`toggle-btn ${viewMode === 'all' ? 'active' : ''}`}
              onClick={() => onViewModeChange('all')}
            >
              Todas
            </button>
          </div>
        </div>

        {viewMode === 'byTenant' && (
          <div className="filter-group">
            <TenantSelect
              selectedTenantId={tenantId}
              onChange={(id) => {
                onTenantIdChange(id);
              }}
              placeholder="Selecione um tenant para filtrar"
              required
              onApply={onApply}
              label="Tenant"
            />
          </div>
        )}

        <div className="filter-group">
          <label className="filter-label">Status</label>
          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value as StatusFilter)}
          >
            <option value="ALL">Todos</option>
            <option value="ACTIVE">Ativa</option>
            <option value="INACTIVE">Inativa</option>
            <option value="SUGGESTED">Sugerida</option>
          </select>
        </div>

        <div className="filter-group filter-group-search">
          <label className="filter-label">Buscar</label>
          <input
            type="text"
            className="filter-input"
            placeholder="Buscar por label ou descrição..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>

      <div className="filters-actions">
        <button className="btn-apply" onClick={onApply}>
          Aplicar Filtros
        </button>
        {hasFilters && (
          <button className="btn-clear" onClick={onClear}>
            Limpar Filtros
          </button>
        )}
      </div>
    </div>
  );
};

export default IntentFilters;

