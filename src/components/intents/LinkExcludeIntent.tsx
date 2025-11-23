import { useState } from 'react';
import './LinkExcludeIntent.css';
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
  const [clientId, setClientId] = useState('');
  const [action, setAction] = useState<'link' | 'exclude'>('link');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>('');

  if (!isDefault) {
    return null; // Apenas intenções default podem ser vinculadas/excluídas
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!clientId.trim()) {
      setError('Client ID é obrigatório');
      return;
    }

    setSubmitting(true);
    try {
      if (action === 'link') {
        await onLink({ clientId: clientId.trim() });
      } else {
        await onExclude({ clientId: clientId.trim() });
      }
      setClientId('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao processar ação');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="link-exclude-intent">
      <div className="link-exclude-header">
        <h3>Gerenciar Acesso do Cliente</h3>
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
              ? 'Vincular esta intenção default a um cliente específico'
              : 'Excluir esta intenção default de um cliente específico'}
          </span>
        </div>

        <div className="form-group">
          <label className="form-label">
            Client ID <span className="required">*</span>
          </label>
          <input
            type="text"
            className={`form-input ${error ? 'error' : ''}`}
            value={clientId}
            onChange={(e) => {
              setClientId(e.target.value);
              setError('');
            }}
            placeholder="Digite o Client ID"
            disabled={submitting}
          />
          {error && <span className="error-message">{error}</span>}
        </div>

        <div className="form-actions">
          <button type="button" className="btn-cancel" onClick={onCancel} disabled={submitting}>
            Cancelar
          </button>
          <button
            type="submit"
            className={`btn-submit btn-${action}`}
            disabled={submitting || !clientId.trim()}
          >
            {submitting ? 'Processando...' : action === 'link' ? 'Vincular' : 'Excluir'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default LinkExcludeIntent;

