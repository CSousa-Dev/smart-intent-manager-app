import { useState, useEffect, useCallback } from 'react';
import { tenantsService } from '@/services/tenants';
import type { Tenant } from '@/types/tenants';

export const useTenants = () => {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchTenants = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await tenantsService.listTenants();
      // Garante que sempre retorna um array válido
      if (Array.isArray(data)) {
        setTenants(data);
      } else {
        console.warn('Resposta de tenants não é um array:', data);
        setTenants([]);
      }
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Erro ao buscar tenants');
      setError(error);
      console.error('Erro ao buscar tenants:', error);
      // Define array vazio em caso de erro para não quebrar a aplicação
      setTenants([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTenants().catch((err) => {
      console.error('Erro ao buscar tenants no useEffect:', err);
      setTenants([]);
      setLoading(false);
    });
  }, [fetchTenants]);

  // Função auxiliar para buscar tenant por ID
  const getTenantById = useCallback((id: string): Tenant | undefined => {
    return tenants.find((tenant) => tenant.id === id);
  }, [tenants]);

  // Função auxiliar para buscar nome do tenant por ID
  const getTenantName = useCallback((id: string): string => {
    const tenant = getTenantById(id);
    return tenant?.name || id;
  }, [getTenantById]);

  return {
    tenants: Array.isArray(tenants) ? tenants : [],
    loading,
    error,
    refetch: fetchTenants,
    getTenantById,
    getTenantName,
  };
};

