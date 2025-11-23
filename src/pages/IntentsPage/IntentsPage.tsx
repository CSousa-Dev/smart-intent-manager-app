import { useState, useEffect } from 'react';
import { useIntents } from '@/hooks/useIntents';
import { useTenants } from '@/hooks/useTenants';
import { useToast } from '@/hooks/useToast';
import IntentFilters from '@/components/intents/IntentFilters';
import IntentList from '@/components/intents/IntentList';
import IntentForm from '@/components/intents/IntentForm';
import IntentDetail from '@/components/intents/IntentDetail';
import ToastContainer from '@/components/shared/ToastContainer';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import type {
  IntentResponse,
  CreateDefaultIntentRequest,
  CreateTenantIntentRequest,
  UpdateIntentRequest,
  LinkIntentRequest,
  ExcludeIntentRequest,
} from '@/types/intents';
type StatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE' | 'SUGGESTED';
type SortField = 'createdAt' | 'label' | 'status';
type IntentType = 'default' | 'tenant';
import './IntentsPage.css';

type ViewMode = 'byTenant' | 'all';

const IntentsPage = () => {
  const [showForm, setShowForm] = useState(false);
  const [editingIntent, setEditingIntent] = useState<IntentResponse | null>(null);
  const [viewingIntent, setViewingIntent] = useState<IntentResponse | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<IntentResponse | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('all');
  const [tenantId, setTenantId] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const { toasts, removeToast, success, error: showError } = useToast();
  const {
    intents,
    loading,
    error,
    fetchIntents,
    createDefaultIntent,
    createTenantIntent,
    updateIntent,
    deleteIntent,
    linkIntentToTenant,
    excludeIntentFromTenant,
  } = useIntents();
  const { getTenantName } = useTenants();

  useEffect(() => {
    if (!showForm && !editingIntent && !viewingIntent) {
      loadIntents();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Recarrega intents quando o tenantId ou viewMode mudar (apenas quando não está em formulário/detalhes)
  useEffect(() => {
    if (!showForm && !editingIntent && !viewingIntent) {
      if (viewMode === 'byTenant' && tenantId.trim()) {
        loadIntents();
      } else if (viewMode === 'all') {
        loadIntents();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, viewMode]);

  const loadIntents = async () => {
    try {
      if (viewMode === 'byTenant' && tenantId.trim()) {
        await fetchIntents(tenantId.trim());
      } else {
        await fetchIntents();
      }
    } catch (err) {
      showError(`Erro ao carregar intenções: ${err instanceof Error ? err.message : 'Erro desconhecido'}`);
    }
  };

  const handleApplyFilters = () => {
    if (viewMode === 'byTenant' && !tenantId.trim()) {
      showError('Tenant ID é obrigatório no modo "Por Tenant"');
      return;
    }
    loadIntents();
  };

  const handleClearFilters = () => {
    setViewMode('all');
    setTenantId('');
    setStatusFilter('ALL');
    setSearchQuery('');
    loadIntents();
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const handleCreate = async (
    data: CreateDefaultIntentRequest | CreateTenantIntentRequest | UpdateIntentRequest,
    type?: IntentType
  ) => {
    try {
      if (type === 'default') {
        await createDefaultIntent(data as CreateDefaultIntentRequest);
      } else if (type === 'tenant') {
        await createTenantIntent(data as CreateTenantIntentRequest);
      }
      success('Intenção criada com sucesso!');
      setShowForm(false);
      await loadIntents();
    } catch (err: any) {
      const message =
        err.code === 'CONFLICT' || err.message?.includes('409')
          ? 'Uma intenção com este label já existe (label deve ser único globalmente)'
          : `Erro ao criar intenção: ${err.message || 'Erro desconhecido'}`;
      showError(message);
      throw err; // Re-throw para não fechar o formulário em caso de erro
    }
  };

  const handleUpdate = async (
    data: CreateDefaultIntentRequest | CreateTenantIntentRequest | UpdateIntentRequest
  ) => {
    if (!editingIntent) return;

    try {
      await updateIntent(editingIntent.id, data as UpdateIntentRequest);
      success('Intenção atualizada com sucesso!');
      setEditingIntent(null);
      await loadIntents();
    } catch (err: any) {
      const message =
        err.code === 'CONFLICT' || err.message?.includes('409')
          ? 'Uma intenção com este label já existe (label deve ser único globalmente)'
          : `Erro ao atualizar intenção: ${err.message || 'Erro desconhecido'}`;
      showError(message);
      throw err; // Re-throw para não fechar o formulário em caso de erro
    }
  };

  const handleDeleteClick = (intent: IntentResponse) => {
    setDeleteConfirm(intent);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm) return;

    try {
      await deleteIntent(deleteConfirm.id);
      setDeleteConfirm(null);
      await loadIntents();
      success('Intenção excluída com sucesso!');
    } catch (err) {
      showError(`Erro ao excluir intenção: ${err instanceof Error ? err.message : 'Erro desconhecido'}`);
      setDeleteConfirm(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm(null);
  };

  const handleView = (intent: IntentResponse) => {
    setViewingIntent(intent);
  };

  const handleEdit = (intent: IntentResponse) => {
    setEditingIntent(intent);
    setViewingIntent(null);
  };

  const handleLink = async (intentId: string, data: LinkIntentRequest) => {
    try {
      await linkIntentToTenant(intentId, data);
      await loadIntents();
      const tenantName = getTenantName(data.tenantId);
      success(`Intenção vinculada ao tenant "${tenantName}" com sucesso!`);
    } catch (err) {
      showError(
        `Erro ao vincular intenção: ${err instanceof Error ? err.message : 'Erro desconhecido'}`
      );
    }
  };

  const handleExclude = async (intentId: string, data: ExcludeIntentRequest) => {
    try {
      await excludeIntentFromTenant(intentId, data);
      await loadIntents();
      const tenantName = getTenantName(data.tenantId);
      success(`Intenção excluída do tenant "${tenantName}" com sucesso!`);
    } catch (err) {
      showError(
        `Erro ao excluir intenção: ${err instanceof Error ? err.message : 'Erro desconhecido'}`
      );
    }
  };

  if (showForm || editingIntent) {
    return (
      <div className="intents-page intents-page-form">
        <IntentForm
          intent={editingIntent || undefined}
          onSubmit={editingIntent ? handleUpdate : handleCreate}
          onCancel={() => {
            setShowForm(false);
            setEditingIntent(null);
          }}
        />
      </div>
    );
  }

  const selectedTenantName = tenantId ? getTenantName(tenantId) : null;

  return (
    <div className="intents-page">
      <div className="intents-page-header">
        <div className="header-title-section">
          <h1>Gerenciamento de Intenções</h1>
          {viewMode === 'byTenant' && selectedTenantName && tenantId && (
            <div className="tenant-badge-header">
              <span className="tenant-badge-label">Tenant:</span>
              <span className="tenant-badge-name">{selectedTenantName}</span>
            </div>
          )}
        </div>
        <button onClick={() => setShowForm(true)} className="btn-create">
          + Nova Intenção
        </button>
      </div>

      <IntentFilters
        viewMode={viewMode}
        tenantId={tenantId}
        statusFilter={statusFilter}
        searchQuery={searchQuery}
        onViewModeChange={setViewMode}
        onTenantIdChange={setTenantId}
        onStatusFilterChange={setStatusFilter}
        onSearchChange={setSearchQuery}
        onApply={handleApplyFilters}
        onClear={handleClearFilters}
      />

      <IntentList
        intents={intents}
        loading={loading}
        error={error}
        viewMode={viewMode}
        tenantId={tenantId}
        statusFilter={statusFilter}
        searchQuery={searchQuery}
        sortField={sortField}
        sortDirection={sortDirection}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDeleteClick}
        onSort={handleSort}
      />
      
      {viewMode === 'byTenant' && tenantId && intents.length === 0 && !loading && (
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <h3>Nenhuma intenção encontrada</h3>
          <p>Não há intenções para o tenant <strong>{getTenantName(tenantId)}</strong>.</p>
          <button onClick={() => setShowForm(true)} className="btn-create-empty">
            + Criar Nova Intenção
          </button>
        </div>
      )}

      {viewingIntent && (
        <IntentDetail
          intent={viewingIntent}
          currentTenantId={viewMode === 'byTenant' ? tenantId : undefined}
          onClose={() => setViewingIntent(null)}
          onEdit={() => handleEdit(viewingIntent)}
          onDelete={() => handleDeleteClick(viewingIntent)}
          onLink={viewingIntent.isDefault ? handleLink : undefined}
          onExclude={viewingIntent.isDefault ? handleExclude : undefined}
        />
      )}

      <ToastContainer toasts={toasts} onClose={removeToast} />

      {deleteConfirm && (
        <ConfirmDialog
          isOpen={true}
          title="Confirmar Exclusão"
          message={`Tem certeza que deseja excluir a intenção "${deleteConfirm.label}"? Esta ação não pode ser desfeita.`}
          confirmText="Excluir"
          cancelText="Cancelar"
          type="danger"
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />
      )}
    </div>
  );
};

export default IntentsPage;

