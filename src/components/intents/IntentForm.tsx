import { useState, useEffect } from 'react';
import './IntentForm.css';
import type {
  IntentResponse,
  CreateDefaultIntentRequest,
  CreateClientIntentRequest,
  UpdateIntentRequest,
} from '@/types/intents';

type IntentType = 'default' | 'client';

interface IntentFormProps {
  intent?: IntentResponse;
  onSubmit: (
    data: CreateDefaultIntentRequest | CreateClientIntentRequest | UpdateIntentRequest,
    type?: IntentType
  ) => Promise<void>;
  onCancel: () => void;
}

const IntentForm = ({ intent, onSubmit, onCancel }: IntentFormProps) => {
  const isEditing = !!intent;
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = isEditing ? 1 : 2;
  const [intentType, setIntentType] = useState<IntentType>('default');
  const [clientId, setClientId] = useState('');
  const [label, setLabel] = useState(intent?.label || '');
  const [description, setDescription] = useState(intent?.description || '');
  const [status, setStatus] = useState<'ACTIVE' | 'INACTIVE' | 'SUGGESTED'>(
    intent?.status || 'ACTIVE'
  );
  const [synonyms, setSynonyms] = useState<string[]>(intent?.synonyms || []);
  const [synonymsInput, setSynonymsInput] = useState(
    intent?.synonyms?.join(', ') || ''
  );
  const [examplePhrases, setExamplePhrases] = useState<string[]>(
    intent?.examplePhrases || []
  );
  const [examplePhrasesInput, setExamplePhrasesInput] = useState(
    intent?.examplePhrases?.join('\n') || ''
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (intent) {
      setLabel(intent.label);
      setDescription(intent.description);
      setStatus(intent.status);
      setSynonyms(intent.synonyms || []);
      setSynonymsInput(intent.synonyms?.join(', ') || '');
      setExamplePhrases(intent.examplePhrases || []);
      setExamplePhrasesInput(intent.examplePhrases?.join('\n') || '');
      setIntentType(intent.isDefault ? 'default' : 'client');
      setCurrentStep(1);
    } else {
      // Reset form when creating new
      setCurrentStep(1);
      setIntentType('default');
      setClientId('');
      setLabel('');
      setDescription('');
      setStatus('ACTIVE');
      setSynonyms([]);
      setSynonymsInput('');
      setExamplePhrases([]);
      setExamplePhrasesInput('');
      setErrors({});
    }
  }, [intent]);

  const parseSynonyms = (input: string): string[] => {
    return input
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
  };

  const parseExamplePhrases = (input: string): string[] => {
    return input
      .split('\n')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
  };

  const validateStep1 = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!isEditing && intentType === 'client' && !clientId.trim()) {
      newErrors.clientId = 'Client ID é obrigatório para intenções específicas';
    }

    if (!label.trim()) {
      newErrors.label = 'Label é obrigatório';
    }

    if (!isEditing && !status) {
      newErrors.status = 'Status é obrigatório';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validate = (): boolean => {
    return validateStep1();
  };

  const handleNext = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
    }
    if (validateStep1()) {
      setCurrentStep(2);
    }
  };

  const handlePrevious = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
    }
    setCurrentStep(1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isEditing && currentStep === 1) {
      handleNext(e as any);
      return;
    }

    if (!validate()) {
      return;
    }

    setSubmitting(true);
    try {
      if (isEditing) {
        const updateData: UpdateIntentRequest = {};
        if (label !== intent.label) updateData.label = label;
        if (description !== intent.description) updateData.description = description;
        if (status !== intent.status) updateData.status = status;
        const parsedSynonyms = parseSynonyms(synonymsInput);
        const parsedExamplePhrases = parseExamplePhrases(examplePhrasesInput);
        if (JSON.stringify(parsedSynonyms) !== JSON.stringify(intent.synonyms)) {
          updateData.synonyms = parsedSynonyms;
        }
        if (JSON.stringify(parsedExamplePhrases) !== JSON.stringify(intent.examplePhrases)) {
          updateData.examplePhrases = parsedExamplePhrases;
        }
        await onSubmit(updateData);
      } else {
        const parsedSynonyms = parseSynonyms(synonymsInput);
        const parsedExamplePhrases = parseExamplePhrases(examplePhrasesInput);

        if (intentType === 'default') {
          const createData: CreateDefaultIntentRequest = {
            label: label.trim(),
            description: description.trim(),
            status: status as 'ACTIVE' | 'SUGGESTED',
            synonyms: parsedSynonyms.length > 0 ? parsedSynonyms : undefined,
            examplePhrases: parsedExamplePhrases.length > 0 ? parsedExamplePhrases : undefined,
          };
          await onSubmit(createData, 'default');
        } else {
          const createData: CreateClientIntentRequest = {
            clientId: clientId.trim(),
            label: label.trim(),
            description: description.trim(),
            status: status as 'ACTIVE' | 'SUGGESTED',
            synonyms: parsedSynonyms.length > 0 ? parsedSynonyms : undefined,
            examplePhrases: parsedExamplePhrases.length > 0 ? parsedExamplePhrases : undefined,
          };
          await onSubmit(createData, 'client');
        }
      }
    } catch (err) {
      console.error('Erro ao salvar intenção:', err);
      // Não fecha o formulário em caso de erro
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="intent-form-container">
      <div className="intent-form">
        <div className="form-header">
          <div>
            <h2>{isEditing ? 'Editar Intenção' : 'Nova Intenção'}</h2>
            {!isEditing && (
              <div className="step-indicator">
                <span className="step-text">
                  Passo {currentStep} de {totalSteps}
                </span>
                <div className="step-dots">
                  {[1, 2].map((step) => (
                    <div
                      key={step}
                      className={`step-dot ${step === currentStep ? 'active' : ''} ${
                        step < currentStep ? 'completed' : ''
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
          <button
            type="button"
            className="btn-close"
            onClick={(e) => {
              e.preventDefault();
              onCancel();
            }}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form-content">
          {/* Step 1: Informações Básicas */}
          {(currentStep === 1 || isEditing) && (
            <div className="form-step">
              {!isEditing && (
                <div className="form-group form-group-full">
                  <label className="form-label">
                    Tipo de Intenção <span className="required">*</span>
                  </label>
                  <div className="radio-group">
                    <label className="radio-option">
                      <input
                        type="radio"
                        name="intentType"
                        value="default"
                        checked={intentType === 'default'}
                        onChange={(e) => setIntentType(e.target.value as IntentType)}
                      />
                      <span>Default (Compartilhada)</span>
                    </label>
                    <label className="radio-option">
                      <input
                        type="radio"
                        name="intentType"
                        value="client"
                        checked={intentType === 'client'}
                        onChange={(e) => setIntentType(e.target.value as IntentType)}
                      />
                      <span>Específica de Cliente</span>
                    </label>
                  </div>
                  <span className="form-hint">
                    Intenções default são compartilhadas entre todos os clientes. Intenções
                    específicas são apenas para um cliente.
                  </span>
                </div>
              )}

              {!isEditing && intentType === 'client' && (
                <div className="form-group">
                  <label className="form-label">
                    Client ID <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    className={`form-input ${errors.clientId ? 'error' : ''}`}
                    value={clientId}
                    onChange={(e) => {
                      setClientId(e.target.value);
                      if (errors.clientId) {
                        setErrors((prev) => ({ ...prev, clientId: '' }));
                      }
                    }}
                    placeholder="Digite o Client ID"
                  />
                  {errors.clientId && <span className="error-message">{errors.clientId}</span>}
                </div>
              )}

              <div className="form-group">
                <label className="form-label">
                  Label <span className="required">*</span>
                </label>
                <input
                  type="text"
                  className={`form-input ${errors.label ? 'error' : ''}`}
                  value={label}
                  onChange={(e) => {
                    setLabel(e.target.value);
                    if (errors.label) {
                      setErrors((prev) => ({ ...prev, label: '' }));
                    }
                  }}
                  placeholder="Digite o label da intenção"
                />
                {errors.label && <span className="error-message">{errors.label}</span>}
                {!isEditing && (
                  <span className="form-hint">
                    O label deve ser único globalmente (não mais por cliente)
                  </span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">
                  Status <span className="required">*</span>
                </label>
                <div className="radio-group">
                  {isEditing ? (
                    <>
                      <label className="radio-option">
                        <input
                          type="radio"
                          name="status"
                          value="ACTIVE"
                          checked={status === 'ACTIVE'}
                          onChange={(e) => setStatus(e.target.value as 'ACTIVE')}
                        />
                        <span>Ativa</span>
                      </label>
                      <label className="radio-option">
                        <input
                          type="radio"
                          name="status"
                          value="INACTIVE"
                          checked={status === 'INACTIVE'}
                          onChange={(e) => setStatus(e.target.value as 'INACTIVE')}
                        />
                        <span>Inativa</span>
                      </label>
                      <label className="radio-option">
                        <input
                          type="radio"
                          name="status"
                          value="SUGGESTED"
                          checked={status === 'SUGGESTED'}
                          onChange={(e) => setStatus(e.target.value as 'SUGGESTED')}
                        />
                        <span>Sugerida</span>
                      </label>
                    </>
                  ) : (
                    <>
                      <label className="radio-option">
                        <input
                          type="radio"
                          name="status"
                          value="ACTIVE"
                          checked={status === 'ACTIVE'}
                          onChange={(e) => setStatus(e.target.value as 'ACTIVE')}
                        />
                        <span>Ativa</span>
                      </label>
                      <label className="radio-option">
                        <input
                          type="radio"
                          name="status"
                          value="SUGGESTED"
                          checked={status === 'SUGGESTED'}
                          onChange={(e) => setStatus(e.target.value as 'SUGGESTED')}
                        />
                        <span>Sugerida</span>
                      </label>
                    </>
                  )}
                </div>
                {errors.status && <span className="error-message">{errors.status}</span>}
                {!isEditing && (
                  <span className="form-hint">
                    INACTIVE não pode ser usado na criação. Crie como ACTIVE e altere depois se
                    necessário.
                  </span>
                )}
                {isEditing && intent?.status === 'SUGGESTED' && status === 'SUGGESTED' && (
                  <span className="form-hint highlight">
                    💡 Você pode promover esta intenção para ACTIVE alterando o status acima.
                  </span>
                )}
              </div>

              <div className="form-group form-group-full">
                <label className="form-label">
                  Descrição <span className="required">*</span>
                </label>
                <textarea
                  className={`form-textarea ${errors.description ? 'error' : ''}`}
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    if (errors.description) {
                      setErrors((prev) => ({ ...prev, description: '' }));
                    }
                  }}
                  placeholder="Digite a descrição da intenção"
                  rows={4}
                />
                {errors.description && (
                  <span className="error-message">{errors.description}</span>
                )}
                <span className="form-hint">Pode ser uma string vazia</span>
              </div>
            </div>
          )}

          {/* Step 2: Enriquecimento */}
          {currentStep === 2 && !isEditing && (
            <div className="form-step">
              <div className="form-section">
                <h3 className="form-section-title">Enriquecimento de Dados</h3>
                <div className="form-group">
                  <label className="form-label">Sinônimos</label>
                  <input
                    type="text"
                    className="form-input"
                    value={synonymsInput}
                    onChange={(e) => setSynonymsInput(e.target.value)}
                    placeholder="Digite sinônimos separados por vírgula (ex: marcar, agendar, horário)"
                  />
                  <span className="form-hint">
                    Palavras relacionadas que ajudam na classificação da intenção
                  </span>
                </div>

                <div className="form-group">
                  <label className="form-label">Frases de Exemplo</label>
                  <textarea
                    className="form-textarea"
                    value={examplePhrasesInput}
                    onChange={(e) => setExamplePhrasesInput(e.target.value)}
                    placeholder="Digite frases de exemplo, uma por linha&#10;Exemplo:&#10;Quero marcar um horário amanhã&#10;Vocês têm horário livre?&#10;Posso agendar atendimento?"
                    rows={6}
                  />
                  <span className="form-hint">
                    Frases de exemplo que ajudam o LLM a entender melhor a intenção
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Se estiver editando, mostrar enriquecimento também */}
          {isEditing && (
            <div className="form-step">
              <div className="form-section">
                <h3 className="form-section-title">Enriquecimento de Dados</h3>
                <div className="form-group">
                  <label className="form-label">Sinônimos</label>
                  <input
                    type="text"
                    className="form-input"
                    value={synonymsInput}
                    onChange={(e) => setSynonymsInput(e.target.value)}
                    placeholder="Digite sinônimos separados por vírgula (ex: marcar, agendar, horário)"
                  />
                  <span className="form-hint">
                    Palavras relacionadas que ajudam na classificação da intenção
                  </span>
                </div>

                <div className="form-group">
                  <label className="form-label">Frases de Exemplo</label>
                  <textarea
                    className="form-textarea"
                    value={examplePhrasesInput}
                    onChange={(e) => setExamplePhrasesInput(e.target.value)}
                    placeholder="Digite frases de exemplo, uma por linha&#10;Exemplo:&#10;Quero marcar um horário amanhã&#10;Vocês têm horário livre?&#10;Posso agendar atendimento?"
                    rows={6}
                  />
                  <span className="form-hint">
                    Frases de exemplo que ajudam o LLM a entender melhor a intenção
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="form-actions">
            <button
              type="button"
              className="btn-cancel"
              onClick={(e) => {
                e.preventDefault();
                onCancel();
              }}
              disabled={submitting}
            >
              <span>✕</span>
              <span>Cancelar</span>
            </button>

            {!isEditing && currentStep === 1 && (
              <button type="button" className="btn-next" onClick={handleNext}>
                <span>Próximo</span>
                <span>→</span>
              </button>
            )}

            {!isEditing && currentStep === 2 && (
              <>
                <button type="button" className="btn-previous" onClick={handlePrevious}>
                  <span>←</span>
                  <span>Voltar</span>
                </button>
                <button type="submit" className="btn-submit" disabled={submitting}>
                  {submitting ? (
                    <>
                      <span className="spinner"></span>
                      <span>Salvando...</span>
                    </>
                  ) : (
                    <>
                      <span>+</span>
                      <span>Criar</span>
                    </>
                  )}
                </button>
              </>
            )}

            {isEditing && (
              <button type="submit" className="btn-submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <span className="spinner"></span>
                    <span>Salvando...</span>
                  </>
                ) : (
                  <>
                    <span>✓</span>
                    <span>Atualizar</span>
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default IntentForm;
