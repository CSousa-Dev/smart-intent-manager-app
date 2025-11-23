import { useState, useMemo, useRef, useEffect } from 'react';
import { useTenants } from '@/hooks/useTenants';
import './TenantMultiSelect.css';

interface TenantMultiSelectProps {
  selectedTenantIds: string[];
  onChange: (tenantIds: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  label?: string;
}

const TenantMultiSelect = ({
  selectedTenantIds = [],
  onChange,
  placeholder = 'Selecione os tenants',
  disabled = false,
  required = false,
  error,
  label,
}: TenantMultiSelectProps) => {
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

  const toggleTenant = (tenantId: string) => {
    if (disabled) return;
    
    const isSelected = selectedTenantIds.includes(tenantId);
    if (isSelected) {
      onChange(selectedTenantIds.filter((id) => id !== tenantId));
    } else {
      onChange([...selectedTenantIds, tenantId]);
    }
  };

  const removeTenant = (tenantId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled) return;
    onChange(selectedTenantIds.filter((id) => id !== tenantId));
  };

  const getSelectedTenants = () => {
    return tenants.filter((t) => selectedTenantIds.includes(t.id));
  };

  const selectedTenants = getSelectedTenants();

  return (
    <div className="tenant-multi-select-container" ref={containerRef}>
      {label && (
        <label className="tenant-multi-select-label">
          {label}
          {required && <span className="required">*</span>}
        </label>
      )}
      
      <div
        className={`tenant-multi-select ${isOpen ? 'open' : ''} ${error ? 'error' : ''} ${disabled ? 'disabled' : ''}`}
        onClick={() => !disabled && setIsOpen(!isOpen)}
      >
        <div className="tenant-multi-select-value">
          {selectedTenants.length === 0 ? (
            <span className="tenant-multi-select-placeholder">{placeholder}</span>
          ) : (
            <div className="tenant-multi-select-chips">
              {selectedTenants.map((tenant) => (
                <span key={tenant.id} className="tenant-chip">
                  <span className="tenant-chip-icon">🏢</span>
                  <span className="tenant-chip-name">{tenant.name}</span>
                  {!disabled && (
                    <button
                      type="button"
                      className="tenant-chip-remove"
                      onClick={(e) => removeTenant(tenant.id, e)}
                      title="Remover"
                    >
                      ×
                    </button>
                  )}
                </span>
              ))}
            </div>
          )}
        </div>
        <span className="tenant-multi-select-arrow">{isOpen ? '▲' : '▼'}</span>
      </div>

      {isOpen && (
        <div className="tenant-multi-select-dropdown">
          {loading ? (
            <div className="tenant-multi-select-loading">Carregando tenants...</div>
          ) : (
            <>
              <div className="tenant-multi-select-search">
                <input
                  ref={inputRef}
                  type="text"
                  className="tenant-multi-select-search-input"
                  placeholder="Buscar tenant por nome, ID ou descrição..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                />
                <span className="tenant-multi-select-search-icon">🔍</span>
              </div>

              {filteredTenants.length === 0 ? (
                <div className="tenant-multi-select-empty">
                  {searchQuery ? 'Nenhum tenant encontrado' : 'Nenhum tenant disponível'}
                </div>
              ) : (
                <div className="tenant-multi-select-list">
                  {filteredTenants.map((tenant) => {
                    const isSelected = selectedTenantIds.includes(tenant.id);
                    return (
                      <div
                        key={tenant.id}
                        className={`tenant-multi-select-option ${isSelected ? 'selected' : ''}`}
                        onClick={() => toggleTenant(tenant.id)}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}}
                          className="tenant-multi-select-checkbox"
                        />
                        <div className="tenant-multi-select-option-content">
                          <div className="tenant-multi-select-option-name">
                            <span className="tenant-option-icon">🏢</span>
                            {tenant.name}
                          </div>
                          {tenant.description && (
                            <div className="tenant-multi-select-option-description">
                              {tenant.description}
                            </div>
                          )}
                          <div className="tenant-multi-select-option-id">ID: {tenant.id}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {selectedTenants.length > 0 && (
                <div className="tenant-multi-select-footer">
                  <span className="tenant-multi-select-count">
                    {selectedTenants.length} {selectedTenants.length === 1 ? 'tenant selecionado' : 'tenants selecionados'}
                  </span>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {error && <span className="tenant-multi-select-error">{error}</span>}
    </div>
  );
};

export default TenantMultiSelect;

