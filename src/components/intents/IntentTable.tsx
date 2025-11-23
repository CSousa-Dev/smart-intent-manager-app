import { useMemo, useCallback } from 'react';
import './IntentTable.css';
import IntentStatusBadge from './IntentStatusBadge';
import LoadingSpinner from '../shared/LoadingSpinner';
import { useTenants } from '@/hooks/useTenants';
import type { IntentResponse } from '@/types/intents';
import { formatDateTime, truncate } from '@/utils';

type SortField = 'createdAt' | 'label' | 'status';
type SortDirection = 'asc' | 'desc';

interface IntentTableProps {
  intents: IntentResponse[];
  loading?: boolean;
  currentTenantId?: string; // Tenant ID atual quando está filtrando por tenant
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
  currentTenantId,
  onView,
  onEdit,
  onDelete,
  sortField = 'createdAt',
  sortDirection = 'desc',
  onSort,
}: IntentTableProps) => {
  const { tenants } = useTenants();
  
  // Cria um Map de tenants por ID para acesso rápido O(1)
  const tenantsMap = useMemo(() => {
    const map = new Map<string, { id: string; name: string; description?: string }>();
    tenants.forEach((tenant) => {
      map.set(tenant.id, tenant);
    });
    return map;
  }, [tenants]);
  
  // Função para obter os tenantIds da intent
  // Prioridade: tenantIds da intent > tenantId (deprecated) > currentTenantId (quando filtrando)
  const getIntentTenantIds = (intent: IntentResponse): string[] => {
    if (intent.isDefault) return [];
    
    // Usa tenantIds (novo formato - array)
    if (intent.tenantIds && intent.tenantIds.length > 0) {
      return intent.tenantIds;
    }
    
    // Fallback para tenantId (deprecated - compatibilidade temporária)
    if (intent.tenantId) {
      return [intent.tenantId];
    }
    
    // Se não tem tenantIds nem tenantId mas estamos filtrando por tenant, usa o tenantId do filtro
    if (currentTenantId) {
      return [currentTenantId];
    }
    
    // Se não tem nenhum, retorna array vazio
    return [];
  };
  
  // Função para buscar nome do tenant usando o Map em memória
  const getTenantNameFromMap = useCallback((tenantId: string): string => {
    const tenant = tenantsMap.get(tenantId);
    return tenant?.name || tenantId;
  }, [tenantsMap]);
  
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
            <th className="col-tenant">Tenant</th>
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
                <span className={`type-badge ${intent.isDefault ? 'type-default' : 'type-tenant'}`}>
                  {intent.isDefault ? 'Default' : 'Tenant'}
                </span>
              </td>
              <td className="col-tenant">
                {intent.isDefault ? (
                  <span className="tenant-name-default">—</span>
                ) : (() => {
                  // OBTÉM os tenantIds da intent (array)
                  const tenantIds = getIntentTenantIds(intent);
                  
                  if (tenantIds.length === 0) {
                    return <span className="tenant-name-unknown">—</span>;
                  }
                  
                  // Se tem apenas um tenant, mostra o nome
                  if (tenantIds.length === 1) {
                    const tenantId = tenantIds[0];
                    const tenantName = getTenantNameFromMap(tenantId);
                    const displayName = tenantName !== tenantId ? tenantName : tenantId;
                    const tenant = tenantsMap.get(tenantId);
                    
                    return (
                      <span className="tenant-name" title={tenant ? `Tenant: ${tenant.name}${tenant.description ? ` - ${tenant.description}` : ''} (ID: ${tenantId})` : `Tenant ID: ${tenantId}`}>
                        <span className="tenant-icon">🏢</span>
                        {displayName}
                      </span>
                    );
                  }
                  
                  // Se tem múltiplos tenants, mostra o primeiro e indica que há mais
                  const firstTenantId = tenantIds[0];
                  const firstTenantName = getTenantNameFromMap(firstTenantId);
                  const displayName = firstTenantName !== firstTenantId ? firstTenantName : firstTenantId;
                  const tenantNames = tenantIds.map(id => getTenantNameFromMap(id)).join(', ');
                  
                  return (
                    <span className="tenant-name tenant-multiple" title={`Tenants: ${tenantNames} (${tenantIds.length} tenants)`}>
                      <span className="tenant-icon">🏢</span>
                      {displayName}
                      <span className="tenant-count-badge">+{tenantIds.length - 1}</span>
                    </span>
                  );
                })()}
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

