/**
 * Página de conversão para anúncios (Google e Meta). Ordem clássica:
 * promessa → dor → agitação (quanto custa) → solução → como funciona →
 * confiança → oferta com o cadastro na própria página → dúvidas.
 * Sem menu. O site principal (/) continua para quem chega pelo orgânico.
 * Pública (liberada no proxy) e fora do Google orgânico (noindex).
 */
import type { Metadata } from "next";
import Link from "next/link";
import { formatBRL } from "@/lib/money";
import { PLANS, TRIAL_DIAS, normalizeSellerCode } from "@/lib/domain/plans";
import { LashLogo } from "@/components/brand/logo";
import {
  IconCalendarX,
  IconCard,
  IconCheck,
  IconClock,
  IconLock,
  IconUsers,
  IconWhatsApp,
  IconX,
} from "@/components/ui/icons";
import { Celular, DUVIDAS_GERAIS, H2, Rotulo, SOMBRA } from "@/components/site/landing";
import { Revelar } from "@/components/site/revelar";
import { ComecarForm } from "@/app/comecar/comecar-form";

export const metadata: Metadata = {
  title: { absolute: "LashOS · Agenda e WhatsApp automático para lash designer" },
  description: `Confirmação com Pix do sinal, lembrete 24h antes e aviso de manutenção saindo do seu WhatsApp. Teste ${TRIAL_DIAS} dias grátis, sem cartão.`,
  robots: { index: false, follow: false },
};

/** Atendimento (mesma env do site): o botão só aparece quando o número existe. */
const WHATSAPP = (process.env.NEXT_PUBLIC_WHATSAPP_ATENDIMENTO ?? "").replace(/\D/g, "");
const linkDuvidas = WHATSAPP
  ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Oi! Vi o anúncio do LashOS e tenho uma dúvida.")}`
  : null;

const preco = formatBRL(PLANS.SOLO.priceCents);
const precoAntes = PLANS.SOLO.precoAntesCents ? formatBRL(PLANS.SOLO.precoAntesCents) : null;

/** A rotina que toda lash conhece (as mensagens são exemplos). */
const CAOS = [
  { h: "23:14", de: "Cliente nova", t: "Oi! Tem horário amanhã? 🙏" },
  { h: "23:31", de: "Bia", t: "Posso pagar o sinal só na hora?" },
  { h: "09:05", de: "Juliana", t: "Desculpa, esqueci! Dá pra remarcar?" },
  { h: "—", de: "Carla", t: "Sem notícias há 47 dias." },
];

const DORES = [
  {
    icone: IconUsers,
    t: "A manutenção vence e ela vai para outra lash.",
    s: "Passaram os dias, ninguém chamou. Quem mandou mensagem primeiro ficou com a cliente.",
  },
  {
    icone: IconClock,
    t: "Seu expediente acaba. O WhatsApp, não.",
    s: "23h e você ainda está mandando horário, valor e endereço. Uma cliente de cada vez.",
  },
  {
    icone: IconCalendarX,
    t: "A cliente esquece, e o horário dela vira prejuízo.",
    s: "Você recusou outra cliente por aquele horário. Ninguém lembrou na véspera, ela não veio, e a cadeira ficou vazia.",
  },
];

const CUSTOS = [
  { n: "R$ 720", t: "por mês com uma falta por semana", s: "num serviço de R$ 180" },
  { n: "R$ 600", t: "por mês com 4 clientes que não voltam", s: "numa manutenção de R$ 150" },
  { n: "40 h", t: "por mês respondendo WhatsApp", s: "2 horas por dia, 20 dias de trabalho" },
];

const SOLUCAO = [
  "Confirmação com o Pix do sinal logo depois de marcar",
  "Lembrete 24h antes, e ela confirma ali mesmo",
  "Cuidados pós-aplicação no dia do atendimento",
  "Aviso de manutenção quando chega a hora de voltar",
];

const PASSOS = [
  { n: "1", t: "Crie sua conta", s: "2 minutos, sem cartão. Cadastre seus serviços e horários." },
  { n: "2", t: "Coloque o link na bio", s: "A cliente escolhe o horário sozinha e já recebe o Pix do sinal." },
  { n: "3", t: "O app cuida das mensagens", s: "Confirmação, lembrete e manutenção saindo do seu WhatsApp." },
];

const CONFIANCA = [
  { icone: IconCard, t: "Pagamento pelo Mercado Pago" },
  { icone: IconLock, t: "Dados protegidos (LGPD)" },
  { icone: IconX, t: "Sem fidelidade: cancela no app" },
  { icone: IconWhatsApp, t: "Sai do seu número de sempre" },
];

const INCLUI = [
  "Agenda online com link para a bio",
  "WhatsApp automático (na assinatura)",
  "Pix do sinal na confirmação",
  "Clientes, ficha técnica e anamnese",
  "Financeiro, metas e relatórios",
];

const DUVIDAS = DUVIDAS_GERAIS.filter((d) =>
  ["Preciso trocar", "pode ser bloqueado", "teste grátis", "cancelar"].some((k) => d.p.includes(k)),
);

/** Logo do WhatsApp (verde oficial, balão branco) — indica a integração. */
function LogoWhatsApp({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-label="WhatsApp" role="img" className={className}>
      <circle cx="24" cy="24" r="24" fill="#25D366" />
      <path
        transform="translate(11 11) scale(1.0833)"
        fill="#fff"
        d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"
      />
    </svg>
  );
}

function BotaoCadastro({ claro = false, texto = `Testar ${TRIAL_DIAS} dias grátis` }: { claro?: boolean; texto?: string }) {
  return (
    <a
      href="#cadastro"
      className={`inline-flex h-14 items-center justify-center rounded-full px-8 text-[16px] font-semibold tracking-[-0.01em] transition-transform active:scale-[0.98] ${
        claro
          ? "bg-white text-[#2a2240] shadow-[0_10px_30px_-10px_rgb(207_198_234/0.6)] hover:bg-[#f4f1fb]"
          : "bg-[#2a2240] text-white hover:bg-[#3a3156]"
      }`}
    >
      {texto}
    </a>
  );
}

export default async function TesteGratisPage(props: PageProps<"/teste-gratis">) {
  const sp = await props.searchParams;
  const v = Array.isArray(sp.v) ? sp.v[0] : sp.v;
  const codigo = normalizeSellerCode(v) ?? "";

  return (
    <div className="bg-[#f6f5f9] pb-24 text-ink lg:pb-0">
      {/* ── 1. Promessa ── */}
      <section className="relative isolate overflow-hidden bg-[#1d1729] text-white">
        {/* eslint-disable-next-line @next/next/no-img-element -- foto estática já otimizada (webp) */}
        <img
          src="/login-bg.webp"
          alt=""
          aria-hidden
          fetchPriority="high"
          className="absolute inset-x-0 top-0 -z-20 h-[58svh] w-full object-cover object-[70%_center] lg:inset-y-0 lg:left-auto lg:right-0 lg:h-full lg:w-[64%] lg:object-[55%_center]"
        />
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(29_23_41/0.3)_0%,rgb(29_23_41/0.55)_32%,#1d1729_56%)] lg:bg-[linear-gradient(90deg,#1d1729_0%,#1d1729_36%,rgb(29_23_41/0.7)_50%,rgb(29_23_41/0.2)_72%,rgb(29_23_41/0.05)_100%)]"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[#2a2240]/25 mix-blend-multiply" />

        <div className="mx-auto max-w-6xl px-5 pt-6 sm:px-8">
          <LashLogo />
        </div>
        <div className="mx-auto flex min-h-[calc(100svh-70px)] max-w-6xl items-end px-5 pb-14 pt-[26svh] sm:px-8 lg:min-h-[660px] lg:items-center lg:pb-20 lg:pt-10">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[12.5px] font-semibold text-[#e4defa] ring-1 ring-white/15 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#cfc6ea]" />
              Feito para lash designers
            </span>
            <h1 className="mt-5 text-[36px] font-extrabold leading-[1.04] tracking-[-0.05em] text-balance sm:text-[52px] lg:text-[58px]">
              O app de agenda que envia as mensagens no seu <span className="text-[#25D366]">WhatsApp</span>{" "}
              <span className="text-[#cfc6ea]">
                e faz o <span className="whitespace-nowrap">follow-up</span> das suas{" "}
                <span className="whitespace-nowrap">
                  clientes.
                  <span className="relative ml-2.5 inline-block h-[0.9em] w-[0.9em] align-[-0.1em]">
                    <LogoWhatsApp className="h-full w-full drop-shadow-[0_6px_18px_rgb(37_211_102/0.45)]" />
                    {/* "ligado": o tick de conectado */}
                    <span className="absolute -bottom-[0.12em] -right-[0.14em] flex h-[0.46em] w-[0.46em] items-center justify-center rounded-full bg-white text-[#17703f] ring-[0.06em] ring-[#1d1729]">
                      <IconCheck className="h-[70%] w-[70%]" strokeWidth={3} />
                    </span>
                  </span>
                </span>
              </span>
            </h1>
            <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-white/75 sm:text-[18px]">
              Confirmação com Pix do sinal, lembrete na véspera e aviso de manutenção saindo sozinhos do seu número.
              Você só atende.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <BotaoCadastro claro />
              <a
                href="#como-funciona"
                className="inline-flex h-14 items-center justify-center rounded-full px-6 text-[15px] font-semibold text-white/85 ring-1 ring-white/20 hover:bg-white/10 hover:text-white"
              >
                Ver como funciona
              </a>
            </div>
            <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[13.5px] text-white/65">
              {[`${TRIAL_DIAS} dias grátis`, "Sem cartão", "Cancela quando quiser"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <IconCheck width={15} height={15} className="text-[#cfc6ea]" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── 2. Dor ── */}
      <section className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-2">
        <Revelar>
          <Rotulo>Você conhece essa rotina</Rotulo>
          <h2 className={`mt-3 ${H2}`}>Você atende o dia todo. E ainda trabalha à noite no WhatsApp.</h2>
          <ul className="mt-9 space-y-6">
            {DORES.map(({ icone: Icone, t, s }) => (
              <li key={t} className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#efedf5] text-[#2a2240]">
                  <Icone width={20} height={20} />
                </span>
                <span>
                  <span className="block text-[17px] font-bold tracking-[-0.02em]">{t}</span>
                  <span className="mt-0.5 block text-[15px] leading-relaxed text-ink-soft">{s}</span>
                </span>
              </li>
            ))}
          </ul>
        </Revelar>
        <Revelar atraso={120}>
          <div className={`mx-auto w-full max-w-[420px] rounded-[32px] bg-white p-4 sm:p-5 ${SOMBRA}`}>
            <p className="px-2 pb-3 pt-1 text-[12.5px] font-semibold uppercase tracking-[0.14em] text-ink-faint">
              Notificações · ontem à noite
            </p>
            <ul className="space-y-2.5">
              {CAOS.map((m) => (
                <li key={m.de} className="flex items-start gap-3 rounded-[20px] bg-[#f6f5f9] px-4 py-3.5">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#25d366]/15 text-[#128c4a]">
                    <IconWhatsApp width={18} height={18} />
                  </span>
                  <span className="min-w-0 grow">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="text-[14px] font-semibold">{m.de}</span>
                      <span className="text-[12px] tabular-nums text-ink-faint">{m.h}</span>
                    </span>
                    <span className="mt-0.5 block text-[14.5px] leading-snug text-ink-soft">{m.t}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Revelar>
      </section>

      {/* ── 3. Agitação: quanto isso custa ── */}
      <section className="bg-[#1d1729] text-white">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
          <Revelar className="mx-auto max-w-2xl text-center">
            <Rotulo escuro>O que isso custa</Rotulo>
            <h2 className={`mt-3 ${H2}`}>O dinheiro não escapa no atendimento. Escapa nas mensagens.</h2>
          </Revelar>
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {CUSTOS.map((c, i) => (
              <Revelar key={c.n} atraso={i * 100}>
                <div className="h-full rounded-[28px] bg-white/[0.06] p-7 ring-1 ring-white/10">
                  <p className="text-[48px] font-extrabold leading-none tracking-[-0.05em] text-[#cfc6ea]">{c.n}</p>
                  <p className="mt-4 text-[17px] font-semibold leading-snug">{c.t}</p>
                  <p className="mt-1 text-[14px] text-white/55">{c.s}</p>
                </div>
              </Revelar>
            ))}
          </div>
          <p className="mx-auto mt-8 max-w-xl text-center text-[13px] text-white/45">
            Contas de exemplo. Troque pelos seus valores: o tamanho do buraco costuma ser parecido.
          </p>
          <p className="mx-auto mt-10 max-w-2xl text-center text-[20px] font-semibold leading-snug tracking-[-0.02em] text-white/90 sm:text-[22px]">
            Não é falta de talento. É falta de tempo para cuidar de tudo sozinha.
          </p>
        </div>
      </section>

      {/* ── 4. Solução ── */}
      <section id="como-funciona" className="scroll-mt-4">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-2">
          <Revelar>
            <Rotulo>A solução</Rotulo>
            <h2 className={`mt-3 ${H2}`}>O LashOS manda as mensagens por você.</h2>
            <p className="mt-5 max-w-md text-[17px] leading-relaxed text-ink-soft">
              Enquanto você aplica, o seu WhatsApp confirma, lembra e chama de volta. Do seu número, uma mensagem por vez,
              com intervalo e um toque diferente em cada uma.
            </p>
            <ul className="mt-8 space-y-3.5 text-[16px]">
              {SOLUCAO.map((t) => (
                <li key={t} className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e4f4ea] text-[#17703f]">
                    <IconCheck width={14} height={14} />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </Revelar>
          <Revelar atraso={120}>
            <div className="mx-auto w-full max-w-[440px] rounded-[32px] bg-[#efeae2] p-5 shadow-[0_40px_90px_-40px_rgb(23_21_30/0.5)] sm:p-7">
              <p className="mx-auto mb-4 w-fit rounded-full bg-white/80 px-3 py-1 text-[12px] text-[#54656f]">Quinta-feira</p>
              <div className="rounded-[22px_22px_6px_22px] bg-[#d9fdd3] px-5 pb-3 pt-4 text-[15px] leading-[1.45] text-[#111b21] shadow-[0_1px_1px_rgb(0_0_0/0.08)]">
                <p>Oi, Ana! Passando para lembrar do seu horário amanhã 💗</p>
                <p className="mt-1">📅 18/12 às 14:00</p>
                <p>✨ Volume brasileiro</p>
                <p className="mt-1">Dica: venha sem maquiagem nos olhos. Até amanhã!</p>
                <p className="mt-1.5 text-right text-[11px] text-[#667781]">14:00 ✓✓</p>
              </div>
              <div className="mt-3 w-fit max-w-[80%] rounded-[22px_22px_22px_6px] bg-white px-5 pb-2.5 pt-3 text-[15px] text-[#111b21] shadow-[0_1px_1px_rgb(0_0_0/0.08)]">
                Tô lá! 💜
                <p className="text-right text-[11px] text-[#667781]">14:03</p>
              </div>
              <div className="mt-4 flex justify-end">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#e4f4ea] px-4 py-2 text-[13px] font-bold text-[#17703f]">
                  <span className="h-2 w-2 rounded-full bg-[#17703f]" /> Enviada sozinha pelo LashOS
                </span>
              </div>
            </div>
          </Revelar>
        </div>

        {/* O app por dentro */}
        <div className="overflow-hidden bg-white">
          <div className="mx-auto max-w-6xl px-5 pt-20 sm:px-8 sm:pt-24">
            <Revelar className="mx-auto max-w-2xl text-center">
              <h2 className={H2}>Seu dia inteiro numa tela só.</h2>
              <p className="mx-auto mt-4 max-w-xl text-[16px] leading-relaxed text-ink-soft">
                Quem vem hoje, quem precisa de mensagem e quem marcou sozinha pelo link. Abriu o app, já sabe o que fazer.
              </p>
            </Revelar>
            <div className="relative mx-auto mt-12 flex h-[460px] max-w-3xl justify-center sm:h-[580px]">
              <div aria-hidden className="pointer-events-none absolute inset-x-[-100vw] bottom-0 z-20 h-40 bg-[linear-gradient(180deg,transparent,#fff)]" />
              <Celular
                src="/landing/fila.webp"
                alt="Fila de mensagens com confirmações saindo sozinhas pelo WhatsApp"
                className="absolute left-1/2 top-12 hidden w-[250px] -translate-x-[125%] rotate-[-5deg] sm:block"
              />
              <Celular
                src="/landing/agendar.webp"
                alt="Página de agendamento online do estúdio"
                className="absolute left-1/2 top-12 hidden w-[250px] translate-x-[25%] rotate-[5deg] sm:block"
              />
              <Celular src="/landing/hoje.webp" alt="Tela inicial do LashOS com a agenda e a fila do dia" className="relative z-10 w-[250px] sm:w-[280px]" />
            </div>
          </div>
        </div>
      </section>

      {/* ── 5. Como funciona ── */}
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
        <Revelar className="mx-auto max-w-2xl text-center">
          <Rotulo>Como começar</Rotulo>
          <h2 className={`mt-3 ${H2}`}>Pronta em 3 passos.</h2>
        </Revelar>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {PASSOS.map((p, i) => (
            <Revelar key={p.n} atraso={i * 100}>
              <div className={`h-full rounded-[28px] bg-white p-7 ${SOMBRA}`}>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2a2240] text-[15px] font-bold text-white">{p.n}</span>
                <h3 className="mt-5 text-[20px] font-bold tracking-[-0.03em]">{p.t}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{p.s}</p>
              </div>
            </Revelar>
          ))}
        </div>

        {/* Confiança */}
        <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CONFIANCA.map(({ icone: Icone, t }) => (
            <li key={t} className="flex items-center gap-3 rounded-[18px] bg-[#efedf5] px-4 py-3.5 text-[14.5px] font-semibold text-[#2a2240]">
              <Icone width={18} height={18} className="shrink-0" />
              {t}
            </li>
          ))}
        </ul>
      </section>

      {/* ── 6. Oferta + cadastro ── */}
      <section id="cadastro" className="scroll-mt-4 bg-[#1d1729] text-white">
        <div className="mx-auto grid max-w-6xl items-start gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1fr_540px]">
          <Revelar>
            <Rotulo escuro>Preço de lançamento</Rotulo>
            <h2 className={`mt-3 ${H2}`}>Custa menos que uma manutenção.</h2>
            <p className="mt-5 max-w-md text-[17px] leading-relaxed text-white/70">
              Uma cliente que volta no prazo já paga o mês inteiro. Quem entra agora mantém o valor enquanto for assinante.
            </p>
            <div className="mt-8 rounded-[24px] bg-white/[0.06] p-6 ring-1 ring-white/10">
              <div className="flex flex-wrap items-baseline gap-x-3">
                {precoAntes ? <span className="text-[18px] text-white/45 line-through">{precoAntes}</span> : null}
                <span className="text-[44px] font-extrabold tracking-[-0.05em]">{preco}</span>
                <span className="text-[16px] text-white/60">/mês</span>
              </div>
              <p className="mt-1 text-[14px] text-[#cfc6ea]">Só depois dos {TRIAL_DIAS} dias grátis, e se você gostar.</p>
              <ul className="mt-5 grid gap-2.5 text-[15px] text-white/80">
                {INCLUI.map((t) => (
                  <li key={t} className="flex gap-2.5">
                    <IconCheck width={16} height={16} className="mt-0.5 shrink-0 text-[#cfc6ea]" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </Revelar>

          <div className="rounded-[26px] bg-surface p-5 text-ink shadow-[0_40px_90px_-30px_rgb(0_0_0/0.7)] sm:p-7">
            <h3 className="text-[24px] font-bold tracking-[-0.035em]">Crie sua conta grátis</h3>
            <p className="mb-5 mt-1 text-[14px] text-ink-soft">Leva 2 minutos. Sem cartão. Use com as suas clientes de verdade.</p>
            <ComecarForm planoInicial="SOLO" codigoInicial={codigo} />
          </div>
        </div>
      </section>

      {/* ── 7. Dúvidas ── */}
      <section className="mx-auto max-w-3xl px-5 py-20 sm:px-8">
        <h2 className={`text-center ${H2}`}>Dúvidas rápidas</h2>
        <div className="mt-10 space-y-3">
          {DUVIDAS.map((d) => (
            <details key={d.p} className={`group rounded-[20px] bg-white px-6 py-5 ${SOMBRA}`}>
              <summary className="cursor-pointer list-none text-[16px] font-semibold">{d.p}</summary>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{d.r}</p>
            </details>
          ))}
        </div>
        <div className="mt-12 text-center">
          <BotaoCadastro />
          <p className="mt-3 text-[13px] text-ink-soft">Sua próxima cliente perdida pode ser a última.</p>
        </div>
      </section>

      <footer className="border-t border-line px-5 py-8 text-center text-[13px] text-ink-soft">
        © 2026 LashOS ·{" "}
        <Link href="/termos" className="underline underline-offset-4">
          Termos
        </Link>{" "}
        ·{" "}
        <Link href="/privacidade" className="underline underline-offset-4">
          Privacidade
        </Link>
      </footer>

      {/* ── Dúvidas no WhatsApp (canto; no celular fica acima do botão fixo) ── */}
      {linkDuvidas ? (
        <a
          href={linkDuvidas}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Tirar dúvidas no WhatsApp"
          className="group fixed bottom-[92px] right-4 z-50 flex items-center gap-2 lg:bottom-6 lg:right-6"
        >
          <span className="hidden rounded-full bg-white px-4 py-2 text-[14px] font-semibold text-[#2a2240] shadow-[0_10px_30px_-12px_rgb(23_21_30/0.45)] ring-1 ring-line sm:block">
            Dúvidas? Fale com a gente
          </span>
          <LogoWhatsApp className="h-14 w-14 drop-shadow-[0_10px_24px_rgb(37_211_102/0.45)] transition-transform group-hover:scale-105" />
        </a>
      ) : null}

      {/* ── Botão fixo no celular ── */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden">
        <a
          href="#cadastro"
          className="flex w-full items-center justify-center rounded-full bg-[#2a2240] py-3.5 text-[16px] font-semibold text-white"
        >
          Testar {TRIAL_DIAS} dias grátis · sem cartão
        </a>
      </div>
    </div>
  );
}
