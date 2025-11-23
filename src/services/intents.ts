import { api } from './api';
import type {
  Intent,
  CreateDefaultIntentRequest,
  CreateTenantIntentRequest,
  UpdateIntentRequest,
  IntentResponse,
  ListIntentsResponse,
  ApiResponse,
  LinkIntentRequest,
  ExcludeIntentRequest,
} from '@/types/intents';

export const intentsService = {
  /**
   * Criar uma intenção default (compartilhada)
   */
  async createDefaultIntent(data: CreateDefaultIntentRequest): Promise<IntentResponse> {
    const response = await api.post<IntentResponse>('/intent/default', data);
    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Erro ao criar intenção default');
    }
    return response.data;
  },

  /**
   * Criar uma intenção específica de tenant
   */
  async createTenantIntent(data: CreateTenantIntentRequest): Promise<IntentResponse> {
    const response = await api.post<IntentResponse>('/intent/tenant', data);
    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Erro ao criar intenção de tenant');
    }
    return response.data;
  },

  /**
   * Buscar intenção por ID
   */
  async getIntentById(id: string): Promise<IntentResponse> {
    const response = await api.get<IntentResponse>(`/intent/${id}`);
    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Erro ao buscar intenção');
    }
    return response.data;
  },

  /**
   * Atualizar intenção
   */
  async updateIntent(id: string, data: UpdateIntentRequest): Promise<IntentResponse> {
    const response = await api.put<IntentResponse>(`/intent/${id}`, data);
    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Erro ao atualizar intenção');
    }
    return response.data;
  },

  /**
   * Excluir intenção
   */
  async deleteIntent(id: string): Promise<void> {
    const response = await api.delete<{ message: string }>(`/intent/${id}`);
    if (!response.success) {
      throw new Error(response.error?.message || 'Erro ao excluir intenção');
    }
  },

  /**
   * Listar intenções por tenant
   */
  async listIntentsByTenant(tenantId: string): Promise<IntentResponse[]> {
    const response = await api.get<ListIntentsResponse>(`/intent?tenantId=${encodeURIComponent(tenantId)}`);
    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Erro ao listar intenções');
    }
    // Garante que tenantIds existe e está no formato correto
    return response.data.items.map((item) => {
      // Se a intent não tem tenantIds mas tem tenantId (deprecated), converte para array
      if (!item.tenantIds && item.tenantId) {
        return { ...item, tenantIds: [item.tenantId] };
      }
      // Se não tem tenantIds nem tenantId mas não é default, adiciona o tenantId do filtro
      if (!item.isDefault && (!item.tenantIds || item.tenantIds.length === 0) && !item.tenantId) {
        return { ...item, tenantIds: [tenantId] };
      }
      // Garante que tenantIds sempre existe (mesmo que seja array vazio)
      if (!item.tenantIds) {
        return { ...item, tenantIds: [] };
      }
      return item;
    });
  },

  /**
   * Listar todas as intenções
   */
  async listAllIntents(): Promise<IntentResponse[]> {
    const response = await api.get<ListIntentsResponse>('/intent/all');
    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Erro ao listar intenções');
    }
    // Garante que tenantIds existe e está no formato correto
    return response.data.items.map((item) => {
      // Se a intent não tem tenantIds mas tem tenantId (deprecated), converte para array
      if (!item.tenantIds && item.tenantId) {
        return { ...item, tenantIds: [item.tenantId] };
      }
      // Garante que tenantIds sempre existe (mesmo que seja array vazio)
      if (!item.tenantIds) {
        return { ...item, tenantIds: [] };
      }
      return item;
    });
  },

  /**
   * Listar apenas intenções default
   */
  async listDefaultIntents(): Promise<IntentResponse[]> {
    const response = await api.get<ListIntentsResponse>('/intent/default');
    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Erro ao listar intenções default');
    }
    return response.data.items;
  },

  /**
   * Vincular intenção default a um tenant
   */
  async linkIntentToTenant(intentId: string, data: LinkIntentRequest): Promise<void> {
    const response = await api.post<{ message: string }>(`/intent/${intentId}/link`, data);
    if (!response.success) {
      throw new Error(response.error?.message || 'Erro ao vincular intenção ao tenant');
    }
  },

  /**
   * Excluir intenção default de um tenant
   */
  async excludeIntentFromTenant(intentId: string, data: ExcludeIntentRequest): Promise<void> {
    const response = await api.post<{ message: string }>(`/intent/${intentId}/exclude`, data);
    if (!response.success) {
      throw new Error(response.error?.message || 'Erro ao excluir intenção do tenant');
    }
  },
};

