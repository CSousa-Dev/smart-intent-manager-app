import { useState } from 'react';
import './LinkExcludeIntent.css';
import TenantMultiSelect from '../shared/TenantMultiSelect';
import type { LinkIntentRequest, ExcludeIntentRequest } from '@/types/intents';

interface LinkExcludeIntentProps {
  intentId: string;
  isDefault: boolean;
  onLink: (data: LinkIntentRequest) => Promise<void>;
  onExclude: (data: ExcludeIntentRequest) => Promise<void>;
  onCancel: () => void;
}

const LinkExcludeIntent = ({
  intentId,
  isDefault,
  onLink,
  onExclude,
  onCancel,
}: LinkExcludeIntentProps) => {
  const [tenantIds, setTenantIds] = useState<string[]>([]);
  const [action, setAction] = useState<'link' | 'exclude'>('link');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>('');

  if (!isDefault) {
    return null; // Apenas intenções default podem ser vinculadas/excluídas
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (tenantIds.length === 0) {
      setError('Selecione pelo menos um tenant');
      return;
    }

    setSubmitting(true);
    try {
      // Processa cada tenant individualmente
      for (const tenantId of tenantIds) {
        if (action === 'link') {
          await onLink({ tenantId });
        } else {
          await onExclude({ tenantId });
        }
      }
      setTenantIds([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao processar ação');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="link-exclude-intent">
      <div className="link-exclude-header">
        <h3>Gerenciar Acesso do Tenant</h3>
        <button className="btn-close" onClick={onCancel}>
          ×
        </button>
      </div>

      <form onSubmit={handleSubmit} className="link-exclude-form">
        <div className="form-group">
          <label className="form-label">Ação</label>
          <div className="radio-group">
            <label className="radio-option">
              <input
                type="radio"
                name="action"
                value="link"
                checked={action === 'link'}
                onChange={(e) => setAction(e.target.value as 'link' | 'exclude')}
              />
              <span>Vincular</span>
            </label>
            <label className="radio-option">
              <input
                type="radio"
                name="action"
                value="exclude"
                checked={action === 'exclude'}
                onChange={(e) => setAction(e.target.value as 'link' | 'exclude')}
              />
              <span>Excluir</span>
            </label>
          </div>
          <span className="form-hint">
            {action === 'link'
              ? 'Vincular esta intenção default a um tenant específico'
              : 'Excluir esta intenção default de um tenant específico'}
          </span>
        </div>

        <div className="form-group">
          <TenantMultiSelect
            selectedTenantIds={tenantIds}
            onChange={(ids) => {
              setTenantIds(ids);
              setError('');
            }}
            placeholder={action === 'link' ? 'Selecione um ou mais tenants para vincular' : 'Selecione um ou mais tenants para excluir'}
            required
            disabled={submitting}
            error={error}
            label="Tenants"
          />
          <span className="form-hint">
            {action === 'link'
              ? 'Selecione um ou mais tenants para vincular esta intenção default. Você pode buscar digitando o nome, ID ou descrição.'
              : 'Selecione um ou mais tenants para excluir esta intenção default. Você pode buscar digitando o nome, ID ou descrição.'}
          </span>
        </div>

        <div className="form-actions">
          <button type="button" className="btn-cancel" onClick={onCancel} disabled={submitting}>
            Cancelar
          </button>
          <button
            type="submit"
            className={`btn-submit btn-${action}`}
            disabled={submitting || tenantIds.length === 0}
          >
            {submitting ? 'Processando...' : action === 'link' ? 'Vincular' : 'Excluir'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default LinkExcludeIntent;


