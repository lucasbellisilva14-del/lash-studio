/**
 * Planos do LashOS: SOLO (uma lash) e EMPRESA (estúdio com equipe).
 * O preço fica congelado em Professional.planPriceCents (o admin pode calibrar).
 */

/**
 * Preço de lançamento (dez/2026): o Solo sai por R$ 29,90 em vez de R$ 49,90.
 * Quem entra agora fica com o valor congelado (planPriceCents). Para encerrar,
 * volte priceCents para 4990 e precoAntesCents para null.
 */
export const PLANS = {
  SOLO: { label: "Lash solo", priceCents: 2990, precoAntesCents: 4990 as number | null, descricao: "Para quem atende sozinha" },
  EMPRESA: { label: "Empresa", priceCents: 12000, precoAntesCents: null as number | null, descricao: "Estúdio com equipe e comissões" },
} as const;

export type PlanKey = keyof typeof PLANS;

export const TRIAL_DIAS = 7;

export function isPlanKey(value: unknown): value is PlanKey {
  return value === "SOLO" || value === "EMPRESA";
}

/** Código da vendedora: letras e números, sem espaços, em maiúsculas (3 a 16). */
export function normalizeSellerCode(raw: unknown): string | null {
  const code = String(raw ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
  return code.length >= 3 && code.length <= 16 ? code : null;
}

/**
 * Prospecção ativa: quem se cadastra com o código de uma destas vendedoras
 * testa SEM cartão. O teste aparece na faixa do topo e, quando termina, a
 * conta vai para a tela de assinatura (cartão com cobrança na hora).
 * Para liberar outra vendedora, acrescente o código dela aqui.
 */
export const CODIGOS_SEM_CARTAO: readonly string[] = ["CATARINA"];

export function codigoSemCartao(codigo: string | null | undefined): boolean {
  return Boolean(codigo) && CODIGOS_SEM_CARTAO.includes(String(codigo).toUpperCase());
}

/**
 * Cartão no cadastro pelo site: DESLIGADO. Todo mundo entra direto no teste
 * e só coloca o cartão em /assinatura (no fim do teste, cobrança na hora).
 * Para voltar a pedir o cartão antes de entrar, mude para true.
 */
export const CARTAO_NO_CADASTRO: boolean = false;

/**
 * Com CARTAO_NO_CADASTRO ligado, a conta criada no site (tráfego, perfil)
 * precisa salvar o cartão antes de entrar no app. Conta de prospecção
 * (signupSource PROSPECCAO) nunca precisa.
 */
export function precisaCadastrarCartao(p: {
  signupSource: string;
  subscriptionStatus: string;
}): boolean {
  return CARTAO_NO_CADASTRO && p.signupSource === "SITE" && p.subscriptionStatus === "TRIAL";
}

/**
 * Black LashOS: quem assina até o fim da campanha paga o 1º mês com desconto.
 * A assinatura nasce com o valor do 1º mês e, depois da 1ª cobrança aprovada,
 * o webhook volta ao preço cheio (Professional.promoPrimeiroMes).
 */
export const PROMO = {
  /** Desligada: ligar quando a campanha for aprovada. */
  ativa: false,
  nome: "Black LashOS",
  descontoPct: 50,
  /** 30/11/2026 23:59 em Brasília. */
  fim: new Date("2026-12-01T02:59:59Z"),
} as const;

export function promoAtiva(now = new Date()): boolean {
  return PROMO.ativa && now.getTime() <= PROMO.fim.getTime();
}

export function precoPrimeiroMes(priceCents: number): number {
  return Math.round((priceCents * (100 - PROMO.descontoPct)) / 100);
}
