import { useState, useMemo, useRef, useEffect } from 'react';
import { useTenants } from '@/hooks/useTenants';
import './TenantSelect.css';

interface TenantSelectProps {
  selectedTenantId: string;
  onChange: (tenantId: string) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  label?: string;
  onApply?: () => void;
}

const TenantSelect = ({
  selectedTenantId = '',
  onChange,
  placeholder = 'Selecione um tenant',
  disabled = false,
  required = false,
  error,
  label,
  onApply,
}: TenantSelectProps) => {
  const { tenants, loading } = useTenants();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Filtra tenants baseado na busca
  const filteredTenants = useMemo(() => {
    if (!searchQuery.trim()) return tenants;
    const query = searchQuery.toLowerCase();
    return tenants.filter(
      (tenant) =>
        tenant.name.toLowerCase().includes(query) ||
        tenant.id.toLowerCase().includes(query) ||
        (tenant.description && tenant.description.toLowerCase().includes(query))
    );
  }, [tenants, searchQuery]);

  // Fecha o dropdown quando clica fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  // Foca no input quando abre
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const selectTenant = (tenantId: string) => {
    if (disabled) return;
    onChange(tenantId);
    setIsOpen(false);
    setSearchQuery('');
    // Chama onApply se fornecido (para filtros que aplicam automaticamente)
    if (onApply && tenantId) {
      setTimeout(() => {
        onApply();
      }, 100);
    }
  };

  const clearSelection = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled) return;
    onChange('');
    if (onApply) {
      setTimeout(() => {
        onApply();
      }, 100);
    }
  };

  const selectedTenant = tenants.find((t) => t.id === selectedTenantId);

  return (
    <div className="tenant-select-container" ref={containerRef}>
      {label && (
        <label className="tenant-select-label">
          {label}
          {required && <span className="required">*</span>}
        </label>
      )}
      
      <div
        className={`tenant-select ${isOpen ? 'open' : ''} ${error ? 'error' : ''} ${disabled ? 'disabled' : ''}`}
        onClick={() => !disabled && setIsOpen(!isOpen)}
      >
        <div className="tenant-select-value">
          {selectedTenant ? (
            <div className="tenant-select-selected">
              <span className="tenant-select-icon">🏢</span>
              <span className="tenant-select-name">{selectedTenant.name}</span>
              {!disabled && (
                <button
                  type="button"
                  className="tenant-select-clear"
                  onClick={clearSelection}
                  title="Limpar seleção"
                >
                  ×
                </button>
              )}
            </div>
          ) : (
            <span className="tenant-select-placeholder">{placeholder}</span>
          )}
        </div>
        <span className="tenant-select-arrow">{isOpen ? '▲' : '▼'}</span>
      </div>

      {isOpen && (
        <div className="tenant-select-dropdown">
          {loading ? (
            <div className="tenant-select-loading">Carregando tenants...</div>
          ) : (
            <>
              <div className="tenant-select-search">
                <input
                  ref={inputRef}
                  type="text"
                  className="tenant-select-search-input"
                  placeholder="Buscar tenant por nome, ID ou descrição..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                />
                <span className="tenant-select-search-icon">🔍</span>
              </div>

              {filteredTenants.length === 0 ? (
                <div className="tenant-select-empty">
                  {searchQuery ? 'Nenhum tenant encontrado' : 'Nenhum tenant disponível'}
                </div>
              ) : (
                <div className="tenant-select-list">
                  {filteredTenants.map((tenant) => {
                    const isSelected = selectedTenantId === tenant.id;
                    return (
                      <div
                        key={tenant.id}
                        className={`tenant-select-option ${isSelected ? 'selected' : ''}`}
                        onClick={() => selectTenant(tenant.id)}
                      >
                        <div className="tenant-select-option-content">
                          <div className="tenant-select-option-name">
                            <span className="tenant-option-icon">🏢</span>
                            {tenant.name}
                            {isSelected && <span className="tenant-select-check">✓</span>}
                          </div>
                          {tenant.description && (
                            <div className="tenant-select-option-description">
                              {tenant.description}
                            </div>
                          )}
                          <div className="tenant-select-option-id">ID: {tenant.id}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {error && <span className="tenant-select-error">{error}</span>}
    </div>
  );
};

export default TenantSelect;

