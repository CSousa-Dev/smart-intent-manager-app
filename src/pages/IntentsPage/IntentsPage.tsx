import { useState, useEffect } from 'react';
import { useIntents } from '@/hooks/useIntents';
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
  CreateClientIntentRequest,
  UpdateIntentRequest,
  LinkIntentRequest,
  ExcludeIntentRequest,
} from '@/types/intents';
type StatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE' | 'SUGGESTED';
type SortField = 'createdAt' | 'label' | 'status';
type IntentType = 'default' | 'client';
import './IntentsPage.css';

type ViewMode = 'byClient' | 'all';

const IntentsPage = () => {
  const [showForm, setShowForm] = useState(false);
  const [editingIntent, setEditingIntent] = useState<IntentResponse | null>(null);
  const [viewingIntent, setViewingIntent] = useState<IntentResponse | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<IntentResponse | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('all');
  const [clientId, setClientId] = useState('');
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
    createClientIntent,
    updateIntent,
    deleteIntent,
    linkIntentToClient,
    excludeIntentFromClient,
  } = useIntents();

  useEffect(() => {
    if (!showForm && !editingIntent && !viewingIntent) {
      loadIntents();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadIntents = async () => {
    try {
      if (viewMode === 'byClient' && clientId.trim()) {
        await fetchIntents(clientId.trim());
      } else {
        await fetchIntents();
      }
    } catch (err) {
      showError(`Erro ao carregar intenções: ${err instanceof Error ? err.message : 'Erro desconhecido'}`);
    }
  };

  const handleApplyFilters = () => {
    if (viewMode === 'byClient' && !clientId.trim()) {
      showError('Client ID é obrigatório no modo "Por Cliente"');
      return;
    }
    loadIntents();
  };

  const handleClearFilters = () => {
    setViewMode('all');
    setClientId('');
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
    data: CreateDefaultIntentRequest | CreateClientIntentRequest | UpdateIntentRequest,
    type?: IntentType
  ) => {
    try {
      if (type === 'default') {
        await createDefaultIntent(data as CreateDefaultIntentRequest);
      } else if (type === 'client') {
        await createClientIntent(data as CreateClientIntentRequest);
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
    data: CreateDefaultIntentRequest | CreateClientIntentRequest | UpdateIntentRequest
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
      await linkIntentToClient(intentId, data);
      await loadIntents();
      success(`Intenção vinculada ao cliente ${data.clientId} com sucesso!`);
    } catch (err) {
      showError(
        `Erro ao vincular intenção: ${err instanceof Error ? err.message : 'Erro desconhecido'}`
      );
    }
  };

  const handleExclude = async (intentId: string, data: ExcludeIntentRequest) => {
    try {
      await excludeIntentFromClient(intentId, data);
      await loadIntents();
      success(`Intenção excluída do cliente ${data.clientId} com sucesso!`);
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

  return (
    <div className="intents-page">
      <div className="intents-page-header">
        <h1>Gerenciamento de Intenções</h1>
        <button onClick={() => setShowForm(true)} className="btn-create">
          + Nova Intenção
        </button>
      </div>

      <IntentFilters
        viewMode={viewMode}
        clientId={clientId}
        statusFilter={statusFilter}
        searchQuery={searchQuery}
        onViewModeChange={setViewMode}
        onClientIdChange={setClientId}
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
        clientId={clientId}
        statusFilter={statusFilter}
        searchQuery={searchQuery}
        sortField={sortField}
        sortDirection={sortDirection}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDeleteClick}
        onSort={handleSort}
      />

      {viewingIntent && (
        <IntentDetail
          intent={viewingIntent}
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

