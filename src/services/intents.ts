import { api } from './api';
import type {
  Intent,
  CreateDefaultIntentRequest,
  CreateClientIntentRequest,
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
   * Criar uma intenção específica de cliente
   */
  async createClientIntent(data: CreateClientIntentRequest): Promise<IntentResponse> {
    const response = await api.post<IntentResponse>('/intent/client', data);
    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Erro ao criar intenção de cliente');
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
   * Listar intenções por cliente
   */
  async listIntentsByClient(clientId: string): Promise<IntentResponse[]> {
    const response = await api.get<ListIntentsResponse>(`/intent?clientId=${encodeURIComponent(clientId)}`);
    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Erro ao listar intenções');
    }
    return response.data.items;
  },

  /**
   * Listar todas as intenções
   */
  async listAllIntents(): Promise<IntentResponse[]> {
    const response = await api.get<ListIntentsResponse>('/intent/all');
    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Erro ao listar intenções');
    }
    return response.data.items;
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
   * Vincular intenção default a um cliente
   */
  async linkIntentToClient(intentId: string, data: LinkIntentRequest): Promise<void> {
    const response = await api.post<{ message: string }>(`/intent/${intentId}/link`, data);
    if (!response.success) {
      throw new Error(response.error?.message || 'Erro ao vincular intenção ao cliente');
    }
  },

  /**
   * Excluir intenção default de um cliente
   */
  async excludeIntentFromClient(intentId: string, data: ExcludeIntentRequest): Promise<void> {
    const response = await api.post<{ message: string }>(`/intent/${intentId}/exclude`, data);
    if (!response.success) {
      throw new Error(response.error?.message || 'Erro ao excluir intenção do cliente');
    }
  },
};

