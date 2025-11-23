import { useState } from 'react';
import './IntentFilters.css';
import type { IntentResponse } from '@/types/intents';

type ViewMode = 'byClient' | 'all';
export type StatusFilter = 'ALL' | IntentResponse['status'];

interface IntentFiltersProps {
  viewMode: ViewMode;
  clientId: string;
  statusFilter: StatusFilter;
  searchQuery: string;
  onViewModeChange: (mode: ViewMode) => void;
  onClientIdChange: (clientId: string) => void;
  onStatusFilterChange: (status: StatusFilter) => void;
  onSearchChange: (query: string) => void;
  onApply: () => void;
  onClear: () => void;
}

const IntentFilters = ({
  viewMode,
  clientId,
  statusFilter,
  searchQuery,
  onViewModeChange,
  onClientIdChange,
  onStatusFilterChange,
  onSearchChange,
  onApply,
  onClear,
}: IntentFiltersProps) => {
  const hasFilters = viewMode === 'byClient' || statusFilter !== 'ALL' || searchQuery.length > 0;

  return (
    <div className="intent-filters">
      <div className="filters-row">
        <div className="filter-group">
          <label className="filter-label">Modo de Visualização</label>
          <div className="toggle-buttons">
            <button
              className={`toggle-btn ${viewMode === 'byClient' ? 'active' : ''}`}
              onClick={() => onViewModeChange('byClient')}
            >
              Por Cliente
            </button>
            <button
              className={`toggle-btn ${viewMode === 'all' ? 'active' : ''}`}
              onClick={() => onViewModeChange('all')}
            >
              Todas
            </button>
          </div>
        </div>

        {viewMode === 'byClient' && (
          <div className="filter-group">
            <label className="filter-label">Client ID *</label>
            <input
              type="text"
              className="filter-input"
              placeholder="Digite o Client ID"
              value={clientId}
              onChange={(e) => onClientIdChange(e.target.value)}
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

