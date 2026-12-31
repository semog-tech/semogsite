import { describe, expect, it } from 'vitest'
import { criaLeitorDeGesto } from '@/motion/passo'

/** Conta os passos de uma sequência de eventos espaçados por `intervalo` ms. */
function passos(deltas: number[], intervalo: number, leitor = criaLeitorDeGesto(), inicio = 0) {
  return deltas.filter((delta, i) => leitor.le(delta, inicio + i * intervalo)).length
}
const embalo = (pico: number) => Array.from({ length: 110 }, (_, i) => pico * 0.96 ** i)

describe('passo da história', () => {
  it('um empurrão forte no trackpad, com todo o embalo, anda um marco só', () => {
    expect(passos(embalo(60), 16)).toBe(1)
    expect(passos(embalo(300), 16)).toBe(1)
  })

  it('alguns cliques rápidos da roda andam um marco só', () => {
    expect(passos([100, 100, 100, 100], 60)).toBe(1)
  })

  it('um segundo empurrão durante o embalo vale outro passo', () => {
    const leitor = criaLeitorDeGesto()
    expect(passos(embalo(80).slice(0, 60), 16, leitor)).toBe(1)
    expect(passos(embalo(80), 16, leitor, 60 * 16)).toBe(1)
  })

  it('a roda girando sem parar continua andando, no ritmo do descanso', () => {
    expect(passos(Array(40).fill(100), 60)).toBe(4)
  })

  it('um toque de raspão não conta', () => {
    expect(passos([1, 2, 1], 16)).toBe(0)
  })
})
