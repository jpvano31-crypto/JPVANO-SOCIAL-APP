# Design JPVano X - Rede Social Mobile

## Visão Geral
JPVano X é uma rede social inspirada no Instagram, otimizada para Android, com foco em performance, escalabilidade e experiência do usuário em dispositivos móveis. O design segue as diretrizes de HIG (Human Interface Guidelines) do iOS adaptadas para Android.

## Orientação e Uso
- **Orientação:** Retrato (9:16) - principal
- **Uso:** Uma mão (thumb-friendly)
- **Tema:** Preto e branco com cores vibrantes nas imagens

---

## 📱 LISTA DE TELAS

### 1. **Splash Screen**
- Logo JPVano (animado)
- Carregamento inicial
- Verificação de autenticação

### 2. **Login**
- Email/Usuário
- Senha
- Botão "Entrar"
- Link "Criar conta"
- Validação em tempo real

### 3. **Cadastro**
- Nome completo
- Email
- Usuário (@username)
- Senha
- Confirmação de senha
- Botão "Criar conta"
- Validação de campos

### 4. **Feed Principal**
- Header com logo JPVano
- Aba de navegação (Feed, Explorar, Criar, Notificações, Perfil)
- Lista de posts (FlatList)
- Cada post mostra:
  - Avatar + nome do usuário
  - Foto/vídeo do post
  - Ações: curtir, comentar, compartilhar, salvar
  - Contador de curtidas
  - Legenda com hashtags
  - Comentários (preview)

### 5. **Criar Post**
- Seletor de tipo: Foto, Vídeo, Carrossel
- Upload de mídia
- Aplicação de filtros (Preto e Branco, Sépia, Vintage, etc.)
- Preview da imagem com filtro
- Campo de legenda
- Hashtags
- Marcação de pessoas
- Marcação de localização
- Botão "Postar"

### 6. **Stories**
- Visualização vertical de stories (24h)
- Indicador de progresso no topo
- Ações: reagir, responder, compartilhar
- Criação de novo story
- Upload de foto/vídeo

### 7. **Reels**
- Reprodução vertical de vídeos curtos
- Controles: play/pause, volume, fullscreen
- Ações: curtir, comentar, compartilhar, salvar
- Swipe para próximo reel
- Efeitos e filtros

### 8. **Perfil do Usuário**
- Avatar (foto de perfil)
- Nome e @username
- Bio
- Contadores: posts, seguidores, seguindo
- Botões: Editar perfil, Compartilhar, Mais opções
- Grid de posts
- Abas: Posts, Reels, Salvos, Marcados

### 9. **Editar Perfil**
- Upload de foto de perfil (limite 100MB)
- Nome
- Bio
- Link na bio
- Categoria de perfil (Pessoal, Criador, Empresa)
- Privacidade (Público/Privado)
- Salvar alterações

### 10. **Comentários**
- Lista de comentários do post
- Campo para novo comentário
- Ações: curtir comentário, responder, denunciar
- Comentários fixados

### 11. **Explorar**
- Grid de posts populares
- Pesquisa por:
  - Pessoas
  - Hashtags
  - Localizações
  - Áudios
- Conteúdo recomendado por país
- Tendências locais

### 12. **Mensagens Diretas (DM)**
- Lista de conversas
- Chat privado com outro usuário
- Envio de mensagens
- Envio de fotos/vídeos
- Reações com emoji
- Mensagens temporárias
- Modo silencioso

### 13. **Notificações**
- Curtidas
- Comentários
- Novos seguidores
- Mensagens
- Atividades de contas seguidas

### 14. **Aba JPVano AI (Bot)**
- Chat com assistente de IA
- Sugestões de conteúdo
- Assistente de hashtags
- Recomendador de posts
- Moderação básica

### 15. **Configurações**
- Tema (Claro/Escuro)
- Privacidade e segurança
- Notificações
- Bloqueados
- Denúncias
- Sobre
- Sair

### 16. **Perfil Profissional/Criador**
- Insights (visualizações, alcance, engajamento)
- Estatísticas de Reels, Stories, Posts
- Botão de contato (WhatsApp, Email, Telefone)
- Promoção de posts
- Parcerias pagas

---

## 🎨 PALETA DE CORES

| Elemento | Cor |
|----------|-----|
| Primária | #0A7EA4 (Azul) |
| Fundo | #FFFFFF (Branco) / #151718 (Preto - Dark) |
| Texto | #11181C (Preto) / #ECEDEE (Branco - Dark) |
| Secundária | #687076 (Cinza) |
| Superfície | #F5F5F5 (Cinza claro) / #1E2022 (Cinza escuro - Dark) |
| Sucesso | #22C55E (Verde) |
| Aviso | #F59E0B (Laranja) |
| Erro | #EF4444 (Vermelho) |
| Borda | #E5E7EB (Cinza) / #334155 (Cinza - Dark) |

---

## 🔄 FLUXOS PRINCIPAIS

### Fluxo de Autenticação
1. Usuário abre app → Splash Screen
2. Verifica se está logado (AsyncStorage/SecureStore)
3. Se não logado → Tela de Login/Cadastro
4. Se logado → Feed Principal

### Fluxo de Publicação
1. Usuário toca em "Criar" → Tela de Criar Post
2. Seleciona tipo de mídia (Foto/Vídeo/Carrossel)
3. Aplica filtros (opcional)
4. Adiciona legenda, hashtags, marcações
5. Toca "Postar" → Salva no banco de dados
6. Retorna ao Feed

### Fluxo de Interação
1. Usuário vê post no feed
2. Toca em curtir → Contador aumenta
3. Toca em comentar → Abre tela de comentários
4. Toca em compartilhar → Abre opções de compartilhamento
5. Toca em salvar → Salva no perfil

### Fluxo de Mensagens
1. Usuário toca em ícone de mensagens
2. Vê lista de conversas
3. Toca em conversa → Abre chat
4. Digita mensagem → Envia
5. Mensagem aparece em tempo real

### Fluxo de Seguir
1. Usuário vê perfil de outro usuário
2. Toca em "Seguir"
3. Passa a ver posts desse usuário no feed
4. Pode deixar de seguir a qualquer momento

---

## 📊 ESTRUTURA DE DADOS SIMPLIFICADA

### Usuário
- ID único
- Nome
- Email
- @username
- Senha (hash)
- Bio
- Foto de perfil
- País
- Idioma
- Fuso horário
- Tipo de conta (Pessoal/Criador/Empresa)
- Privacidade (Público/Privado)
- Data de criação
- Verificado (boolean)

### Post
- ID único
- Usuário (ID)
- Tipo (Foto/Vídeo/Carrossel)
- Mídia (URL)
- Legenda
- Hashtags
- Localização
- País de origem
- Curtidas (contador)
- Comentários (contador)
- Compartilhamentos (contador)
- Data de criação
- Editado (boolean)
- Arquivado (boolean)

### Story
- ID único
- Usuário (ID)
- Mídia (foto/vídeo)
- Criado em
- Expira em (24h depois)
- Visualizações

### Reel
- ID único
- Usuário (ID)
- Vídeo (URL)
- Duração (até 90s ou 3min)
- Legenda
- Curtidas
- Comentários
- Compartilhamentos
- Data de criação

### Comentário
- ID único
- Post (ID)
- Usuário (ID)
- Texto
- Curtidas
- Respostas
- Data de criação

### Mensagem (DM)
- ID único
- Remetente (ID)
- Destinatário (ID)
- Conteúdo (texto/mídia)
- Lida (boolean)
- Data de envio
- Temporária (boolean)

### Seguidores
- ID único
- Seguidor (ID do usuário que segue)
- Seguindo (ID do usuário sendo seguido)
- Data de seguimento

### Curtida
- ID único
- Usuário (ID)
- Post/Comentário/Story (ID)
- Tipo (Post/Comentário/Story)
- Data

### Notificação
- ID único
- Usuário (ID)
- Tipo (Curtida/Comentário/Seguidor/Mensagem)
- Relacionado a (ID do post/usuário)
- Lida (boolean)
- Data

### Hashtag
- ID único
- Texto
- Contador de posts
- Tendência (boolean)
- País

### Palavra-chave
- ID único
- Texto
- Categoria
- Relacionado a posts

---

## ⚡ PERFORMANCE E ESCALABILIDADE

- **Lazy loading** de posts no feed (pagination)
- **Cache** de imagens com expo-image
- **Compressão** de vídeos antes do upload
- **Índices** de banco de dados para buscas rápidas
- **CDN** para distribuição de mídia
- **Rate limiting** para API
- **Validação** de entrada em cliente e servidor

---

## 🔐 SEGURANÇA

- Senhas com hash (bcrypt)
- Tokens JWT para autenticação
- Validação de entrada (sanitização)
- HTTPS obrigatório
- Controle de acesso por permissões
- Bloqueio de contas suspeitas
- Verificação em duas etapas (2FA)

---

## 📈 MONETIZAÇÃO (Preparada)

- Estrutura para anúncios segmentados por país
- Sistema de contas verificadas pagas
- Conteúdo exclusivo para assinantes
- Impulsionamento de posts
- Marketplace de criadores
- Analytics avançado para criadores

---

## 🎯 PRÓXIMAS ETAPAS

1. Criar estrutura de banco de dados
2. Implementar autenticação
3. Desenvolver telas principais
4. Integrar upload de mídia
5. Implementar feed inteligente
6. Adicionar sistema de mensagens
7. Integrar IA (JPVano AI)
8. Testar e otimizar performance
