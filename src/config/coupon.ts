/**
 * ARQUIVO: coupon.ts
 *
 * O QUE FAZ:
 *   Define a configuracao do cupom de desconto exibido na home page.
 *   Contem o codigo do cupom e a data de validade. Depois dela, a secao some da
 *   home no proximo build; um codigo novo com data futura a traz de volta.
 *
 * USADO EM:
 *   - Coupon.astro (componente que renderiza o banner de cupom na home)
 *
 * CONCEITO ASTRO:
 *   Dados estaticos de build time. Ao alterar o cupom aqui, basta
 *   rebuildar o site para que a nova informacao apareca em producao.
 *   Nenhum JavaScript e enviado ao cliente — o valor e injetado no HTML
 *   durante a geracao estatica (SSG).
 */
export interface CouponConfig {
  code: string;
  expiresAt: Date;
}

export const HOME_COUPON: CouponConfig = {
  code: 'JUN2026',
  expiresAt: new Date('2026-06-08T21:14:00-03:00'),
};

export function isCouponActive(
  { expiresAt }: CouponConfig,
  now = new Date(),
): boolean {
  return now < expiresAt;
}

/** "Expira em 08/06/2026 às 21h14", in São Paulo time. */
export function getCouponExpiryLabel({ expiresAt }: CouponConfig): string {
  const timeZone = 'America/Sao_Paulo';
  const date = expiresAt.toLocaleDateString('pt-BR', { timeZone });
  const time = expiresAt
    .toLocaleTimeString('pt-BR', { timeZone, timeStyle: 'short' })
    .replace(':', 'h');

  return `Expira em ${date} às ${time}`;
}
