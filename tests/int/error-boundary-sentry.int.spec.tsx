import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import ErrorBoundary from '@/app/(frontend)/error'

const capture = vi.hoisted(() => vi.fn())
vi.mock('@sentry/nextjs', () => ({ captureException: capture }))
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  capture.mockClear()
})

it('envia erro tratado pelo segmento ao Sentry, sem repetir em render com o mesmo erro', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  const error = new Error('Falha sintética do segmento')
  const reset = vi.fn()
  const { rerender } = render(<ErrorBoundary error={error} reset={reset} />)
  expect(capture).toHaveBeenCalledExactlyOnceWith(error)
  rerender(<ErrorBoundary error={error} reset={reset} />)
  expect(capture).toHaveBeenCalledOnce()
  const nextError = new Error('Outra falha sintética')
  rerender(<ErrorBoundary error={nextError} reset={reset} />)
  expect(capture).toHaveBeenLastCalledWith(nextError)
  expect(capture).toHaveBeenCalledTimes(2)
})
