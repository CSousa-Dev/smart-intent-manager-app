import axios, { AxiosInstance, AxiosError } from 'axios'
import { ApiResponse } from '@/types/intents'

// Configure a URL base da sua API
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

// Cria uma instância do axios com configurações padrão
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
})

// Interceptor para adicionar token de autenticação (se necessário)
apiClient.interceptors.request.use(
  (config) => {
    // Adicione aqui a lógica para incluir token de autenticação
    // const token = localStorage.getItem('token')
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`
    // }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Interceptor para tratamento de erros
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiResponse<unknown>>) => {
    // Se a resposta tem o formato esperado da API
    if (error.response?.data && typeof error.response.data === 'object' && 'success' in error.response.data) {
      const apiResponse = error.response.data as ApiResponse<unknown>
      if (!apiResponse.success && apiResponse.error) {
        const apiError = new Error(apiResponse.error.message || 'Erro desconhecido')
        ;(apiError as any).code = apiResponse.error.code
        ;(apiError as any).details = apiResponse.error.details
        return Promise.reject(apiError)
      }
    }
    
    // Erro padrão
    const apiError = new Error(error.message || 'Erro desconhecido')
    ;(apiError as any).code = error.code
    ;(apiError as any).details = error.response?.data
    return Promise.reject(apiError)
  }
)

// Funções auxiliares para requisições
export const api = {
  get: <T>(url: string) => 
    apiClient.get<ApiResponse<T>>(url).then((res) => res.data),
  
  post: <T>(url: string, data?: unknown) => 
    apiClient.post<ApiResponse<T>>(url, data).then((res) => res.data),
  
  put: <T>(url: string, data?: unknown) => 
    apiClient.put<ApiResponse<T>>(url, data).then((res) => res.data),
  
  delete: <T>(url: string) => 
    apiClient.delete<ApiResponse<T>>(url).then((res) => res.data),
  
  patch: <T>(url: string, data?: unknown) => 
    apiClient.patch<ApiResponse<T>>(url, data).then((res) => res.data),
}

export default apiClient

