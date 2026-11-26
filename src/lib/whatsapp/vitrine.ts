import "server-only";

/**
 * Situação do WhatsApp automático para a vitrine (menu, Hoje, Mais e Fila):
 * - "conectado": já está saindo sozinho (não precisa vender nada);
 * - "ativar": pode usar (assinante ou cortesia), só falta conectar;
 * - "assinar": está no teste grátis, o automático é de quem assina.
 * Só lê o banco (sem chamar o servidor do WhatsApp), para caber em toda tela.
 */
import { prisma } from "@/lib/prisma";
import { whatsappAutomaticoLiberado, type AssinaturaCampos } from "@/lib/domain/subscription";

export type EstadoWhatsapp = "conectado" | "ativar" | "assinar";

export async function estadoWhatsapp(
  professional: AssinaturaCampos & { id: string },
): Promise<EstadoWhatsapp> {
  if (!whatsappAutomaticoLiberado(professional)) return "assinar";
  const conexao = await prisma.whatsAppConnection.findUnique({
    where: { professionalId: professional.id },
    select: { status: true },
  });
  return conexao?.status === "CONECTADO" ? "conectado" : "ativar";
}
