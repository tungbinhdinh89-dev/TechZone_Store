import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../../shared/api/service'
import { ValidationError } from '../../shared/api/validation'
import type { CheckoutQuote } from './checkout-quote'

export default function useCheckoutQuote(userId: string | undefined, selection: { productId: string; quantity: number } | null, coupon: string, enabled: boolean) {
  const [state, setState] = useState({ current: null as CheckoutQuote | null, previous: null as Partial<CheckoutQuote> | null, loading: true, error: '', code: '', confirmed: false, review: false, source: '' })
  const request = useRef<AbortController | null>(null)
  const signature = JSON.stringify([userId, enabled, selection?.productId, selection?.quantity, coupon])
  const previousSignature = useRef(signature)
  const load = useCallback(async (review = true, previous?: Partial<CheckoutQuote>) => {
    request.current?.abort()
    const controller = new AbortController(); request.current = controller
    if (!userId || !enabled) { setState(s => ({ ...s, loading: false, confirmed: false })); return }
    setState(s => ({ ...s, loading: true, confirmed: false, error: '', code: '' }))
    try {
      const quote = await api.checkoutQuote(selection, coupon, controller.signal)
      if (!controller.signal.aborted) setState(s => ({ current: quote, previous: review ? previous ?? s.current : null, loading: false, error: '', code: '', confirmed: !review, review, source: signature }))
    } catch (error) {
      if (!controller.signal.aborted) setState(s => ({ ...s, loading: false, confirmed: false, review, error: error instanceof Error ? error.message : 'Chưa tải được báo giá.', code: error instanceof ValidationError ? error.code : '' }))
    }
  }, [userId, enabled, selection?.productId, selection?.quantity, coupon])
  useEffect(() => {
    void load(previousSignature.current !== signature); previousSignature.current = signature
    return () => request.current?.abort()
  }, [load, signature])
  return { ...state, reload: load, confirm: () => setState(s => ({ ...s, confirmed: true })), ready: state.source === signature && state.confirmed && !state.loading && !state.error && !!state.current }
}
