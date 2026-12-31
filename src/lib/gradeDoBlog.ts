/**
 * Quantos cartões vão em cada linha da grade: alterna duas e três colunas e
 * nunca deixa um cartão sozinho na última linha (a não ser que só haja um).
 */
export function linhasDaGrade(total: number, comeca: 2 | 3 = 2): number[] {
  const linhas: number[] = []
  let falta = total
  let proxima: number = comeca
  while (falta > 0) {
    let linha = Math.min(proxima, falta)
    if (falta - linha === 1) linha = proxima === 2 ? 3 : 2
    linhas.push(linha)
    falta -= linha
    proxima = proxima === 2 ? 3 : 2
  }
  return linhas
}

/** Para cada cartão, em quantos ele divide a linha. */
export function colunasDosCartoes(total: number, comeca?: 2 | 3): number[] {
  return linhasDaGrade(total, comeca).flatMap((n) => Array<number>(n).fill(n))
}
