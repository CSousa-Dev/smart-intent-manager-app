import axios, { AxiosInstance, AxiosError } from 'axios';
import type {
  Tenant,
  ListTenantsResponse,
  TenantApiResponse,
} from '@/types/tenants';

// URL base para a API de tenants (porta 3020)
const TENANT_API_BASE_URL = import.meta.env.VITE_TENANT_API_BASE_URL || import.meta.env.VITE_TENANT_API_URL || 'http://localhost:3020/api';

// Cria uma instância do axios específica para a API de tenants
const tenantApiClient: AxiosInstance = axios.create({
  baseURL: TENANT_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Interceptor para tratamento de erros da API de tenants
tenantApiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<TenantApiResponse<unknown>>) => {
    // Se a resposta tem o formato esperado da API
    if (error.response?.data && typeof error.response.data === 'object' && 'success' in error.response.data) {
      const apiResponse = error.response.data as TenantApiResponse<unknown>;
      if (!apiResponse.success && apiResponse.error) {
        const apiError = new Error(apiResponse.error.message || 'Erro desconhecido');
        ;(apiError as any).code = apiResponse.error.code;
        ;(apiError as any).details = apiResponse.error.details;
        return Promise.reject(apiError);
      }
    }
    
    // Para erros de rede ou quando a API não está disponível, não rejeita
    // Isso permite que o serviço retorne array vazio em vez de quebrar
    if (!error.response) {
      // Erro de rede - API não disponível
      const networkError = new Error('API de tenants não disponível');
      ;(networkError as any).isNetworkError = true;
      return Promise.reject(networkError);
    }
    
    // Erro padrão
    const apiError = new Error(error.message || 'Erro desconhecido');
    ;(apiError as any).code = error.code;
    ;(apiError as any).details = error.response?.data;
    return Promise.reject(apiError);
  }
);

// Funções auxiliares para requisições à API de tenants
const tenantApi = {
  get: <T>(url: string) => 
    tenantApiClient.get<TenantApiResponse<T>>(url).then((res) => res.data),
  
  post: <T>(url: string, data?: unknown) => 
    tenantApiClient.post<TenantApiResponse<T>>(url, data).then((res) => res.data),
  
  put: <T>(url: string, data?: unknown) => 
    tenantApiClient.put<TenantApiResponse<T>>(url, data).then((res) => res.data),
  
  delete: <T>(url: string) => 
    tenantApiClient.delete<TenantApiResponse<T>>(url).then((res) => res.data),
};

export const tenantsService = {
  /**
   * Listar todos os tenants
   * Tenta diferentes endpoints possíveis para compatibilidade
   */
  async listTenants(): Promise<Tenant[]> {
    try {
      // Endpoint principal para listar tenants (sem v1)
      const endpoint = '/tenants';
      
      try {
        const response = await tenantApi.get<Tenant[]>(endpoint);
        if (response && response.success && response.data) {
          // A API retorna: { success: true, data: [...] }
          // onde data é um array de tenants diretamente
          if (Array.isArray(response.data)) {
            return response.data;
          }
          // Fallback: se data não for array, tenta acessar como objeto com items
          if (typeof response.data === 'object' && 'items' in response.data) {
            const listResponse = response.data as unknown as ListTenantsResponse;
            return Array.isArray(listResponse.items) ? listResponse.items : [];
          }
        }
      } catch (err: any) {
        // Se for erro de rede, retorna array vazio
        if (err?.isNetworkError || err?.code === 'ECONNREFUSED' || err?.code === 'ERR_NETWORK') {
          console.warn('API de tenants não está disponível. Usando fallback.');
          return [];
        }
        // Para outros erros, loga e retorna array vazio
        console.error('Erro ao buscar tenants:', err);
        return [];
      }
      
      // Se chegou aqui sem retornar, retorna array vazio
      console.warn('Resposta de tenants não contém dados válidos.');
      return [];
    } catch (err: any) {
      // Garante que sempre retorna array vazio em caso de erro
      console.error('Erro ao listar tenants:', err);
      return [];
    }
  },

  /**
   * Buscar tenant por ID
   */
  async getTenantById(id: string): Promise<Tenant | null> {
    try {
      const response = await tenantApi.get<Tenant>(`/tenant/${id}`);
      if (response.success && response.data) {
        return response.data;
      }
      return null;
    } catch (err) {
      console.error('Erro ao buscar tenant:', err);
      return null;
    }
  },
};

