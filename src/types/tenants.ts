// Tenant Types
export interface Tenant {
  id: string;
  name: string;
  description?: string;
  status?: 'ACTIVE' | 'INACTIVE';
  createdAt?: string;
  updatedAt?: string;
}

export interface ListTenantsResponse {
  items: Tenant[];
  total: number;
}

// API Response Wrapper (reusing from intents)
import type { ApiResponse } from './intents';

export type TenantApiResponse<T> = ApiResponse<T>;

