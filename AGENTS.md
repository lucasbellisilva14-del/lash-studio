<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# LashOS — convenções do projeto

Web app de gestão para lash designers autônomas no Brasil. **Tudo em pt-BR** (textos, datas dd/mm/aaaa, moeda R$). **Mobile-first radical**: a profissional usa no celular entre uma cliente e outra — telas de uma coluna, toques grandes, largura max-w-lg (o shell já limita).

## Notas Next 16 (essencial)

- `params`/`searchParams`/`cookies()`/`headers()` são **Promises** — sempre `await`.
- Tipos globais `PageProps<'/rota'>`, `LayoutProps`, `RouteContext` já existem (typegen). Ex.: `export default async function Page(props: PageProps<'/clientes/[id]'>) { const { id } = await props.params; ... }`
- Server Actions: `"use server"`, revalidação com `revalidatePath(...)`.
- `middleware` virou `proxy` (já existe em `src/proxy.ts` — não mexer).
- Antes de usar API do Next que você não tem certeza, confira `node_modules/next/dist/docs/`.

## Stack e contratos (JÁ EXISTEM — use, não recrie)

- **Sessão**: `requireProfessional()` / `requireProfessionalId()` de `@/lib/session` em TODA página e server action. **Multi-tenant: toda consulta Prisma filtra por `professionalId`. Sem exceção.**
- **Banco**: `prisma` de `@/lib/prisma`. Schema em `prisma/schema.prisma` (sem enums nativos — vocabulários em `@/lib/constants`; dinheiro em **centavos Int**; mapping/curvaturas como string JSON/CSV).
- **Dinheiro**: `formatBRL`, `parseBRL`, `applyFee` de `@/lib/money`.
- **Datas**: helpers de `@/lib/dates` (`formatDate`, `formatTime`, `formatDateLong`, `localDayKey`, `dayKeyToUtcStart`, `localToUtc`, `diffLocalDays`...). Armazenar UTC, exibir no fuso `professional.timezone`. Nunca formatar data manualmente.
- **Telefone**: `normalizePhone`, `isValidPhone`, `formatPhone`, `waLink` de `@/lib/phone`.
- **Constantes/labels pt-BR**: `@/lib/constants` (SERVICE_CATEGORIES, APPOINTMENT_STATUSES, CLIENT_STATUSES, TECHNIQUES, CURVATURES, THICKNESSES, PAYMENT_METHODS, TEMPLATE_KINDS, parseMapping...).
- **Regras de negócio**: `@/lib/domain/*` — `validateSlot`/`freeSlotsForDay` (scheduling), `checkMaintenanceWindow` (maintenance), `computeDeposit` (deposit), `computeClientCycle` (client-status), `getLastLashAppointment`/`getClientCycle` (cycle), `buildMessageQueue` (queue), `renderTemplate`/`TEMPLATE_VARIABLES` (templates).
- **Providers**: `getStorageProvider()`/`newStorageKey()` (`@/lib/providers/storage`; fotos servidas via `/api/uploads/<chave>`) e `getMessageProvider()` (`@/lib/providers/message`).

## UI kit (`@/components/ui/*`) — design premium, tons neutros

- `Button` (variant: primary/secondary/ghost/danger/danger-soft; size sm/md/lg), `Card`/`CardBody`, `Field`/`Label`/`Input`/`Select`/`Textarea`, `Badge`/`ClientStatusBadge`/`AppointmentStatusBadge`, `Sheet` (modal inferior mobile), `PageHeader`, `EmptyState`, `Fab`, ícones em `icons.tsx` (adicione novos ícones lá se precisar, mesmo estilo).
- Tokens Tailwind: `bg-background`, `bg-surface`, `bg-surface-sunken`, `text-ink`, `text-ink-soft`, `text-ink-faint`, `border-line`, `bg-accent`, `text-accent`, `bg-accent-soft`, `text-accent-strong`, `danger/warning/success` (+ variantes `-soft`), fonte display `font-display` (títulos). NADA de cores hard-coded, nada de rosa infantilizado.
- Formulários em `Sheet` ou página própria; sempre `useActionState` + server action; estados de carregando/erro em pt-BR.

## Rotas canônicas (para links entre módulos)

- `/` Meu dia · `/agenda` (aceita `?dia=yyyy-MM-dd` e `?novo=1&cliente=<id>`) · `/clientes`, `/clientes/[id]`, `/clientes/[id]/anamnese` · `/atendimentos/[appointmentId]` ficha técnica · `/mensagens` fila do dia (aceita `?cliente=<id>` p/ avulsa), `/mensagens/templates` · `/servicos` · `/config` (sub: perfil, horarios, politicas, taxas, notificacoes) · `/financeiro` · `/estoque` · `/relatorios` · **Público (sem login, liberado no proxy):** `/agendar/[slug]` (slug = Professional.slug).

## Fase 2 — libs e contratos novos

- **Pix**: `buildPixPayload`/`normalizePixKey` de `@/lib/pix` geram o copia-e-cola EMV (com CRC16). A fila já injeta `{{pix_copia_cola}}` quando há sinal + chave Pix.
- **Imagens**: `processPhoto` de `@/lib/images` (sharp) → WebP + miniatura; `Photo.thumbKey` guarda a thumb. Exibir listas com `thumbKey ?? storageKey`.
- **Push**: `web-push` instalado; env `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `CRON_SECRET`; modelo `PushSubscription` no schema; o `public/sw.js` já exibe push recebido (event `push` + `notificationclick`).
- **Sinal no financeiro**: "Sinal recebido" (agenda) cria `Transaction` RECEITA kind `SINAL`; a ficha técnica cobra por padrão o **restante** (preço − sinal pago) como kind `ATENDIMENTO`. Somar receitas = SINAL + ATENDIMENTO, nunca duplicar.
- **Estoque**: `Product.usagePerService` (consumo médio por atendimento) para baixa automática.
- **Reversão**: `reverterStatus` (agenda) desfaz FALTOU/CANCELADO(_TARDE) corrigindo contadores.

## Contratos entre módulos

- Agenda ao marcar **concluído**: muda status e redireciona para `/atendimentos/[id]` — quem cria a `Transaction` de receita é a ficha técnica (na seção de pagamento). Marcar **faltou** incrementa `client.noShowCount`; cancelar fora da janela (`cancellationWindowHours`) vira `CANCELADO_TARDE` e incrementa `lateCancelCount`.
- Alerta de contraindicação: se `client.anamnesisForm?.hasContraindication`, exibir alerta vermelho ao agendar e no topo da ficha/perfil.
- Fotos: chave `newStorageKey(professionalId, "fotos", contentType)`, gravar `Photo` no banco, exibir com `<img src={"/api/uploads/" + storageKey}>`.
- Mensagem enviada = criar `MessageLog` (kind, clientId, appointmentId?, templateId?, body, refDate, status ENVIADA, sentAt).

## Equipe (multi-profissional) — contratos

O estúdio (`Professional`) pode ter funcionárias (`TeamMember`) com **login próprio**. Em todo o app, **`memberId` nulo = a dona**.

- **Quem está logada**: `requireViewer()` → `{ professionalId, memberId, isOwner, name }`. `requireProfessionalId()`/`requireProfessional()` continuam devolvendo o **estúdio** (para a dona e para a equipe) — multi-tenant intacto.
- **Só da dona**: páginas e server actions de configurações, equipe, serviços, estoque, despesas/metas, relatórios do estúdio, conquistas, ferramentas, modelos de mensagem, lista de espera, exportação e assinatura chamam `requireOwner()` (funcionária volta para `/`). O calendário (`/config/calendario`) é de cada uma: a dona assina o estúdio inteiro, a funcionária só os horários dela (`TeamMember.calendarToken`).
- **Escopos** (`@/lib/team`, server): `appointmentScope(viewer)` (funcionária só vê os agendamentos dela), `clientScope(viewer)` (as clientes que cadastrou ou com quem tem/teve horário), `canActOnAppointment(viewer, appt)`, `blockScopeFor(memberId)`, `getTeam(professionalId)` (dona primeiro + equipe ativa), `hasTeam`, `commissionSnapshot(team, memberId)`, `isEmailTaken`, `newToken`/`hashToken`/`INVITE_TTL_MS`.
- **Tipos e regras puras** (`@/lib/team-shared`, serve no client): `TeamPro`, `OWNER_KEY` ("dona"), `ALL_KEY` ("todas"), `OWNER_COLOR`, `TEAM_COLORS`, `proLabel` ("Você" para quem está logada), `firstName`, `initials`, `parseProFilter` (filtro `?prof=` nas URLs).
- **Schema**: `TeamMember` (convite, senha, cor, `commissionPct`, `bookableOnline`, `active`), `Appointment.memberId` + `commissionPct` (congelado ao criar ou trocar de profissional — use `commissionSnapshot`), `ScheduleBlock.memberId` + `allTeam` (estúdio inteiro), `Client.createdByMemberId`, `MessageLog.sentByMemberId` (quem registrou o envio), `Professional.ownerBookable`.
- **Agenda por profissional**: conflito e buffer valem **por profissional** — passe a `validateSlot`/`freeSlotsForDay` só os agendamentos daquela `memberId` e os bloqueios de `blockScopeFor(memberId)`. O horário de funcionamento é o do estúdio.
- **Financeiro por profissional**: a receita de uma profissional vem das transações com `appointment: { is: { memberId } }`. A comissão é `netCents × appointment.commissionPct / 100`. Receitas sem agendamento e despesas são do estúdio e só aparecem em "Estúdio todo".
- **Sem equipe nada muda**: se `hasTeam` é falso, nenhuma tela mostra seletor, filtro ou nome de profissional.
- **Rotas**: `/config/equipe` (dona), `/convite/[token]` (pública: a funcionária cria a senha), `/sair` (encerra a sessão; `requireViewer` manda para cá quem foi desativada), `/agenda?prof=<todas|dona|memberId>` (filtro da dona), `/agendar/[slug]?com=<dona|memberId>` (link público já com a profissional escolhida), `/financeiro?aba=<visao|lancamentos|comissoes>&prof=…`.

## Planos, cadastro e vendedoras — contratos

- **Planos** (`@/lib/domain/plans`): `PLANS.SOLO` (R$ 49,90) e `PLANS.EMPRESA` (R$ 120); `Professional.plan`, preço congelado em `planPriceCents`; `TRIAL_DIAS = 7`. Ao criar a 1ª funcionária, `subirParaEmpresa()` (`@/lib/domain/accounts`) troca o plano e, com assinatura no MP, `atualizarValorAssinatura()` muda o valor da próxima cobrança.
- **Criação de conta**: sempre por `criarEstudio()` (`@/lib/domain/accounts`) — admin (`signupSource: "ADMIN"`) e cadastro público `/comecar` (`"SITE"`, `?v=CODIGO` da vendedora → `sellerCode`, `?plano=solo|empresa`, `termsAcceptedAt`).
- **Cartão no cadastro**: DESLIGADO (`CARTAO_NO_CADASTRO = false` em `@/lib/domain/plans`). Toda conta do `/comecar` entra direto em `TRIAL` de 7 dias, sem checkout; no fim, `acessoBloqueado` manda para `/assinatura` (cobrança na hora). Com a constante em `true`, volta o fluxo antigo: conta `SITE` em `TRIAL` vai para `/assinatura?cartao=1` e o checkout usa `start_date` = fim do teste.
- **WhatsApp automático só para assinante**: `whatsappAutomaticoLiberado()` (`@/lib/domain/subscription`) = `ATIVA` ou `CORTESIA`. Em `TRIAL`, `/config/whatsapp` mostra o convite para assinar, as actions recusam e o worker não envia; a Fila manual continua.
- **Prospecção sem cartão**: cadastro com o código de uma vendedora de `CODIGOS_SEM_CARTAO` (`@/lib/domain/plans`, hoje `CATARINA`) nasce `signupSource: "PROSPECCAO"`: entra direto, em `TRIAL` de 7 dias, sem checkout. A faixa do topo conta os dias; no fim, `acessoBloqueado` manda para `/assinatura`, onde o cartão é cobrado na hora (sem `start_date`). Tráfego, perfil e indicação entre lashes continuam com cartão no cadastro.
- **Páginas públicas**: `/comecar`, `/termos`, `/privacidade` (liberadas no proxy).

## Regras de trabalho

- Não modifique arquivos compartilhados (`src/lib/**`, `src/components/ui/**` exceto `icons.tsx`, layouts, proxy, schema) — se faltar algo, crie no SEU módulo em `src/components/<modulo>/` ou relate no resultado final.
- Não rode `git`, não rode `npm run dev`, não mexa no banco além de leitura (o seed já existe). Valide com `npx next typegen && npx tsc --noEmit` ao terminar.
- Componentes client (`"use client"`) só onde precisa de interação; páginas são server components que buscam dados.

## WhatsApp conectado (envio automático) — contratos

- **Servidor**: Evolution API v2 (Railway, Baileys). Envs `EVOLUTION_API_URL`, `EVOLUTION_API_KEY` (chave global). Cliente em `@/lib/whatsapp/evolution` (server-only): uma instância por estúdio, `nomeDaInstancia(professionalId)` = `lashos-<id>`. O LashOS só ENVIA: a instância nasce sem ler mensagens nem histórico, e o servidor não guarda conversas.
- **Banco**: `WhatsAppConnection` (1 por estúdio: `status` DESCONECTADO | CONECTANDO | CONECTADO, `autoSend`, `autoKinds` CSV, `dailyLimit`, ritmo em `nextSendAt`, contador `sentDay`/`sentToday`, queda em `closedSince`/`dropNotifiedAt`). `MessageLog.auto` = saiu sozinha.
- **Status extras do MessageLog** (só do automático): `ENVIANDO` (registrado antes do envio; se a chamada cair, fica e o automático não repete) e `SEM_WHATSAPP` (número sem WhatsApp; volta a tentar se o telefone da cliente mudar). Toda contagem e a Fila olham só `ENVIADA`/`DESCARTADA` — mantenha assim.
- **Regras puras** em `@/lib/whatsapp/tipos`: `TIPOS_AUTOMATICOS` (confirmação, lembrete 24h, pós, remarcar, manutenção, retorno e, opcional e desligado por padrão, resgate de 45 dias — aniversário e resgate de 60/90 dias nunca saem sozinhos), janelas de horário, `LIMITES_DIARIOS`. Variação anti-bloqueio em `@/lib/whatsapp/variacao` (saudação/coração + spintax `{a|b}` nos modelos, intervalo 12–20 s, "digitando...").
- **Worker**: `GET /api/cron/whatsapp` (Bearer `CRON_SECRET`), chamado a cada minuto por pinger externo (cron-job.org). Saúde (fechada por 3 min = caiu → DESCONECTADO + push uma vez, de dia) → envio por estúdio. Local: `WHATSAPP_IGNORAR_JANELA=1` ignora o horário comercial fora de produção.
- **Tela**: `/config/whatsapp` (só a dona): código de 8 letras (mesmo celular) ou QR code, opções do automático, teste para o próprio número. A Fila mostra "Sai sozinha" / "sem WhatsApp" e "pelo LashOS" em Feitas hoje. O antigo `autoSendMessages` (Professional) não é mais usado.

## Indique e ganhe — contratos

- **Código**: `Professional.referralCode` (único, criado ao abrir `/indicar` por `garantirCodigoIndicacao`). O link que ela compartilha é o curto `https://www.lashos.com.br/i/CODIGO` (rota pública que redireciona para `/comecar?v=CODIGO`): o mesmo campo "Código de indicação" serve para vendedora e para indicação. No cadastro, `acharIndicadora(codigo)` decide: achou estúdio → `referredById` (e `sellerCode` fica nulo); senão é código de vendedora.
- **Crédito**: quando uma mensalidade da indicada é paga (`sincronizarAssinatura`, evento `authorized_payment` pago), `creditarIndicacao()` cria `ReferralCredit` PENDENTE para a indicadora (um por indicada: `referredId` único) e manda push. Valor = mensalidade da indicadora.
- **Devolução**: manual por enquanto. O admin devolve a mensalidade no Mercado Pago e marca "Devolvido" em `/admin` (`APLICADO`). Nenhum código devolve dinheiro sozinho.
- **Telas**: `/indicar` (só a dona, link em Mais) e a seção "Indicações" do `/admin`.
