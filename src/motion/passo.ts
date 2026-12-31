/** Tempo mínimo entre dois passos: dá para a cena se completar. */
const DESCANSO = 750
/** Silêncio que separa um gesto do próximo. */
const PAUSA = 140
/** Empurrão mínimo para contar como gesto, em pixels. */
const MINIMO = 10

/**
 * Diz quando a rolagem é um empurrão novo e quando é só o embalo do anterior.
 *
 * O trackpad continua mandando eventos por mais de um segundo depois que os
 * dedos saem, cada vez mais fracos. Conta como empurrão novo: rolar depois de
 * uma pausa, acelerar de novo, ou manter a força (roda girando sem parar).
 */
export function criaLeitorDeGesto() {
  let ultimo = Number.NEGATIVE_INFINITY
  let liberaEm = Number.NEGATIVE_INFINITY
  let usado = false
  let soma = 0
  let recentes: { t: number; forca: number }[] = []

  const usa = (agora: number) => {
    usado = true
    soma = 0
    liberaEm = agora + DESCANSO
  }

  return {
    /** Gasta o gesto em curso: o embalo dele não vale mais como passo. */
    usa,
    /** `true` quando este evento completa um empurrão novo. */
    le(delta: number, agora: number): boolean {
      const forca = Math.abs(delta)
      const parou = agora - ultimo > PAUSA
      ultimo = agora
      if (parou) recentes = []
      recentes = recentes.filter(({ t }) => agora - t < 250)
      const media = recentes.reduce((total, r) => total + r.forca, 0) / (recentes.length || 1)
      const acelerou = recentes.length > 0 && forca >= 8 && forca > media * 1.5
      const manteve = recentes.length > 0 && forca >= 40 && forca >= media * 0.98
      recentes.push({ t: agora, forca })

      if (agora < liberaEm) return false
      if (usado) {
        if (!parou && !acelerou && !manteve) return false
        usado = false
      }
      if (Math.sign(delta) !== Math.sign(soma)) soma = 0
      soma += delta
      if (Math.abs(soma) < MINIMO) return false
      usa(agora)
      return true
    },
  }
}
