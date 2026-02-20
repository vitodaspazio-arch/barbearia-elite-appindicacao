# Dashboard de Gestão de Campanha de Indicação - TODO

## Estrutura de Banco de Dados
- [x] Criar tabela de clientes com campos completos
- [x] Criar tabela de indicações vinculando indicador e indicado
- [x] Criar tabela de histórico de pontuação
- [x] Criar tabela de adesões ao Clube

## Sistema de Pontuação
- [x] Implementar lógica de +10 pontos ao criar indicação
- [x] Implementar lógica de +10 pontos extras ao registrar adesão ao Clube
- [x] Criar função de cálculo automático de pontos totais

## Funcionalidades de Cadastro
- [x] Formulário de cadastro de novo cliente com validação
- [x] Formulário de registro de nova indicação
- [x] Sistema de registro de adesão ao Clube

## Dashboard e Visualizações
- [x] Card de métricas gerais (total de indicações, conversões, taxa de conversão)
- [x] Ranking Top 3 indicadores com cards destacados
- [x] Painel de consulta de pontos individuais
- [x] Extrato detalhado por cliente com histórico completo

## Interface e Design
- [x] Implementar tema cinematográfico com gradiente azul-petróleo e laranja queimado
- [x] Criar layout em duas colunas (verde para cadastros, azul/laranja para ações)
- [x] Estilizar botões grandes e coloridos para facilitar interação
- [x] Aplicar sombras suaves e efeitos de profundidade
- [x] Implementar sistema de notificações visuais com feedback de sucesso

## tRPC Procedures
- [x] Procedures para CRUD de clientes
- [x] Procedures para CRUD de indicações
- [x] Procedures para registro de adesão ao Clube
- [x] Procedures para consulta de pontos e ranking
- [x] Procedures para extrato detalhado

## Testes
- [x] Testes unitários para sistema de pontuação
- [x] Testes de integração para fluxo completo de indicação
- [x] Testes de validação de formulários

## Personalização e Limpeza
- [x] Limpar todos os dados de teste do banco de dados
- [x] Adicionar logo da Spazio no dashboard
- [x] Copiar logo para pasta public do projeto

## Ajustes Visuais
- [x] Aumentar tamanho da logo da Spazio no dashboard

## Ajustes de Layout
- [x] Alinhar logo ao topo com o texto "Central de Comando"

## Sistema de Login Próprio
- [x] Adicionar campo de senha na tabela de usuários
- [x] Criar tela de login personalizada com logo da Spazio
- [x] Implementar autenticação com email e senha
- [x] Criar sistema de hash de senha seguro
- [x] Remover todas as referências à Manus da interface
- [x] Criar procedure de login
- [x] Criar procedure de registro de usuário
- [x] Atualizar contexto de autenticação para usar login próprio

## Configuração de Acesso
- [x] Configurar redirecionamento automático para /login quando não autenticado

## Correções
- [x] Adicionar senha para usuário OAuth existente
- [x] Permitir acesso de usuários que já estão autenticados via OAuth

## Correção de Redirecionamento
- [x] Corrigir redirecionamento após login bem-sucedido para o dashboard

## Melhorias de Usabilidade
- [x] Substituir dropdown de seleção de cliente por campo de busca com autocomplete
- [x] Adicionar funcionalidade para remover/estornar pontos de lançamentos errados
- [x] Implementar componente Combobox do shadcn/ui para busca de clientes

## Novas Funcionalidades de Visualização
- [x] Tornar card "Total de Indicações" clicável para abrir modal com lista completa
- [x] Mostrar todas as indicações com nome do indicado e indicador
- [x] Tornar card "Conversões para o Clube" clicável para abrir modal com lista de conversões
- [x] Mostrar novos membros do clube e quem os indicou
- [x] Adicionar filtro por período (hoje, últimos 7 dias, últimos 30 dias, personalizado)
- [x] Aplicar filtro de data em todas as visualizações (indicações, conversões, ranking)

## Correção de Bug de Login
- [x] Corrigir problema de redirecionamento após login bem-sucedido (voltando para tela de login)

## Melhorias de Atualização e Comunicação
- [x] Atualizar lista de Total de Indicações após exclusão de ponto
- [x] Atualizar lista de Conversões após exclusão de indicação convertida
- [x] Adicionar botão WhatsApp no painel de consulta de pontos
- [x] Gerar mensagem automática com pontos atuais e posição no ranking
- [x] Integrar com WhatsApp Web para envio direto

## Melhorias Visuais da Logo
- [x] Aumentar significativamente o tamanho da logo
- [x] Aplicar efeito de brilho pulsante (luminoso neon)
- [x] Deixar o branco mais acessado com efeito de luz
- [x] Adicionar texto "SISTEMA DE INDICAÇÕES" abaixo da logo

## Ajuste de Cor da Logo
- [x] Aplicar filtros CSS para transformar logo em branco puro intenso

## Correção de Botões de Ações
- [x] Corrigir aparência dos botões "Registrar Adesão ao Clube" e "Consultar Pontos"
- [x] Garantir cores corretas (azul/laranja) e visibilidade de ícones e textos

## Correções da Tela de Login
- [x] Corrigir botão "Entrar" que está aparecendo branco
- [x] Aplicar efeito de brilho branco na logo da tela de login (igual ao dashboard)

## Campo de Barbeiro Responsável
- [x] Adicionar campo "Barbeiro" na tabela de clientes
- [x] Criar menu suspenso com opções: Hierro, Cauê, Ariel, Leandro
- [x] Adicionar campo no formulário de cadastro de novo cliente
- [x] Atualizar procedure de criação de cliente para salvar barbeiro

## Investigação de Erro de Login
- [ ] Verificar logs do servidor para identificar erro de autenticação
- [ ] Testar credenciais no banco de dados
- [ ] Verificar se token JWT está sendo gerado corretamente
- [ ] Corrigir problema identificado sem alterar estrutura

## Lista de Indicados com WhatsApp
- [x] Criar nova seção "Lista de Indicados" no dashboard
- [x] Exibir todos os clientes que foram indicados (amigos)
- [x] Mostrar nome do indicado, telefone e quem indicou
- [x] Adicionar botão WhatsApp ao lado de cada indicado
- [x] Gerar mensagem automática mencionando quem indicou e convidando para conhecer a barbearia

## Melhorias Pendentes

### Filtro de Data Avançado
- [x] Adicionar componente Calendar do shadcn/ui
- [x] Criar opção de período personalizado com data inicial e final
- [x] Implementar Popover com calendário interativo

### Botão Marcar como Contatado
- [x] Adicionar campo contactedAt na tabela referrals
- [x] Criar procedure markAsContacted no backend
- [x] Adicionar botão "Marcar como Contatado" na lista de indicados
- [x] Mudar visual do card quando já foi contatado
- [x] Adicionar mutation no frontend para marcar como contatado

### Correções Solicitadas
- [x] Alterar mensagem do WhatsApp para incluir nome "Victor" ao invés de "Meu nome é da Barbearia"
- [x] Corrigir problema de cadastro: permitir que clientes que foram indicados possam ser cadastrados como "Novo Cliente" para fazer suas próprias indicações

### Novas Funcionalidades Solicitadas
- [x] Adicionar campo de observações (contactNotes) na tabela referrals
- [x] Modificar botão "Marcar como Contatado" para abrir modal com campo de texto para observações
- [x] Salvar observações junto com data de contato
- [x] Exibir observações nos cards de indicados já contatados
- [x] Criar filtro por barbeiro no dashboard
- [x] Adicionar dropdown de seleção de barbeiro (Todos, Hierro, Cauê, Ariel, Leandro)
- [x] Filtrar clientes, indicações e ranking por barbeiro selecionado
- [x] Manter filtro de período funcionando junto com filtro de barbeiro

### Novas Funcionalidades Solicitadas (23/01/2026)
- [x] Adicionar calendário suspenso no filtro de período dos clientes (igual ao filtro de indicações)
- [x] Criar página de Gestão de Clientes listando todos os clientes cadastrados
- [x] Implementar funcionalidade de editar perfil do cliente (nome, email, telefone, barbeiro)
- [x] Adicionar campo de observações no registro de contato (já implementado anteriormente)
- [x] Criar visualização filtrada por barbeiro para acompanhamento individual (já implementado anteriormente)

### Limpeza de Dados e Ajustes (23/01/2026)
- [x] Remover todos os dados com "teste" no nome ou email
- [x] Tornar campo email opcional no schema da tabela clients
- [x] Tornar campo email opcional no schema da tabela referrals
- [x] Atualizar formulário de cadastro de cliente (email opcional)
- [x] Atualizar formulário de cadastro de indicação (email opcional)
- [x] Atualizar validações do backend (procedures tRPC)

### Modificações no Sistema de Login (24/01/2026)
- [x] Criar tabela `commercial_leads` no banco de dados para armazenar leads de interesse
- [x] Criar procedure tRPC `leads.create` para receber dados de leads
- [x] Remover opção de "Criar Conta" da tela de login
- [x] Adicionar link "Tenho Interesse" na tela de login
- [x] Criar modal/formulário de interesse comercial com campos: nome, email, telefone, nome da barbearia
- [x] Criar painel administrativo para visualizar leads recebidos
- [x] Botão de WhatsApp para contato direto com leads
- [x] Sistema de atualização de status (Pendente, Contatado, Convertido, Rejeitado)

### Correção de Erro no Cadastro de Clientes (24/01/2026)
- [x] Investigar erro no cadastro de clientes
- [x] Identificar causa raiz do problema (verificação de email null com WHERE =)
- [x] Corrigir erro sem alterar estrutura existente (mudou para verificar por telefone)
- [x] Testar cadastro de cliente com sucesso

### Correção de Validação de Email (30/01/2026)
- [x] Remover validação obrigatória de formato de email quando campo está vazio
- [x] Ajustar schema Zod para aceitar email vazio ou null (usando .or(z.literal("")))
- [x] Testar cadastro de cliente sem email

### Importação em Massa de Indicações via Excel (30/01/2026)
- [x] Instalar biblioteca xlsx para processar arquivos Excel
- [x] Criar procedure tRPC para receber e processar arquivo Excel
- [x] Validar dados: nome e telefone obrigatórios, email opcional
- [x] Criar interface de upload com botão "Importar Indicações"
- [x] Implementar preview dos dados antes de confirmar
- [x] Processar indicações em lote com feedback de progresso
- [x] Exibir relatório de sucesso/erro após importação

### Sistema de Conversão em Visita (30/01/2026)
- [x] Adicionar campo `convertedToVisit` (boolean) na tabela referrals
- [x] Adicionar campo `convertedToVisitAt` (timestamp) na tabela referrals
- [x] Criar procedure `referrals.markAsVisited` para marcar indicado como visitou
- [x] Atualizar sistema de pontos: visita = 10 pontos, clube = 20 pontos
- [x] Adicionar botão "Marcar como Visitou" na lista de indicados
- [x] Adicionar métrica "Conversões em Visita" no dashboard
- [x] Atualizar taxa de conversão para mostrar ambas as métricas
- [ ] Criar testes unitários para conversão em visita

### Novas Funcionalidades Solicitadas (30/01/2026)
- [x] Criar botão "Baixar Modelo" no modal de importação Excel
- [x] Gerar arquivo Excel template com colunas: Nome, Telefone, Email (opcional)
- [x] Adicionar instruções de preenchimento no template Excel
- [x] Implementar validação de telefone brasileiro (DDD + número) no preview
- [x] Destacar telefones inválidos em vermelho durante preview
- [x] Criar botão "Enviar para Todos" no card de cada cliente do ranking
- [x] Implementar abertura automática de múltiplas abas WhatsApp com mensagem pré-preenchida
- [x] Adicionar delay de 1s entre cada aba para evitar bloqueio do navegador
- [x] Exibir contador de indicados pendentes no botão

### Disparo em Massa no Modal de Gerenciar Clientes (20/02/2026)
- [x] Adicionar botão "Enviar para Todos os Indicados" no modal de Gerenciar Clientes
- [x] Implementar mesma lógica de disparo em massa do ranking
- [x] Filtrar apenas indicados que ainda não foram contatados
- [x] Exibir contador de indicados pendentes no botão

### Sistema de Cópia de Lista para WhatsApp (20/02/2026)
- [x] Substituir botão de abertura múltipla de abas por botão "Copiar Lista para WhatsApp"
- [x] Gerar texto formatado com todos os números e mensagens dos indicados
- [x] Implementar função de copiar para área de transferência
- [x] Adicionar feedback visual de "Copiado com sucesso"
- [x] Aplicar tanto no ranking quanto no modal de Gerenciar Clientes
