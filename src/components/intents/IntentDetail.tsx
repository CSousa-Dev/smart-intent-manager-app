import { useState, useMemo } from 'react';
import './IntentDetail.css';
import IntentStatusBadge from './IntentStatusBadge';
import LinkExcludeIntent from './LinkExcludeIntent';
import { useTenants } from '@/hooks/useTenants';
import type { IntentResponse, LinkIntentRequest, ExcludeIntentRequest } from '@/types/intents';
import { formatDateTime } from '@/utils';

interface IntentDetailProps {
  intent: IntentResponse;
  currentTenantId?: string; // Tenant ID atual quando está filtrando por tenant
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onLink?: (intentId: string, data: LinkIntentRequest) => Promise<void>;
  onExclude?: (intentId: string, data: ExcludeIntentRequest) => Promise<void>;
}

const IntentDetail = ({
  intent,
  currentTenantId,
  onClose,
  onEdit,
  onDelete,
  onLink,
  onExclude,
}: IntentDetailProps) => {
  const canPromote = intent.status === 'SUGGESTED';
  const [showLinkExclude, setShowLinkExclude] = useState(false);
  const { tenants } = useTenants();
  
  // Cria um Map de tenants por ID para acesso rápido O(1)
  const tenantsMap = useMemo(() => {
    const map = new Map<string, { id: string; name: string; description?: string }>();
    tenants.forEach((tenant) => {
      map.set(tenant.id, tenant);
    });
    return map;
  }, [tenants]);
  
  // Obtém os tenantIds da intent (array)
  // Prioridade: tenantIds > tenantId (deprecated) > currentTenantId (quando filtrando)
  const getIntentTenantIds = (): string[] => {
    if (intent.isDefault) return [];
    if (intent.tenantIds && intent.tenantIds.length > 0) return intent.tenantIds;
    if (intent.tenantId) return [intent.tenantId]; // Fallback deprecated
    if (currentTenantId) return [currentTenantId];
    return [];
  };
  
  const tenantIds = getIntentTenantIds();
  // Para exibição, usa o primeiro tenant se houver múltiplos
  const primaryTenantId = tenantIds.length > 0 ? tenantIds[0] : null;
  const tenant = primaryTenantId ? tenantsMap.get(primaryTenantId) : null;

  return (
    <div className="intent-detail-overlay" onClick={onClose}>
      <div className="intent-detail" onClick={(e) => e.stopPropagation()}>
        <div className="detail-header">
          <div className="detail-header-content">
            <div className="detail-title-section">
              <h2>{intent.label}</h2>
              <div className="detail-badges">
                <span className={`type-badge ${intent.isDefault ? 'type-default' : 'type-tenant'}`}>
                  {intent.isDefault ? 'Default' : 'Tenant'}
                </span>
                <IntentStatusBadge status={intent.status} />
              </div>
            </div>
            {!intent.isDefault && tenantIds.length > 0 && (
              <div className="detail-tenant-header">
                <span className="tenant-icon-small">🏢</span>
                <span className="tenant-name-header">
                  {tenantIds.length === 1 
                    ? (tenant?.name || primaryTenantId)
                    : `${tenant?.name || primaryTenantId} +${tenantIds.length - 1} mais`
                  }
                </span>
              </div>
            )}
          </div>
          <button className="btn-close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="detail-content">
          <div className="detail-grid">
            <div className="detail-section">
              <label className="detail-label">ID</label>
              <div className="detail-value detail-id">{intent.id}</div>
            </div>

            {!intent.isDefault && tenantIds.length > 0 && (
              <div className="detail-section">
                <label className="detail-label">
                  {tenantIds.length === 1 ? 'Tenant' : 'Tenants'}
                </label>
                <div className="detail-value">
                  {tenantIds.map((tenantId, index) => {
                    const tenantInfo = tenantsMap.get(tenantId);
                    return (
                      <div key={tenantId} className="tenant-info-detail" style={{ marginBottom: index < tenantIds.length - 1 ? '0.75rem' : '0' }}>
                        <span className="tenant-icon">🏢</span>
                        <div className="tenant-info-text">
                          <div className="tenant-name-detail">{tenantInfo?.name || tenantId}</div>
                          {tenantInfo?.description && (
                            <div className="tenant-description-detail">{tenantInfo.description}</div>
                          )}
                          {!tenantInfo && (
                            <div className="tenant-id-detail">ID: {tenantId}</div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="detail-section">
              <label className="detail-label">Descrição</label>
              <div className="detail-value detail-description">
                {intent.description || <span className="empty-text">(vazio)</span>}
              </div>
            </div>
          </div>

          {(intent.synonyms && intent.synonyms.length > 0) || (intent.examplePhrases && intent.examplePhrases.length > 0) ? (
            <div className="detail-enrichment-section">
              {intent.synonyms && intent.synonyms.length > 0 && (
                <div className="detail-section">
                  <label className="detail-label">
                    <span className="label-icon">🔤</span>
                    Sinônimos
                  </label>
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
                  <label className="detail-label">
                    <span className="label-icon">💬</span>
                    Frases de Exemplo
                  </label>
                  <div className="detail-value">
                    <ul className="example-phrases-list">
                      {intent.examplePhrases.map((phrase, index) => (
                        <li key={index}>{phrase}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          ) : null}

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

          <div className="detail-metadata-section">
            <div className="detail-section">
              <label className="detail-label">
                <span className="label-icon">📅</span>
                Criado em
              </label>
              <div className="detail-value">{formatDateTime(intent.createdAt)}</div>
            </div>

            {intent.updatedAt && (
              <div className="detail-section">
                <label className="detail-label">
                  <span className="label-icon">🔄</span>
                  Atualizado em
                </label>
                <div className="detail-value">{formatDateTime(intent.updatedAt)}</div>
              </div>
            )}
          </div>

          {intent.isDefault && (onLink || onExclude) && (
            <div className="detail-section">
              <label className="detail-label">Gerenciar Acesso</label>
              <div className="detail-value">
                {!showLinkExclude ? (
                  <button
                    className="btn-manage-access"
                    onClick={() => setShowLinkExclude(true)}
                  >
                    Gerenciar Acesso do Tenant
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
                Intenções default podem ser vinculadas ou excluídas de tenants específicos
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

