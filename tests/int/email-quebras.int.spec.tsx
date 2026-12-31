import { render } from '@react-email/render'
import { describe, expect, it } from 'vitest'
import ContactNotification from '@/emails/ContactNotification'

describe('e-mail interno do lead', () => {
  it('mantém empresa e fase das incorporadoras em linhas separadas', async () => {
    const html = await render(
      <ContactNotification
        formTitle="Proposta"
        fields={[{ label: 'Mensagem', value: 'Empresa: Exemplo\nFase: lançamento' }]}
      />,
    )
    expect(html).toMatch(/Empresa: Exemplo<br\/?>(<!-- -->)?Fase: lançamento/)
  })
})
