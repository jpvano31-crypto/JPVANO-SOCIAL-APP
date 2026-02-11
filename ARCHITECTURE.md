# Arquitetura JPVano X

## Visão Geral da Arquitetura

JPVano X segue uma arquitetura **mobile-first** com separação clara entre cliente (React Native) e servidor (Node.js + tRPC). O sistema é escalável, seguro e preparado para crescimento.

```
┌─────────────────────────────────────────────────────────────┐
│                    CLIENTE (React Native)                    │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Telas (Feed, Perfil, Criar Post, etc)              │   │
│  │  - Feed Principal com algoritmo inteligente         │   │
│  │  - Perfil de usuário com edição                     │   │
│  │  - Criação de posts com filtros                     │   │
│  │  - Stories com duração de 24h                       │   │
│  │  - Reels com reprodução vertical                    │   │
│  │  - Mensagens diretas em tempo real                  │   │
│  │  - Notificações personalizadas                      │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Estado Global (React Context + AsyncStorage)       │   │
│  │  - Autenticação (JWT + SecureStore)                 │   │
│  │  - Cache local de posts e usuários                  │   │
│  │  - Preferências do usuário                          │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  tRPC Client (Type-safe API calls)                  │   │
│  │  - Queries para leitura de dados                    │   │
│  │  - Mutations para modificação de dados              │   │
│  │  - Subscriptions para tempo real                    │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ↕ (HTTPS)
┌─────────────────────────────────────────────────────────────┐
│                  SERVIDOR (Node.js + Express)               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  tRPC Router (Type-safe API endpoints)              │   │
│  │  - users.* (perfil, busca, atualização)             │   │
│  │  - posts.* (criar, listar, atualizar, deletar)      │   │
│  │  - comments.* (comentários)                         │   │
│  │  - stories.* (stories)                              │   │
│  │  - reels.* (reels)                                  │   │
│  │  - followers.* (seguimento)                         │   │
│  │  - likes.* (curtidas)                               │   │
│  │  - messages.* (mensagens diretas)                   │   │
│  │  - notifications.* (notificações)                   │   │
│  │  - savedPosts.* (posts salvos)                      │   │
│  │  - blockedUsers.* (usuários bloqueados)             │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Autenticação (OAuth + JWT)                         │   │
│  │  - Manus OAuth para login                           │   │
│  │  - JWT para sessão                                  │   │
│  │  - Proteção de rotas (protectedProcedure)           │   │
│  │  - Verificação de permissões (admin, user)          │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Banco de Dados (MySQL/PostgreSQL)                  │   │
│  │  - 13 tabelas otimizadas                            │   │
│  │  - Índices para buscas rápidas                      │   │
│  │  - Relacionamentos bem definidos                    │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Storage (S3/Cloud Storage)                         │   │
│  │  - Fotos de perfil                                  │   │
│  │  - Imagens de posts                                 │   │
│  │  - Vídeos (stories e reels)                         │   │
│  │  - Compressão automática                            │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Fluxo de Dados

### 1. Autenticação
```
Usuário → Login Screen → OAuth Manus → JWT Token → SecureStore → App
```

### 2. Criação de Post
```
Usuário → Seleciona Mídia → Aplica Filtro → Escreve Legenda → 
Envia para Servidor → Valida → Comprime Mídia → Salva no S3 → 
Registra no BD → Retorna Post → Atualiza Feed
```

### 3. Feed Inteligente
```
Usuário Abre App → Busca Posts de Seguidos → Ordena por Engajamento → 
Aplica Filtros por País/Idioma → Retorna com Pagination → 
Usuário Scroll → Carrega Mais Posts (Lazy Loading)
```

### 4. Interação (Curtida)
```
Usuário Toca ❤️ → Mutation tRPC → Valida Autenticação → 
Incrementa Contador → Registra no BD → Cria Notificação → 
Retorna Sucesso → UI Atualiza
```

### 5. Mensagens Diretas
```
Usuário A Escreve Mensagem → Envia para Servidor → 
Valida Autenticação → Salva no BD → Notifica Usuário B → 
Usuário B Recebe em Tempo Real → Marca como Lida
```

## Estrutura de Pastas

```
jpvano-x/
├── app/
│   ├── (tabs)/
│   │   ├── _layout.tsx          # Configuração de abas
│   │   └── index.tsx            # Feed principal
│   ├── screens/
│   │   ├── ProfileScreen.tsx    # Perfil do usuário
│   │   ├── CreatePostScreen.tsx # Criar post
│   │   ├── ExploreScreen.tsx    # Explorar conteúdo
│   │   ├── MessagesScreen.tsx   # Mensagens diretas
│   │   └── NotificationsScreen.tsx # Notificações
│   ├── _layout.tsx              # Layout raiz
│   └── oauth/                   # Callback OAuth
├── components/
│   ├── screen-container.tsx     # Wrapper SafeArea
│   ├── themed-view.tsx          # View com tema
│   └── ui/
│       └── icon-symbol.tsx      # Mapeamento de ícones
├── hooks/
│   ├── use-auth.ts              # Hook de autenticação
│   ├── use-colors.ts            # Hook de cores
│   └── use-color-scheme.ts      # Hook de tema
├── lib/
│   ├── trpc.ts                  # Cliente tRPC
│   └── utils.ts                 # Utilitários (cn)
├── server/
│   ├── _core/                   # Framework (não modificar)
│   ├── db.ts                    # Funções de BD
│   ├── routers.ts               # Endpoints tRPC
│   └── storage.ts               # Upload de arquivos
├── drizzle/
│   ├── schema.ts                # Definição de tabelas
│   ├── relations.ts             # Relacionamentos
│   └── migrations/              # Migrações auto-geradas
├── shared/
│   ├── types.ts                 # Tipos compartilhados
│   └── const.ts                 # Constantes
├── tests/
│   └── *.test.ts                # Testes
├── assets/
│   └── images/                  # Ícones e splash
├── app.config.ts                # Configuração Expo
├── tailwind.config.js           # Configuração Tailwind
├── theme.config.js              # Paleta de cores
├── package.json                 # Dependências
└── drizzle.config.ts            # Configuração Drizzle
```

## Banco de Dados - Relacionamentos

```
┌─────────────────┐
│     USUÁRIOS    │
├─────────────────┤
│ id (PK)         │
│ email (UNIQUE)  │
│ username        │
│ profilePhoto    │
│ bio             │
│ country         │
│ accountType     │
│ isVerified      │
│ isPrivate       │
└─────────────────┘
        ↓
        ├──→ POSTS (1:N)
        │    ├──→ COMENTÁRIOS (1:N)
        │    ├──→ CURTIDAS (1:N)
        │    └──→ POSTS SALVOS (1:N)
        │
        ├──→ STORIES (1:N)
        │    └──→ CURTIDAS (1:N)
        │
        ├──→ REELS (1:N)
        │    ├──→ COMENTÁRIOS (1:N)
        │    └──→ CURTIDAS (1:N)
        │
        ├──→ SEGUIDORES (N:N)
        │    ├── followerId → USUÁRIOS
        │    └── followingId → USUÁRIOS
        │
        ├──→ MENSAGENS (1:N)
        │    ├── senderId → USUÁRIOS
        │    └── recipientId → USUÁRIOS
        │
        ├──→ NOTIFICAÇÕES (1:N)
        │
        └──→ USUÁRIOS BLOQUEADOS (N:N)
             ├── userId → USUÁRIOS
             └── blockedUserId → USUÁRIOS
```

## Algoritmo do Feed Inteligente

```typescript
// Pseudocódigo do algoritmo de feed
function getFeedPosts(userId: number, limit: number) {
  // 1. Obter IDs dos usuários que o usuário segue
  const followingIds = getFollowing(userId);
  
  // 2. Buscar posts desses usuários
  const posts = getPosts(followingIds);
  
  // 3. Aplicar filtros
  const filtered = posts.filter(post => {
    // Não mostrar posts bloqueados
    if (isUserBlocked(userId, post.userId)) return false;
    
    // Filtrar por país/idioma (opcional)
    if (userPreferences.filterByCountry) {
      if (post.country !== userCountry) return false;
    }
    
    return true;
  });
  
  // 4. Ordenar por engajamento (curtidas + comentários)
  const sorted = filtered.sort((a, b) => {
    const scoreA = a.likesCount + (a.commentsCount * 2);
    const scoreB = b.likesCount + (b.commentsCount * 2);
    return scoreB - scoreA;
  });
  
  // 5. Aplicar recência (posts recentes têm peso)
  const scored = sorted.map(post => ({
    ...post,
    score: calculateScore(post, userId)
  }));
  
  // 6. Retornar com pagination
  return scored.slice(0, limit);
}

function calculateScore(post, userId) {
  const engagementScore = post.likesCount + (post.commentsCount * 2);
  const recencyScore = calculateRecency(post.createdAt);
  const userInteractionScore = getUserInteractionScore(userId, post);
  
  return (engagementScore * 0.4) + (recencyScore * 0.3) + (userInteractionScore * 0.3);
}
```

## Segurança

### Autenticação
- OAuth Manus para login seguro
- JWT com expiração
- Tokens armazenados em SecureStore (nativo)
- Refresh tokens para sessão longa

### Autorização
- `protectedProcedure` para rotas autenticadas
- Verificação de permissões (user vs admin)
- Validação de propriedade (usuário só pode editar seus dados)

### Validação
- Zod schemas em todas as rotas
- Validação em cliente e servidor
- Sanitização de entrada
- Limite de taxa (rate limiting)

### Dados
- Senhas com hash bcrypt
- Dados sensíveis não são retornados
- HTTPS obrigatório
- Índices para evitar N+1 queries

## Performance

### Frontend
- Lazy loading de posts (pagination)
- Cache com React Query
- Compressão de imagens
- Código splitting automático (Expo Router)

### Backend
- Índices de BD otimizados
- Queries eficientes com Drizzle
- Paginação obrigatória
- Cache de resultados frequentes

### Storage
- Compressão de vídeos
- Redimensionamento de imagens
- CDN para distribuição
- Limpeza de arquivos expirados

## Escalabilidade

### Horizontal
- Stateless server (pode rodar em múltiplas instâncias)
- Load balancer na frente
- Banco de dados replicado

### Vertical
- Índices de BD bem planejados
- Queries otimizadas
- Cache em memória (Redis)
- Compressão de dados

### Funcional
- Estrutura preparada para novos recursos
- Modular e extensível
- Fácil adicionar novas tabelas/endpoints

## Monetização

### Preparado para
- Anúncios segmentados por país
- Contas verificadas pagas
- Conteúdo exclusivo (paywall)
- Impulsionamento de posts
- Marketplace de criadores

### Estrutura de Dados
- Campo `isVerified` em usuários
- Tabela de assinaturas (preparada)
- Tabela de transações (preparada)
- Analytics por post (preparado)

## Próximos Passos

1. **Implementar Chamadas** - Voz e vídeo com WebRTC
2. **IA para Recomendações** - Machine learning para feed
3. **Pagamentos** - Stripe/PayPal integrado
4. **Análise de Sentimento** - Moderação automática
5. **Múltiplos Idiomas** - i18n completo
6. **PWA** - Versão web progressiva
7. **Offline** - Sincronização quando online

---

**JPVano X** - Arquitetura moderna, escalável e pronta para o futuro.
