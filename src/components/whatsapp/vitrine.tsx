import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { IconCheck, IconChevronRight, IconWhatsApp } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/**
 * Vitrine do WhatsApp automático: uma conversa de exemplo mostrando as
 * mensagens saindo sozinhas. Aparece no Hoje, no Mais, na Fila e na tela de
 * WhatsApp de quem ainda não conectou (ou está no teste grátis).
 */
export type EstadoVitrine = "ativar" | "assinar";

type Bolha = { lado: "estudio" | "cliente"; texto: string; hora: string; rotulo?: string };

function bolhas(studioName: string): Bolha[] {
  return [
    {
      lado: "estudio",
      rotulo: "Confirmação",
      texto: `Oi, Ana! Aqui é do ${studioName} 💜 Seu horário está reservado: quinta às 14:00, Volume brasileiro. Para confirmar, é só mandar o sinal pelo Pix 👇`,
      hora: "09:12",
    },
    { lado: "cliente", texto: "Pix enviado! Confirmadíssimo 😍", hora: "09:20" },
    {
      lado: "estudio",
      rotulo: "Lembrete",
      texto: "Oi, Ana! Passando pra lembrar do seu horário amanhã às 14:00 ✨",
      hora: "Quarta",
    },
    {
      lado: "estudio",
      rotulo: "Manutenção",
      texto: "Ana, já faz 15 dias da sua aplicação. Bora deixar a manutenção agendada? 💜",
      hora: "15 dias depois",
    },
  ];
}

/** A conversa de exemplo. `curta` mostra só as duas primeiras mensagens. */
export function ConversaExemplo({ studioName, curta = false }: { studioName: string; curta?: boolean }) {
  const lista = bolhas(studioName);
  return (
    <div className="space-y-2 rounded-[18px] bg-surface-sunken p-3" aria-label="Exemplo de conversa com uma cliente">
      {(curta ? lista.slice(0, 2) : lista).map((b, i) => (
        <div key={i} className={cn("flex", b.lado === "estudio" ? "justify-end" : "justify-start")}>
          <div
            className={cn(
              "max-w-[86%] rounded-[16px] px-3 py-2 shadow-[0_1px_1px_rgb(23_21_30/0.06)]",
              b.lado === "estudio" ? "rounded-br-[6px] bg-success-soft" : "rounded-bl-[6px] bg-surface",
            )}
          >
            {b.rotulo ? (
              <span className="mb-0.5 block text-[10.5px] font-bold uppercase tracking-[0.06em] text-success">
                {b.rotulo} · saiu sozinha
              </span>
            ) : null}
            <span className="block text-[13px] leading-snug text-ink">{b.texto}</span>
            <span className="mt-0.5 flex items-center justify-end gap-1 text-[10.5px] text-ink-faint">
              {b.hora}
              {b.lado === "estudio" ? <IconCheck width={12} height={12} className="text-success" /> : null}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

const TITULO = "Seu WhatsApp trabalhando sozinho";
const TEXTO =
  "Confirmações, lembretes e avisos de manutenção saindo do seu número, no horário certo, sem você abrir o app.";

/** Cartão da tela Hoje (celular e PC): a vitrine com a conversa e o botão. */
export function WhatsappConviteCard({ estado, studioName }: { estado: EstadoVitrine; studioName: string }) {
  return (
    <Card className="overflow-hidden">
      <div className="p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
            <IconWhatsApp width={21} height={21} />
          </span>
          <div className="min-w-0">
            <p className="text-[15.5px] font-bold tracking-[-0.01em] text-ink">{TITULO}</p>
            <p className="mt-0.5 text-[13.5px] leading-snug text-ink-soft">{TEXTO}</p>
          </div>
        </div>
        <div className="mt-3.5">
          <ConversaExemplo studioName={studioName} curta />
        </div>
        <Link href="/config/whatsapp" className={buttonClasses("primary", "md", "mt-3.5 w-full")}>
          {estado === "ativar" ? "Conectar meu WhatsApp" : "Ver como funciona"}
        </Link>
      </div>
    </Card>
  );
}

/** Faixa curta (Fila): lembra que essas mensagens podem sair sozinhas. */
export function WhatsappConviteFaixa({ estado }: { estado: EstadoVitrine }) {
  return (
    <Link
      href="/config/whatsapp"
      className="mb-4 flex items-center gap-3 rounded-[18px] bg-success-soft px-3.5 py-3 transition-[filter] hover:brightness-[0.98]"
    >
      <IconWhatsApp width={20} height={20} className="shrink-0 text-success" />
      <span className="min-w-0 grow text-[13.5px] leading-snug text-ink">
        <span className="font-semibold">Quer que essas mensagens saiam sozinhas?</span>{" "}
        <span className="text-ink-soft">
          {estado === "ativar" ? "Conecte seu WhatsApp em 1 minuto." : "Veja como funciona o envio automático."}
        </span>
      </span>
      <IconChevronRight width={18} height={18} className="shrink-0 text-ink-soft" />
    </Link>
  );
}
