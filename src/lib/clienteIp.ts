import 'server-only'
import { headers } from 'next/headers'

/**
 * No Worker, usa `cf-connecting-ip`, sobrescrito pela Cloudflare. O primeiro
 * `x-forwarded-for` pode ter sido fornecido pelo visitante nesse runtime.
 * Na Vercel mantém `x-forwarded-for`, normalizado pela plataforma.
 * `undefined` se ausente (ex.: `next dev` sem proxy na frente) — quem chama
 * cai pro fallback `'anon'` do rate limit.
 *
 * Vive fora de `submit-form.ts` porque módulo `'use server'` só pode exportar
 * Server Action, e esta função também serve às actions da 2ª via.
 */
export async function clienteIp(): Promise<string | undefined> {
  const headerList = await headers()
  if (process.env.CLOUDFLARE_WORKERS === 'true') {
    return headerList.get('cf-connecting-ip')?.trim() || undefined
  }
  const forwardedFor = headerList.get('x-forwarded-for')
  if (!forwardedFor) return undefined
  return forwardedFor.split(',')[0]?.trim() || undefined
}
