/** A Vercel fazia esse redirect no domínio; o Worker precisa preservá-lo. */
export function redirecionarApex(request: Request): Response | undefined {
  const destino = new URL(request.url)
  if (destino.hostname !== 'semog.com.br') return undefined
  destino.protocol = 'https:'
  destino.host = 'www.semog.com.br'
  return Response.redirect(destino, 308)
}
