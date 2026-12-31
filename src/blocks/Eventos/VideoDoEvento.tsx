'use client'
import { useEffect, useRef, useState } from 'react'
import type { Media } from '@/types/media'

/**
 * Vídeo real de um evento, sem som. Só começa a baixar depois da página carregada, e não toca
 * sozinho para quem pediu menos movimento ou economia de dados.
 */
export function VideoDoEvento({
  arquivo,
  poster,
  legenda,
  inicio = 0,
}: {
  arquivo: Media
  poster: Media
  legenda: string
  /** Segundo em que a primeira volta começa, para pular a abertura do vídeo. */
  inicio?: number
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const [tocando, setTocando] = useState(false)

  useEffect(() => {
    const video = ref.current
    const economia =
      'connection' in navigator &&
      (navigator.connection as { saveData?: boolean } | undefined)?.saveData
    if (!video || economia || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // O navegador pode recusar a reprodução automática; o pôster e o botão continuam ali.
    const toca = () => void video.play().catch(() => setTocando(false))
    if (document.readyState === 'complete') toca()
    else window.addEventListener('load', toca, { once: true })
    return () => window.removeEventListener('load', toca)
  }, [])

  const alterna = () => {
    const video = ref.current
    if (!video) return
    if (video.paused) void video.play().catch(() => setTocando(false))
    else video.pause()
  }

  return (
    <figure className="ev-video">
      <video
        ref={ref}
        src={`${arquivo.url}#t=${inicio}`}
        poster={poster.url ?? undefined}
        aria-label={arquivo.alt ?? legenda}
        preload="none"
        muted
        loop
        playsInline
        onPlay={() => setTocando(true)}
        onPause={() => setTocando(false)}
      />
      <figcaption>
        {legenda}
        <button
          type="button"
          onClick={alterna}
          aria-label={tocando ? 'Pausar o vídeo' : 'Tocar o vídeo'}
        >
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d={tocando ? 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z' : 'M8 5v14l11-7z'} />
          </svg>
        </button>
      </figcaption>
    </figure>
  )
}
