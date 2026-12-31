import { GradientText } from './GradientText'

/** Título com o trecho final em degradê. `trecho` precisa ser o fim exato de `texto`. */
export function Destaque({
  texto,
  trecho,
  variant = 'ice',
}: {
  texto: string
  trecho?: string | null
  variant?: 'ice' | 'brand'
}) {
  if (!trecho || !texto.endsWith(trecho)) return texto
  return (
    <>
      {texto.slice(0, -trecho.length)}
      <GradientText variant={variant}>{trecho}</GradientText>
    </>
  )
}
