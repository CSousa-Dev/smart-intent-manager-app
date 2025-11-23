import { useState } from 'react';
import './IntentDetail.css';
import IntentStatusBadge from './IntentStatusBadge';
import LinkExcludeIntent from './LinkExcludeIntent';
import type { IntentResponse, LinkIntentRequest, ExcludeIntentRequest } from '@/types/intents';
import { formatDateTime } from '@/utils';

interface IntentDetailProps {
  intent: IntentResponse;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onLink?: (intentId: string, data: LinkIntentRequest) => Promise<void>;
  onExclude?: (intentId: string, data: ExcludeIntentRequest) => Promise<void>;
}

const IntentDetail = ({
  intent,
  onClose,
  onEdit,
  onDelete,
  onLink,
  onExclude,
}: IntentDetailProps) => {
  const canPromote = intent.status === 'SUGGESTED';
  const [showLinkExclude, setShowLinkExclude] = useState(false);

  return (
    <div className="intent-detail-overlay" onClick={onClose}>
      <div className="intent-detail" onClick={(e) => e.stopPropagation()}>
        <div className="detail-header">
          <h2>Detalhes da Intenção</h2>
          <button className="btn-close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="detail-content">
          <div className="detail-section">
            <label className="detail-label">ID</label>
            <div className="detail-value detail-id">{intent.id}</div>
          </div>

          <div className="detail-section">
            <label className="detail-label">Tipo</label>
            <div className="detail-value">
              <span className={`type-badge ${intent.isDefault ? 'type-default' : 'type-client'}`}>
                {intent.isDefault ? 'Default (Compartilhada)' : 'Específica de Cliente'}
              </span>
            </div>
          </div>

          <div className="detail-section">
            <label className="detail-label">Label</label>
            <div className="detail-value">{intent.label}</div>
          </div>

          <div className="detail-section">
            <label className="detail-label">Descrição</label>
            <div className="detail-value detail-description">
              {intent.description || <span className="empty-text">(vazio)</span>}
            </div>
          </div>

          <div className="detail-section">
            <label className="detail-label">Status</label>
            <div className="detail-value">
              <IntentStatusBadge status={intent.status} />
            </div>
          </div>

          {intent.synonyms && intent.synonyms.length > 0 && (
            <div className="detail-section">
              <label className="detail-label">Sinônimos</label>
              <div className="detail-value">
                <div className="tags-list">
                  {intent.synonyms.map((synonym, index) => (
                    <span key={index} className="tag">
                      {synonym}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {intent.examplePhrases && intent.examplePhrases.length > 0 && (
            <div className="detail-section">
              <label className="detail-label">Frases de Exemplo</label>
              <div className="detail-value">
                <ul className="example-phrases-list">
                  {intent.examplePhrases.map((phrase, index) => (
                    <li key={index}>{phrase}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {canPromote && (
            <div className="detail-info">
              <span className="info-icon">💡</span>
              <span>Esta intenção pode ser promovida para ACTIVE através da edição.</span>
            </div>
          )}

          {intent.status === 'INACTIVE' && (
            <div className="detail-warning">
              <span className="warning-icon">⚠</span>
              <span>Esta intenção está inativa.</span>
            </div>
          )}

          <div className="detail-section">
            <label className="detail-label">Criado em</label>
            <div className="detail-value">{formatDateTime(intent.createdAt)}</div>
          </div>

          {intent.updatedAt && (
            <div className="detail-section">
              <label className="detail-label">Atualizado em</label>
              <div className="detail-value">{formatDateTime(intent.updatedAt)}</div>
            </div>
          )}

          {intent.isDefault && (onLink || onExclude) && (
            <div className="detail-section">
              <label className="detail-label">Gerenciar Acesso</label>
              <div className="detail-value">
                {!showLinkExclude ? (
                  <button
                    className="btn-manage-access"
                    onClick={() => setShowLinkExclude(true)}
                  >
                    Gerenciar Acesso do Cliente
                  </button>
                ) : (
                  <LinkExcludeIntent
                    intentId={intent.id}
                    isDefault={intent.isDefault}
                    onLink={async (data) => {
                      if (onLink) {
                        await onLink(intent.id, data);
                        setShowLinkExclude(false);
                      }
                    }}
                    onExclude={async (data) => {
                      if (onExclude) {
                        await onExclude(intent.id, data);
                        setShowLinkExclude(false);
                      }
                    }}
                    onCancel={() => setShowLinkExclude(false)}
                  />
                )}
              </div>
              <span className="form-hint">
                Intenções default podem ser vinculadas ou excluídas de clientes específicos
              </span>
            </div>
          )}
        </div>

        <div className="detail-actions">
          <button className="btn-secondary" onClick={onClose}>
            Voltar
          </button>
          <button className="btn-primary" onClick={onEdit}>
            Editar
          </button>
          <button className="btn-danger" onClick={onDelete}>
            Excluir
          </button>
        </div>
      </div>
    </div>
  );
};

export default IntentDetail;

