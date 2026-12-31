import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * Formulário da página de incorporadoras. Empresa e fase não têm campo próprio
 * no banco nem no CRM: se deixarem de entrar na `mensagem`, somem sem erro.
 */
vi.mock('@/app/(frontend)/_actions/submit-form', () => ({
  submitForm: vi.fn(async () => ({ ok: false, message: 'parou no teste' })),
}))
vi.mock('@/components/forms/Turnstile', () => ({
  Turnstile: ({ onToken }: { onToken: (token: string) => void }) => (
    <button onClick={() => onToken('token-de-teste')} type="button">
      turnstile
    </button>
  ),
}))

import { submitForm } from '@/app/(frontend)/_actions/submit-form'
import { PropostaForm } from '@/components/forms/PropostaForm'

// O jsdom não tem ResizeObserver; `useEnvioVisivelNoErro` o usa quando o envio dá erro.
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    disconnect() {}
  },
)

const preenche = (rotulo: RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(rotulo), { target: { value } })

function preencheObrigatorios() {
  preenche(/seu nome/i, 'Maria Souza')
  preenche(/whatsapp/i, '81999501388')
  preenche(/e-mail/i, 'maria@exemplo.com.br')
  preenche(/cidade do empreendimento/i, 'Recife e região')
  fireEvent.click(screen.getByRole('button', { name: /turnstile/i }))
}

async function envia() {
  const botao = screen.getByRole<HTMLButtonElement>('button', { name: /falar sobre/i })
  if (!botao.form) throw new Error('botão fora do formulário')
  fireEvent.submit(botao.form)
  await waitFor(() => expect(submitForm).toHaveBeenCalled())
  return vi.mocked(submitForm).mock.calls[0]
}

describe('PropostaForm — incorporadora', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    render(<PropostaForm compact withCityField tipo="Incorporadora" />)
  })

  it('fala em empreendimento e não pergunta o tipo', () => {
    expect(screen.queryByLabelText(/tipo de condomínio/i)).toBeNull()
    expect(screen.queryByLabelText(/nome do condomínio/i)).toBeNull()
    expect(screen.getByLabelText(/nome do empreendimento/i)).toBeTruthy()
  })

  it('envia o tipo, as unidades e leva empresa e fase na mensagem', async () => {
    preencheObrigatorios()
    preenche(/construtora ou incorporadora/i, 'Construtora Exemplo')
    preenche(/nome do empreendimento/i, 'Residencial Teste')
    preenche(/fase do empreendimento/i, 'Em obras')
    preenche(/número de unidades/i, '120')

    const [form, valores] = await envia()
    expect(form).toBe('proposta')
    expect(valores).toMatchObject({
      tipo: 'Incorporadora',
      nomeCondominio: 'Residencial Teste',
      cidade: 'Recife e região',
      unidades: 120,
      mensagem:
        'Construtora ou incorporadora: Construtora Exemplo\nFase do empreendimento: Em obras',
    })
  })

  it('envia só com os obrigatórios', async () => {
    preencheObrigatorios()
    const [, valores] = await envia()
    expect(valores).toMatchObject({ tipo: 'Incorporadora', mensagem: '' })
  })
})
