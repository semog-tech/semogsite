'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import * as Sentry from '@sentry/nextjs'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { submitForm } from '@/app/(frontend)/_actions/submit-form'
import { FalhaDeEnvio } from '@/components/forms/FalhaDeEnvio'
import { Field } from '@/components/forms/Field'
import { PhoneField } from '@/components/forms/PhoneField'
import { PropostaRecebida } from '@/components/forms/PropostaRecebida'
import { Turnstile } from '@/components/forms/Turnstile'
import { useEnvioVisivelNoErro } from '@/components/forms/useEnvioVisivelNoErro'
import { Button } from '@/components/ui/Button'
import { cidadeDaLanding } from '@/lib/cidadeDaLanding'
import { type PropostaInput, type PropostaValues, propostaSchema } from '@/lib/form-schemas'
import type { SubmitFormResult } from '@/lib/forms'
import { registrarLeadGerado } from '@/lib/medicaoLead'
import { lerOrigemDoNavegador } from '@/lib/origemDoNavegador'
import type { VarianteTesteFormulario } from '@/lib/testeFormulario'

/**
 * Opções de `tipo`/`cargo`/`cidade` — copiadas de propósito de
 * `src/seed/forms.ts` (`propostaData.fields`) e dos enums de
 * `src/lib/form-schemas.ts` (`propostaSchema`). Aqui `label === value` em
 * todas (diferente do `assunto` de Contato), então cada array serve tanto
 * pro rótulo exibido quanto pro valor submetido. Se o seed mudar as opções,
 * atualizar aqui também (mesmo aviso já documentado nos dois arquivos).
 */
const TIPO_OPTIONS: { label: string; value: PropostaValues['tipo'] }[] = [
  { label: 'Condomínio residencial', value: 'Condomínio residencial' },
  { label: 'Condomínio comercial', value: 'Condomínio comercial' },
  { label: 'Associação', value: 'Associação' },
  { label: 'Incorporadora', value: 'Incorporadora' },
]

/** Fase do empreendimento, só na versão para incorporadoras. Segue dentro da `mensagem`. */
const FASE_OPTIONS = [
  'Em projeto',
  'Em lançamento',
  'Em obras',
  'Perto da entrega',
  'Já entregue',
].map((fase) => ({ label: fase, value: fase }))

const CARGO_OPTIONS: { label: string; value: NonNullable<PropostaValues['cargo']> }[] = [
  { label: 'Síndico(a)', value: 'Síndico(a)' },
  { label: 'Conselheiro(a)', value: 'Conselheiro(a)' },
  { label: 'Morador(a)', value: 'Morador(a)' },
  { label: 'Incorporador(a) / Construtora', value: 'Incorporador(a) / Construtora' },
  { label: 'Outro', value: 'Outro' },
]

const CIDADE_OPTIONS: { label: string; value: PropostaValues['cidade'] }[] = [
  { label: 'Recife e região', value: 'Recife e região' },
  { label: 'João Pessoa e região', value: 'João Pessoa e região' },
  { label: 'Campina Grande e região', value: 'Campina Grande e região' },
  { label: 'Belém e região', value: 'Belém e região' },
  { label: 'Outra cidade', value: 'Outra cidade' },
]

type Status = 'idle' | 'success' | 'error'

/**
 * Formulário "Proposta" (form id=2, `src/seed/forms.ts`): mesmo padrão do
 * `ContactForm` (RHF + `propostaSchema` + Turnstile + `submitForm` Server
 * Action) — ver comentário lá pro fluxo de erro completo. `tipo` e `cidade` são
 * selects obrigatórios; `cargo` é opcional e por isso usa `setValueAs` pra
 * converter o `''` do placeholder em `undefined` — o enum do Zod rejeitaria a
 * string vazia antes de o `.optional()` fazer sentido. Nos obrigatórios isso
 * não muda nada: `z.enum(OPÇÕES, 'mensagem')` devolve a mesma mensagem para
 * `''`, `undefined` e valor fora da lista (conferido no Zod 4). `unidades` fica
 * com o
 * `register` padrão (sem `valueAsNumber`) porque `propostaSchema` já faz
 * `preprocess` + `z.coerce.number()` em cima da string bruta do input —
 * por isso `useForm` usa os três generics (`PropostaInput` pro estado bruto
 * dos campos, `PropostaValues` pro valor que chega em `handleSubmit`, já
 * validado/coagido pelo `zodResolver`; ver `PropostaInput` em
 * `form-schemas.ts` pro motivo).
 *
 * Campo `cargo` ("Seu papel") some quando `tipo === 'Incorporadora'`: perguntar
 * o papel de alguém que já disse ser incorporadora é redundante. `watch('tipo')`
 * decide a exibição e `setValue('cargo', undefined)` limpa o valor ao esconder,
 * pra nenhum resquício ser submetido caso o usuário troque de tipo depois de já
 * ter selecionado um cargo. `cargo` já é opcional em `propostaSchema`, então
 * esconder o campo não quebra validação nenhuma.
 */
export function PropostaForm({
  compact = false,
  withCityField = false,
  cidade,
  campanha,
  testeFormulario,
  temaTurnstile = 'dark',
  tipo,
}: {
  compact?: boolean
  withCityField?: boolean
  /**
   * Cidade já conhecida por quem renderiza — as landings de unidade passam a
   * sua (`CityLanding`). Quando vem, o campo não é perguntado: vai num hidden
   * preenchido.
   *
   * Entra pelos `defaultValues` do RHF, e não por um efeito: o valor existe no
   * estado do formulário desde a primeira renderização no cliente, em vez de
   * depender de um `useEffect` que lê a URL depois da hidratação. (No HTML do
   * servidor o `<input hidden>` sai sem `value` — quem o preenche é o React ao
   * montar. Isso não abre buraco: o formulário inteiro depende de JS para
   * enviar, então não existe cenário em que ele seja submetido antes disso.)
   */
  cidade?: PropostaValues['cidade']
  /**
   * Campanha de origem (ex.: a landing de Black Friday). Vai como texto da
   * `mensagem`, num hidden da variante compacta, para o lead chegar ao CRM e ao
   * e-mail da equipe já dizendo de que oferta veio — a atribuição por cookie
   * guarda só o primeiro toque, que pode ser outra página.
   */
  campanha?: string
  /**
   * Braço do teste A/B das landings de cidade em que este formulário aparece
   * (ver `PropostaFormAb`). Vai junto com o envio, para `cms.leads.data`, e no
   * `generate_lead`. Fora do teste fica ausente.
   */
  testeFormulario?: VarianteTesteFormulario
  /** `light` quando o formulário vive em fundo claro (fecho da home). */
  temaTurnstile?: 'light' | 'dark'
  /**
   * `Incorporadora` na variante compacta troca o formulário pelo da página de
   * incorporadoras: fala em empreendimento e não pergunta o tipo.
   */
  tipo?: PropostaValues['tipo']
} = {}) {
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    watch,
    control,
    formState: { errors, isSubmitting },
  } = useForm<PropostaInput, unknown, PropostaValues>({
    resolver: zodResolver(propostaSchema),
    mode: 'onTouched',
    defaultValues: {
      nome: '',
      nomeCondominio: '',
      email: '',
      telefone: '',
      mensagem: campanha ? `Campanha: ${campanha}` : '',
      cidade,
      tipo,
    },
  })

  const isIncorporadora = watch('tipo') === 'Incorporadora'

  // Sempre que vira Incorporadora, limpa o `cargo` (RHF mantém o valor de um
  // campo desmontado por padrão — sem isso, um cargo escolhido antes de trocar
  // pra Incorporadora ficaria retido e seria submetido mesmo com o campo oculto).
  useEffect(() => {
    if (isIncorporadora) {
      setValue('cargo', undefined)
    }
  }, [isIncorporadora, setValue])

  // Pré-seleciona a cidade pelo slug quando o form está embutido numa página de
  // unidade e ninguém passou `cidade` — é o caso do bloco de proposta dentro de
  // uma landing. Quando a prop vem (as landings de cidade), ela já entrou nos
  // `defaultValues` e este efeito não tem o que fazer. Na /proposta genérica
  // nenhum slug casa e o campo fica no placeholder, agora obrigatório.
  useEffect(() => {
    if (cidade) return
    const cidadeDoSlug = cidadeDaLanding(window.location.pathname)?.cidade
    if (cidadeDoSlug) setValue('cidade', cidadeDoSlug)
  }, [cidade, setValue])

  // Empresa e fase não têm campo próprio no banco nem no CRM: vão como texto na
  // `mensagem`, que já chega aos dois e ao e-mail da equipe.
  const [empresa, setEmpresa] = useState('')
  const [fase, setFase] = useState('')

  const [token, setToken] = useState<string | null>(null)
  const [turnstileKey, setTurnstileKey] = useState(0)
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState<ReactNode>(null)

  // Na variante compacta (hero das landings) o botão de envio termina abaixo da
  // dobra em 1366x768 e o aviso de erro o empurra ainda mais — ver o docblock
  // do hook.
  const formRef = useRef<HTMLFormElement>(null)
  useEnvioVisivelNoErro(status, turnstileKey, formRef)

  const onSubmit = handleSubmit(async (values) => {
    if (!token) {
      setStatus('error')
      setMessage('Aguarde a verificação de segurança concluir antes de enviar.')
      return
    }

    const mensagem = [
      values.mensagem,
      empresa.trim() && `Construtora ou incorporadora: ${empresa.trim()}`,
      fase && `Fase do empreendimento: ${fase}`,
    ]
      .filter(Boolean)
      .join('\n')
    const dados = { ...values, mensagem }

    let result: SubmitFormResult
    try {
      result = await submitForm(
        'proposta',
        testeFormulario ? { ...dados, testeFormulario } : dados,
        token,
        lerOrigemDoNavegador(),
      )
    } catch (err) {
      // Mesmo par de `global-error.tsx`: console + Sentry. O `console.error`
      // não é redundante — o Sentry só sai do no-op quando
      // `NEXT_PUBLIC_SENTRY_DSN` existe (ver `instrumentation-client.ts`), e
      // até lá o console é o único rastro da submissão perdida.
      console.error('[PropostaForm] submitForm falhou:', err)
      Sentry.captureException(err, { tags: { form: 'proposta' } })
      setStatus('error')
      setToken(null)
      setTurnstileKey((key) => key + 1)
      setMessage(<FalhaDeEnvio />)
      return
    }

    if (result.ok) {
      // Conversão de lead → GA4 `generate_lead`. Marcar como evento-chave no GA4
      // e importar como conversão no Google Ads (o Consent Mode cuida do gating).
      registrarLeadGerado(
        'proposta',
        testeFormulario ? { teste_formulario: testeFormulario } : undefined,
      )
      setStatus('success')
      setMessage(result.message ?? 'Solicitação recebida!')
      return
    }

    setStatus('error')
    setToken(null)
    setTurnstileKey((key) => key + 1)

    if (result.errors) {
      for (const [field, fieldMessage] of Object.entries(result.errors)) {
        setError(field as keyof PropostaInput, { type: 'server', message: fieldMessage })
      }
    }
    setMessage(result.message ?? 'Não foi possível enviar. Confira os campos e tente novamente.')
  })

  if (status === 'success') {
    return <PropostaRecebida titulo={message} />
  }

  if (compact && tipo === 'Incorporadora') {
    return (
      <form ref={formRef} onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <input type="hidden" {...register('tipo')} />
        <Field
          permitirCapturaRd
          label="Seu nome"
          required
          autoComplete="name"
          placeholder="Como devemos te chamar"
          error={errors.nome?.message}
          {...register('nome')}
        />
        <Field
          permitirCapturaRd
          label="Construtora ou incorporadora"
          name="empresa"
          autoComplete="organization"
          maxLength={120}
          placeholder="Nome da empresa"
          value={empresa}
          onChange={(e) => setEmpresa(e.currentTarget.value)}
        />
        <PhoneField
          permitirCapturaRd
          control={control}
          name="telefone"
          label="WhatsApp"
          required
          error={errors.telefone?.message}
        />
        <Field
          permitirCapturaRd
          label="E-mail"
          type="email"
          required
          autoComplete="email"
          placeholder="voce@empresa.com.br"
          error={errors.email?.message}
          {...register('email')}
        />
        <Field
          permitirCapturaRd
          label="Nome do empreendimento"
          placeholder="Se já tiver"
          error={errors.nomeCondominio?.message}
          {...register('nomeCondominio')}
        />
        <Field
          permitirCapturaRd
          as="select"
          label="Cidade do empreendimento"
          required
          placeholder="Selecione"
          options={CIDADE_OPTIONS}
          error={errors.cidade && 'Selecione a cidade do empreendimento.'}
          {...register('cidade')}
        />
        <Field
          permitirCapturaRd
          as="select"
          label="Fase do empreendimento"
          name="fase"
          placeholder="Selecione"
          options={FASE_OPTIONS}
          value={fase}
          onChange={(e) => setFase(e.currentTarget.value)}
        />
        <Field
          permitirCapturaRd
          label="Número de unidades"
          type="number"
          min={1}
          step={1}
          placeholder="Ex.: 120"
          error={errors.unidades?.message}
          {...register('unidades')}
        />
        <Turnstile
          key={turnstileKey}
          onToken={setToken}
          theme={temaTurnstile}
          className="min-h-[65px]"
        />
        {status === 'error' && message && (
          <p role="alert" className="m-0 text-[0.9rem] text-[#F2A6B4]">
            {message}
          </p>
        )}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={isSubmitting}
          withArrow
          className="w-full justify-center"
        >
          {isSubmitting ? 'Enviando…' : 'Falar sobre o empreendimento'}
        </Button>
      </form>
    )
  }

  // Variante COMPACTA (hero das landings de cidade): menos atrito = mais
  // conversão (ver análise SEO/Ads). `cidade` vai num hidden, preenchida pelo
  // useEffect de slug acima; o resto (cargo/unidades/mensagem, opcionais) some.
  if (compact) {
    return (
      <form ref={formRef} onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        {/*
          `cidade` é obrigatória. Ela só fica escondida quando já sabemos qual é
          — ou seja, quando quem renderiza passou a prop (as landings de
          unidade). Nas demais páginas (home, por exemplo) não há cidade
          conhecida e o campo é perguntado, com as opções prontas.

          A condição é `cidade`, e não `withCityField`: um campo OBRIGATÓRIO que
          o usuário não enxerga e não tem como preencher é um formulário que
          recusa o envio sem dizer por quê. Assim, uma página nova que esqueça
          de passar a cidade mostra o select em vez de travar em silêncio.
        */}
        {campanha && <input type="hidden" {...register('mensagem')} />}
        {cidade && !withCityField ? (
          <input type="hidden" {...register('cidade')} />
        ) : (
          <Field
            permitirCapturaRd
            as="select"
            label="Cidade do condomínio"
            required
            placeholder="Selecione"
            options={CIDADE_OPTIONS}
            error={errors.cidade?.message}
            {...register('cidade')}
          />
        )}
        <Field
          permitirCapturaRd
          label="Seu nome"
          required
          autoComplete="name"
          placeholder="Como devemos te chamar"
          error={errors.nome?.message}
          {...register('nome')}
        />
        <Field
          permitirCapturaRd
          label="Nome do condomínio"
          placeholder="Ex.: Ed. Atlântico (opcional)"
          error={errors.nomeCondominio?.message}
          {...register('nomeCondominio')}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <PhoneField
            permitirCapturaRd
            control={control}
            name="telefone"
            label="WhatsApp"
            required
            error={errors.telefone?.message}
          />
          <Field
            permitirCapturaRd
            as="select"
            label="Tipo de condomínio"
            required
            placeholder="Selecione"
            options={TIPO_OPTIONS}
            error={errors.tipo?.message}
            {...register('tipo', { setValueAs: (value) => (value === '' ? undefined : value) })}
          />
        </div>
        <Field
          permitirCapturaRd
          label="E-mail"
          type="email"
          required
          autoComplete="email"
          placeholder="voce@exemplo.com.br"
          error={errors.email?.message}
          {...register('email')}
        />
        <Turnstile
          key={turnstileKey}
          onToken={setToken}
          theme={temaTurnstile}
          className="min-h-[65px]"
        />
        {status === 'error' && message && (
          <p role="alert" className="m-0 text-[0.9rem] text-[#F2A6B4]">
            {message}
          </p>
        )}
        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={isSubmitting}
          withArrow
          className="w-full justify-center"
        >
          {isSubmitting ? 'Enviando…' : 'Quero minha proposta'}
        </Button>
      </form>
    )
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <Field
        permitirCapturaRd
        as="select"
        label="O que você representa?"
        required
        placeholder="Selecione uma opção"
        options={TIPO_OPTIONS}
        error={errors.tipo?.message}
        {...register('tipo', { setValueAs: (value) => (value === '' ? undefined : value) })}
      />
      <div className={`grid grid-cols-1 gap-5 ${isIncorporadora ? '' : 'sm:grid-cols-2'}`}>
        <Field
          permitirCapturaRd
          label="Seu nome"
          required
          autoComplete="name"
          placeholder="Como devemos te chamar"
          error={errors.nome?.message}
          {...register('nome')}
        />
        {!isIncorporadora && (
          <Field
            permitirCapturaRd
            as="select"
            label="Seu papel"
            placeholder="Selecione uma opção (opcional)"
            options={CARGO_OPTIONS}
            error={errors.cargo?.message}
            {...register('cargo', { setValueAs: (value) => (value === '' ? undefined : value) })}
          />
        )}
      </div>
      <Field
        permitirCapturaRd
        label="Nome do condomínio"
        hint="Opcional — se ainda não tiver um nome definido, pode deixar em branco"
        autoComplete="off"
        placeholder="Ex.: Residencial Jardins do Atlântico"
        error={errors.nomeCondominio?.message}
        {...register('nomeCondominio')}
      />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field
          permitirCapturaRd
          label="E-mail"
          type="email"
          required
          autoComplete="email"
          placeholder="voce@exemplo.com.br"
          error={errors.email?.message}
          {...register('email')}
        />
        <PhoneField
          permitirCapturaRd
          control={control}
          name="telefone"
          label="WhatsApp"
          required
          error={errors.telefone?.message}
        />
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field
          permitirCapturaRd
          as="select"
          label="Cidade do condomínio"
          required
          placeholder="Selecione uma opção"
          options={CIDADE_OPTIONS}
          error={errors.cidade?.message}
          {...register('cidade')}
        />
        <Field
          permitirCapturaRd
          label="Número de unidades"
          type="number"
          min={1}
          step={1}
          placeholder="Ex.: 40 (opcional)"
          error={errors.unidades?.message}
          {...register('unidades')}
        />
      </div>
      <Field
        permitirCapturaRd
        as="textarea"
        label="Conte um pouco do momento do condomínio"
        hint="Opcional"
        rows={4}
        placeholder="Ex.: estamos insatisfeitos com a prestação de contas atual e temos inadimplência alta."
        error={errors.mensagem?.message}
        {...register('mensagem')}
      />

      <Turnstile
        key={turnstileKey}
        onToken={setToken}
        theme={temaTurnstile}
        className="min-h-[65px]"
      />

      {status === 'error' && message && (
        <p role="alert" className="m-0 text-[0.9rem] text-[#F2A6B4]">
          {message}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-[1.4rem]">
        <Button type="submit" variant="primary" size="lg" disabled={isSubmitting} withArrow>
          {isSubmitting ? 'Enviando…' : 'Enviar solicitação'}
        </Button>
        <span className="text-[0.86rem] text-fg-3">
          Resposta da nossa equipe comercial em até 24 horas úteis.
        </span>
      </div>
    </form>
  )
}
