import { useState, useCallback } from 'react';
import { intentsService } from '@/services/intents';
import type { IntentResponse } from '@/types/intents';

export const useIntent = () => {
  const [intent, setIntent] = useState<IntentResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchIntent = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await intentsService.getIntentById(id);
      setIntent(data);
      return data;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Erro desconhecido');
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearIntent = useCallback(() => {
    setIntent(null);
    setError(null);
  }, []);

  return {
    intent,
    loading,
    error,
    fetchIntent,
    clearIntent,
  };
};


