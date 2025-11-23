// Intent Types
export interface Intent {
  id: string;
  label: string;
  description: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUGGESTED';
  synonyms: string[];
  examplePhrases: string[];
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

// Request Types
export interface CreateDefaultIntentRequest {
  label: string;
  description: string;
  status: 'ACTIVE' | 'SUGGESTED';
  synonyms?: string[];
  examplePhrases?: string[];
}

export interface CreateTenantIntentRequest {
  tenantIds: string[]; // Array de IDs dos tenants (obrigatório)
  label: string;
  description: string;
  status: 'ACTIVE' | 'SUGGESTED';
  synonyms?: string[];
  examplePhrases?: string[];
}

export interface UpdateIntentRequest {
  label?: string;
  description?: string;
  status?: 'ACTIVE' | 'INACTIVE' | 'SUGGESTED';
  synonyms?: string[];
  examplePhrases?: string[];
  tenantIds?: string[]; // Campo opcional para atualizar vínculos com tenants
}

export interface LinkIntentRequest {
  tenantId: string;
}

export interface ExcludeIntentRequest {
  tenantId: string;
}

// Response Types
export interface IntentResponse {
  id: string;
  tenantId?: string; // DEPRECATED: Usar tenantIds. Mantido para compatibilidade temporária
  tenantIds: string[]; // Array de IDs dos tenants vinculados (vazio para intents default)
  label: string;
  description: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUGGESTED';
  synonyms: string[];
  examplePhrases: string[];
  isDefault: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface ListIntentsResponse {
  items: IntentResponse[];
  total: number;
}

// API Response Wrapper
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code?: string;
    details?: unknown;
  };
  meta?: {
    timestamp: string;
    requestId?: string;
    pagination?: {
      page: number;
      limit: number;
      total: number;
    };
  };
}

