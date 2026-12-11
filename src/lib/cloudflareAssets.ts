/** Preserva o endereço do logo já usado nos e-mails, sem redirect de normalização. */
export function servirLogoEmail(
  request: Request,
  assets: { fetch(request: Request): Promise<Response> },
): Promise<Response> | undefined {
  if (request.method !== 'GET' && request.method !== 'HEAD') return
  const url = new URL(request.url)
  if (
    url.pathname !== '/email/semog-logo-claro@2x.png' &&
    url.pathname !== '/email/semog-logo-claro%402x.png'
  ) {
    return
  }
  // O binding aceita a grafia canônica sem redirecionar o consumidor do e-mail.
  url.pathname = '/email/semog-logo-claro%402x.png'
  return assets.fetch(new Request(url, request))
}
