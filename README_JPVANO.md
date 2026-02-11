# JPVano X - Rede Social Completa

Uma rede social mobile-first inspirada no Instagram, desenvolvida com React Native, Expo, TypeScript e tRPC. Pronta para monetização futura.

## 🎯 Visão Geral

JPVano X é uma plataforma social escalável que permite aos usuários criar perfis, compartilhar conteúdo em múltiplos formatos (fotos, vídeos, carrossel), interagir com outros usuários através de curtidas, comentários e mensagens diretas, além de explorar conteúdo personalizado.

## 📱 Funcionalidades Principais

### Autenticação e Perfil
- Cadastro e login com validação segura
- Perfil de usuário com foto, bio, seguidores/seguindo
- Edição de perfil com tipos de conta (Pessoal, Criador, Empresa)
- Conta verificada (preparado para monetização)
- Perfil público ou privado

### Publicações
- Upload de fotos, vídeos e carrossel (até 10 itens)
- Filtros pré-definidos (Preto e Branco, Sépia, Vintage)
- Legendas com hashtags e marcações
- Marcação de localização e pessoas
- Fixar posts no perfil
- Arquivar posts (sem apagar)
- Editar legenda após postar
- Excluir posts

### Interações
- Curtir posts, comentários e stories
- Comentar e responder comentários
- Fixar comentários importantes
- Compartilhar posts
- Salvar posts (favoritos)
- Denunciar conteúdo

### Stories
- Upload de fotos e vídeos (24h de duração)
- Visualização com indicador de progresso
- Reagir a stories
- Responder stories por DM
- Destaques de stories no perfil
- Close Friends (melhores amigos)

### Reels
- Vídeos curtos (até 90s ou 3min para criadores)
- Reprodução vertical suave
- Curtir, comentar, compartilhar
- Salvar Reels
- Efeitos e filtros
- Remixar vídeos de outras pessoas

### Mensagens Diretas (DM)
- Chat privado com outros usuários
- Envio de mensagens, fotos, vídeos e áudios
- Reações com emoji
- Mensagens temporárias
- Mensagens fixadas
- Modo silencioso
- Chamadas de voz e vídeo (preparado)

### Feed Inteligente
- Mostrar posts de usuários seguidos
- Priorizar por curtidas e comentários
- Atualização automática
- Lazy loading com pagination
- Pull-to-refresh

### Explorar
- Pesquisa por pessoas, hashtags, áudios, localizações
- Conteúdo recomendado por algoritmo
- Tendências por país
- Conteúdo global ou local

### Sistema de Seguidores
- Seguir/deixar de seguir usuários
- Ver seguidores e seguindo
- Sugestões de contas
- Bloquear usuários
- Restringir usuários
- Silenciar contas

### Notificações
- Curtidas
- Comentários
- Novos seguidores
- Mensagens
- Atividades de contas seguidas
- Personalização de notificações

### Sistema por País
- Registrar país do usuário no cadastro
- Filtrar conteúdo por país
- Ranking de tendências por país
- Feed local vs global
- Idioma e fuso horário

### Perfil Profissional/Criador
- Insights (visualizações, alcance, engajamento)
- Estatísticas de Reels, Stories, Posts
- Botão de contato (WhatsApp, Email, Telefone)
- Promoção de posts (impulsionar)
- Monetização (estrutura preparada)

### Segurança
- Verificação em duas etapas (2FA)
- Controle de comentários
- Controle de mensagens
- Denúncia de perfis falsos
- Ocultar palavras ofensivas

## 🗄️ Estrutura de Banco de Dados

### Tabelas Principais

**Usuários**
- ID único, email, username, senha (hash)
- Foto de perfil, bio, país, idioma, fuso horário
- Tipo de conta, verificação, privacidade
- Timestamps (criação, atualização, último login)

**Posts**
- ID, usuário, tipo (foto/vídeo/carrossel)
- URLs de mídia, legenda, hashtags
- Localização, país, idioma
- Contadores (curtidas, comentários, compartilhamentos)
- Status (fixado, arquivado, editado)

**Comentários**
- ID, post, usuário, texto
- Contadores (curtidas), status (fixado)
- Timestamps

**Stories**
- ID, usuário, mídia (foto/vídeo)
- Data de criação e expiração (24h)
- Contador de visualizações

**Reels**
- ID, usuário, vídeo, duração
- Legenda, contadores (curtidas, comentários, compartilhamentos, visualizações)

**Seguidores**
- ID, seguidor, seguindo
- Data de seguimento

**Curtidas**
- ID, usuário, alvo (post/comentário/story/reel)
- Tipo de alvo, data

**Mensagens**
- ID, remetente, destinatário
- Conteúdo, URL de mídia, tipo (texto/foto/vídeo/áudio)
- Status (lido, temporária, fixada)

**Notificações**
- ID, usuário, tipo (curtida/comentário/seguidor/mensagem/menção)
- Relacionado a (usuário/post), status (lido)

**Hashtags**
- ID, texto (único), contador de posts
- Status de tendência, país

**Palavras-chave**
- ID, texto, categoria

**Posts Salvos**
- ID, usuário, post, data

**Usuários Bloqueados**
- ID, usuário, bloqueado, data

## 🔌 API tRPC

### Endpoints Disponíveis

**Usuários**
- `users.getProfile` - Obter perfil do usuário logado
- `users.getPublicProfile` - Obter perfil público
- `users.updateProfile` - Atualizar perfil
- `users.searchUsers` - Pesquisar usuários
- `users.getAllUsers` - Listar todos (admin)

**Posts**
- `posts.create` - Criar post
- `posts.getById` - Obter post por ID
- `posts.getUserPosts` - Posts de um usuário
- `posts.getFeed` - Feed inteligente
- `posts.getTrending` - Posts em tendência
- `posts.getByCountry` - Posts por país
- `posts.update` - Atualizar post
- `posts.delete` - Deletar post

**Comentários**
- `comments.create` - Criar comentário
- `comments.getPostComments` - Comentários de um post
- `comments.delete` - Deletar comentário

**Stories**
- `stories.create` - Criar story
- `stories.getUserStories` - Stories de um usuário
- `stories.deleteExpired` - Deletar stories expirados

**Reels**
- `reels.create` - Criar reel
- `reels.getAll` - Listar reels
- `reels.getUserReels` - Reels de um usuário

**Seguidores**
- `followers.follow` - Seguir usuário
- `followers.unfollow` - Deixar de seguir
- `followers.isFollowing` - Verificar se segue
- `followers.getFollowers` - Listar seguidores
- `followers.getFollowing` - Listar seguindo

**Curtidas**
- `likes.like` - Curtir post
- `likes.unlike` - Descurtir post
- `likes.hasLiked` - Verificar se curtiu

**Mensagens**
- `messages.send` - Enviar mensagem
- `messages.getConversation` - Obter conversa
- `messages.getConversations` - Listar conversas

**Notificações**
- `notifications.getAll` - Listar notificações
- `notifications.markAsRead` - Marcar como lida

**Posts Salvos**
- `savedPosts.save` - Salvar post
- `savedPosts.unsave` - Remover dos salvos
- `savedPosts.getAll` - Listar salvos
- `savedPosts.hasSaved` - Verificar se salvou

**Usuários Bloqueados**
- `blockedUsers.block` - Bloquear usuário
- `blockedUsers.unblock` - Desbloquear
- `blockedUsers.isBlocked` - Verificar se bloqueou
- `blockedUsers.getBlockedList` - Listar bloqueados

## 🎨 Telas do App

1. **Splash Screen** - Logo JPVano com carregamento
2. **Login/Cadastro** - Autenticação com validação
3. **Feed Principal** - Posts de usuários seguidos
4. **Criar Post** - Upload com filtros e edição
5. **Stories** - Visualização e criação de stories
6. **Reels** - Vídeos curtos verticais
7. **Explorar** - Busca e conteúdo recomendado
8. **Perfil** - Dados do usuário e posts
9. **Mensagens** - DM com outros usuários
10. **Notificações** - Atividades e interações
11. **Configurações** - Tema, privacidade, segurança

## 🚀 Tecnologia

### Frontend
- **React Native 0.81** - Framework mobile
- **Expo SDK 54** - Ferramentas e APIs
- **TypeScript 5.9** - Type safety
- **NativeWind 4** - Tailwind CSS para React Native
- **Expo Router 6** - Navegação
- **React Query** - Gerenciamento de dados
- **Lucide React Native** - Ícones

### Backend
- **Node.js + Express** - Servidor
- **tRPC 11** - API type-safe
- **PostgreSQL/MySQL** - Banco de dados
- **Drizzle ORM** - Query builder
- **Zod** - Validação de schema
- **JWT** - Autenticação

### Infraestrutura
- **S3/Storage** - Armazenamento de mídia
- **OAuth Manus** - Autenticação
- **Docker** - Containerização (opcional)

## 📦 Instalação

```bash
# Clonar repositório
git clone <repo-url>
cd jpvano-x

# Instalar dependências
pnpm install

# Configurar banco de dados
pnpm db:push

# Iniciar servidor e app
pnpm dev
```

## 🔧 Configuração

### Variáveis de Ambiente

```env
# Backend
DATABASE_URL=mysql://user:password@localhost:3306/jpvano
NODE_ENV=development

# OAuth
OAUTH_CLIENT_ID=seu_client_id
OAUTH_CLIENT_SECRET=seu_client_secret

# Storage
AWS_ACCESS_KEY_ID=sua_key
AWS_SECRET_ACCESS_KEY=sua_secret
AWS_REGION=us-east-1
```

## 💰 Monetização (Preparada)

A plataforma está estruturada para suportar:

- **Anúncios segmentados** por país e interesse
- **Contas verificadas pagas** com badge especial
- **Conteúdo exclusivo** para assinantes
- **Impulsionamento de posts** com analytics
- **Marketplace de criadores** com comissão
- **Analytics avançado** para criadores profissionais

## 🔐 Segurança

- Senhas com hash bcrypt
- Tokens JWT com expiração
- Validação de entrada em cliente e servidor
- HTTPS obrigatório
- Controle de acesso por permissões
- Rate limiting na API
- Verificação em duas etapas (2FA)

## 📊 Performance

- Lazy loading de posts (pagination)
- Cache de imagens com Expo Image
- Compressão de vídeos antes do upload
- Índices de banco de dados otimizados
- CDN para distribuição de mídia
- Queries otimizadas com Drizzle

## 🧪 Testes

```bash
# Executar testes
pnpm test

# Testes com cobertura
pnpm test:coverage
```

## 📝 Documentação

- **design.md** - Guia de design e UX
- **server/README.md** - Documentação do backend
- **Código comentado** - Explicações inline

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT.

## 👨‍💻 Autor

Desenvolvido com ❤️ para criar uma rede social moderna e escalável.

## 🎯 Próximos Passos

- [ ] Implementar chamadas de voz e vídeo
- [ ] Adicionar IA para recomendações
- [ ] Sistema de pagamento integrado
- [ ] Análise de sentimento para moderação
- [ ] Suporte a múltiplos idiomas
- [ ] Aplicativo web (PWA)
- [ ] Aplicativo desktop (Electron)

---

**JPVano X** - A rede social do futuro, construída hoje.
