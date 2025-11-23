# React TypeScript Base Template

Template base para criação de aplicações React com TypeScript para os módulos do Smart Chat.

## 🚀 Tecnologias

- **React 18** - Biblioteca JavaScript para construção de interfaces
- **TypeScript** - Superset do JavaScript com tipagem estática
- **Vite** - Build tool moderna e rápida
- **React Router** - Roteamento para aplicações React
- **Axios** - Cliente HTTP para requisições à API
- **ESLint** - Linter para manter qualidade do código

## 📁 Estrutura do Projeto

```
react-ts-base/
├── src/
│   ├── components/      # Componentes reutilizáveis
│   │   ├── Button/
│   │   └── Layout/
│   ├── hooks/           # Custom hooks
│   │   └── useApi.ts
│   ├── pages/           # Páginas/rotas da aplicação
│   │   └── Home/
│   ├── services/        # Serviços de API
│   │   └── api.ts
│   ├── types/           # Definições de tipos TypeScript
│   │   └── index.ts
│   ├── utils/           # Funções utilitárias
│   │   └── index.ts
│   ├── App.tsx          # Componente principal
│   ├── main.tsx         # Entry point
│   └── index.css        # Estilos globais
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 🛠️ Instalação

1. **Instale as dependências:**
   ```bash
   npm install
   ```

2. **Configure as variáveis de ambiente:**
   ```bash
   cp .env.example .env
   ```
   
   Edite o arquivo `.env` e configure a URL da sua API:
   ```
   VITE_API_BASE_URL=http://localhost:8000/api
   ```

## 🏃 Executando o Projeto

### Desenvolvimento
```bash
npm run dev
```
A aplicação estará disponível em `http://localhost:3000`

### Build para Produção
```bash
npm run build
```
Os arquivos serão gerados na pasta `dist/`

### Preview do Build
```bash
npm run preview
```

### Linting
```bash
npm run lint
```

## 📝 Como Usar Este Template

1. **Copie este projeto** para a pasta do seu novo módulo
2. **Renomeie o projeto** no `package.json`
3. **Configure a URL da API** no arquivo `.env`
4. **Adapte os tipos** em `src/types/index.ts` conforme necessário
5. **Crie seus componentes** em `src/components/`
6. **Crie suas páginas** em `src/pages/`
7. **Configure os serviços** em `src/services/` para se comunicar com seu backend

## 🔧 Configurações Importantes

### Path Aliases

O projeto está configurado com path aliases para facilitar imports:

```typescript
import { Button } from '@/components/Button/Button'
import { useApi } from '@/hooks/useApi'
import { api } from '@/services/api'
import { ApiResponse } from '@/types'
import { formatDate } from '@/utils'
```

### API Client

O cliente HTTP está configurado em `src/services/api.ts`. Você pode:

- Adicionar interceptors para autenticação
- Configurar headers padrão
- Tratar erros globalmente

Exemplo de uso:
```typescript
import { api } from '@/services/api'

// GET
const data = await api.get<User[]>('/users')

// POST
const newUser = await api.post<User>('/users', { name: 'John' })
```

### Custom Hook useApi

Hook para facilitar requisições à API:

```typescript
import { useApi } from '@/hooks/useApi'
import { api } from '@/services/api'

function MyComponent() {
  const { data, loading, error, execute } = useApi(
    () => api.get('/endpoint'),
    { immediate: true }
  )
  
  // ...
}
```

## 📦 Dependências Principais

- `react` & `react-dom` - Core do React
- `react-router-dom` - Roteamento
- `axios` - Cliente HTTP
- `typescript` - TypeScript compiler
- `vite` - Build tool
- `@vitejs/plugin-react` - Plugin React para Vite

## 🎯 Próximos Passos

1. Integrar com seu backend específico
2. Adicionar autenticação se necessário
3. Criar componentes específicos do módulo
4. Configurar rotas específicas
5. Adicionar testes (opcional)

## 📄 Licença

Este é um template interno para uso nos módulos do Smart Chat.


