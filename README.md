# Estudo Rotas - React App

Aplicação React moderna e bem estruturada, construída com as melhores práticas de desenvolvimento.

## 🚀 Tecnologias

- **React 18** - Biblioteca UI
- **TypeScript** - Tipagem estática
- **Vite** - Build tool e dev server
- **React Query (TanStack Query)** - Gerenciamento de estado servidor
- **shadcn/ui** - Componentes UI acessíveis
- **Tailwind CSS** - Estilização
- **React Hook Form** - Gerenciamento de formulários
- **Zod** - Validação de schemas

## 📁 Estrutura do Projeto

```
src/
├── components/          # Componentes React
│   ├── features/       # Componentes de features (UserCard, PostList, etc)
│   ├── layout/         # Componentes de layout (Header, Container)
│   └── ui/             # Componentes base do shadcn/ui
├── contexts/           # Contexts React (Theme, etc)
├── hooks/             # Custom hooks
│   ├── queries/       # React Query hooks
│   └── use-toast.ts   # Hook de toast
├── lib/               # Utilitários e configurações
│   ├── api-client.ts  # Cliente HTTP
│   └── utils.ts       # Funções utilitárias
├── services/          # Serviços de API
│   ├── user.service.ts
│   └── post.service.ts
├── types/             # Tipos TypeScript compartilhados
├── pages/             # Páginas da aplicação
└── App.tsx            # Componente principal
```

## 🏗️ Arquitetura e Princípios

### SOLID Principles

- **Single Responsibility**: Cada classe/componente tem uma única responsabilidade
  - `UserService` - apenas operações de usuários
  - `PostService` - apenas operações de posts
  - `ApiClient` - apenas requisições HTTP

- **Open/Closed**: Componentes extensíveis via Composition Pattern
- **Liskov Substitution**: Interfaces bem definidas
- **Interface Segregation**: Hooks e serviços com interfaces específicas
- **Dependency Inversion**: Dependências injetadas via hooks e services

### Composition Pattern

Componentes seguem o padrão de composição, permitindo flexibilidade e reutilização:

```tsx
<UserCard user={user}>
  <UserCard.Email email={user.email} />
  <UserCard.Phone phone={user.phone} />
</UserCard>
```

### Separação de Responsabilidades

- **Services**: Lógica de negócio e comunicação com API
- **Hooks/Queries**: Gerenciamento de estado e cache
- **Components**: Apresentação e interação
- **Contexts**: Estado global compartilhado
- **Types**: Definições de tipos centralizadas

## 🎯 Funcionalidades

- ✅ Listagem de usuários
- ✅ Listagem de posts
- ✅ Criação de posts
- ✅ Atualização de posts
- ✅ Deletar posts
- ✅ Filtro de posts por usuário
- ✅ Tema claro/escuro
- ✅ Toast notifications
- ✅ Loading states
- ✅ Error handling

## 🚀 Como executar

```bash
# Instalar dependências
npm install

# Executar em desenvolvimento
npm run dev

# Build para produção
npm run build

# Preview da build
npm run preview
```

## 📝 Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
VITE_API_URL=https://jsonplaceholder.typicode.com
```

## 🎨 Componentes UI

A aplicação utiliza componentes do shadcn/ui, que são:
- Acessíveis (ARIA)
- Customizáveis (Tailwind)
- Type-safe (TypeScript)
- Composable (Composition Pattern)

## 🔄 React Query

Queries bem organizadas com:
- Query keys centralizadas
- Invalidação automática
- Cache inteligente
- Loading e error states

## 📚 Próximos Passos

- [ ] Adicionar testes unitários
- [ ] Adicionar testes de integração
- [ ] Implementar roteamento (React Router)
- [ ] Adicionar autenticação
- [ ] Implementar paginação
- [ ] Adicionar filtros avançados

# rotas
