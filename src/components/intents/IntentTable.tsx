import { useMemo } from 'react';
import './IntentTable.css';
import IntentStatusBadge from './IntentStatusBadge';
import LoadingSpinner from '../shared/LoadingSpinner';
import type { IntentResponse } from '@/types/intents';
import { formatDateTime, truncate } from '@/utils';

type SortField = 'createdAt' | 'label' | 'status';
type SortDirection = 'asc' | 'desc';

interface IntentTableProps {
  intents: IntentResponse[];
  loading?: boolean;
  onView: (intent: IntentResponse) => void;
  onEdit: (intent: IntentResponse) => void;
  onDelete: (intent: IntentResponse) => void;
  sortField?: SortField;
  sortDirection?: SortDirection;
  onSort?: (field: SortField) => void;
}

const IntentTable = ({
  intents,
  loading = false,
  onView,
  onEdit,
  onDelete,
  sortField = 'createdAt',
  sortDirection = 'desc',
  onSort,
}: IntentTableProps) => {
  const sortedIntents = useMemo(() => {
    const sorted = [...intents];
    sorted.sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;

      switch (sortField) {
        case 'label':
          aValue = a.label.toLowerCase();
          bValue = b.label.toLowerCase();
          break;
        case 'status':
          aValue = a.status;
          bValue = b.status;
          break;
        case 'createdAt':
        default:
          aValue = new Date(a.createdAt).getTime();
          bValue = new Date(b.createdAt).getTime();
          break;
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [intents, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (onSort) {
      onSort(field);
    }
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return '⇅';
    return sortDirection === 'asc' ? '↑' : '↓';
  };

  if (loading) {
    return (
      <div className="intent-table-loading">
        <LoadingSpinner size="large" message="Carregando intenções..." />
      </div>
    );
  }

  if (sortedIntents.length === 0) {
    return (
      <div className="intent-table-empty">
        <p>Nenhuma intenção encontrada</p>
      </div>
    );
  }

  return (
    <div className="intent-table-container">
      <table className="intent-table">
        <thead>
          <tr>
            <th className="col-id">
              <button
                className="sortable-header"
                onClick={() => handleSort('createdAt')}
                disabled={!onSort}
              >
                ID {getSortIcon('createdAt')}
              </button>
            </th>
            <th className="col-type">Tipo</th>
            <th className="col-label">
              <button
                className="sortable-header"
                onClick={() => handleSort('label')}
                disabled={!onSort}
              >
                Label {getSortIcon('label')}
              </button>
            </th>
            <th className="col-description">Descrição</th>
            <th className="col-status">
              <button
                className="sortable-header"
                onClick={() => handleSort('status')}
                disabled={!onSort}
              >
                Status {getSortIcon('status')}
              </button>
            </th>
            <th className="col-created">Criado em</th>
            <th className="col-updated">Atualizado em</th>
            <th className="col-actions">Ações</th>
          </tr>
        </thead>
        <tbody>
          {sortedIntents.map((intent) => (
            <tr key={intent.id} className="intent-row">
              <td className="col-id" title={intent.id}>
                {truncate(intent.id, 8)}
              </td>
              <td className="col-type">
                <span className={`type-badge ${intent.isDefault ? 'type-default' : 'type-client'}`}>
                  {intent.isDefault ? 'Default' : 'Cliente'}
                </span>
              </td>
              <td className="col-label">{intent.label}</td>
              <td className="col-description" title={intent.description}>
                {truncate(intent.description || '—', 50)}
              </td>
              <td className="col-status">
                <IntentStatusBadge status={intent.status} />
              </td>
              <td className="col-created">{formatDateTime(intent.createdAt)}</td>
              <td className="col-updated">
                {intent.updatedAt ? formatDateTime(intent.updatedAt) : '—'}
              </td>
              <td className="col-actions">
                <div className="action-buttons">
                  <button
                    className="btn-action btn-view"
                    onClick={() => onView(intent)}
                    title="Ver detalhes"
                  >
                    👁
                  </button>
                  <button
                    className="btn-action btn-edit"
                    onClick={() => onEdit(intent)}
                    title="Editar"
                  >
                    ✏️
                  </button>
                  <button
                    className="btn-action btn-delete"
                    onClick={() => onDelete(intent)}
                    title="Excluir"
                  >
                    🗑️
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default IntentTable;

