import { useState, useCallback } from 'react';
import { intentsService } from '@/services/intents';
import type {
  IntentResponse,
  CreateDefaultIntentRequest,
  CreateTenantIntentRequest,
  UpdateIntentRequest,
  LinkIntentRequest,
  ExcludeIntentRequest,
} from '@/types/intents';

export const useIntents = () => {
  const [intents, setIntents] = useState<IntentResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchIntents = useCallback(async (tenantId?: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = tenantId
        ? await intentsService.listIntentsByTenant(tenantId)
        : await intentsService.listAllIntents();
      setIntents(data);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Erro desconhecido');
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchDefaultIntents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await intentsService.listDefaultIntents();
      setIntents(data);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Erro desconhecido');
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const createDefaultIntent = useCallback(async (data: CreateDefaultIntentRequest) => {
    setLoading(true);
    setError(null);
    try {
      const newIntent = await intentsService.createDefaultIntent(data);
      setIntents((prev) => [newIntent, ...prev]);
      return newIntent;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Erro desconhecido');
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const createTenantIntent = useCallback(async (data: CreateTenantIntentRequest) => {
    setLoading(true);
    setError(null);
    try {
      const newIntent = await intentsService.createTenantIntent(data);
      setIntents((prev) => [newIntent, ...prev]);
      return newIntent;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Erro desconhecido');
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateIntent = useCallback(async (id: string, data: UpdateIntentRequest) => {
    setLoading(true);
    setError(null);
    try {
      const updatedIntent = await intentsService.updateIntent(id, data);
      setIntents((prev) =>
        prev.map((intent) => (intent.id === id ? updatedIntent : intent))
      );
      return updatedIntent;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Erro desconhecido');
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteIntent = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      await intentsService.deleteIntent(id);
      setIntents((prev) => prev.filter((intent) => intent.id !== id));
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Erro desconhecido');
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const linkIntentToTenant = useCallback(async (intentId: string, data: LinkIntentRequest) => {
    setLoading(true);
    setError(null);
    try {
      await intentsService.linkIntentToTenant(intentId, data);
      await fetchIntents(data.tenantId);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Erro desconhecido');
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [fetchIntents]);

  const excludeIntentFromTenant = useCallback(async (intentId: string, data: ExcludeIntentRequest) => {
    setLoading(true);
    setError(null);
    try {
      await intentsService.excludeIntentFromTenant(intentId, data);
      await fetchIntents(data.tenantId);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Erro desconhecido');
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [fetchIntents]);

  return {
    intents,
    loading,
    error,
    fetchIntents,
    fetchDefaultIntents,
    createDefaultIntent,
    createTenantIntent,
    updateIntent,
    deleteIntent,
    linkIntentToTenant,
    excludeIntentFromTenant,
  };
};

