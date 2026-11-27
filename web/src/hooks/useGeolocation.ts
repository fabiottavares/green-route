import { useCallback, useState } from 'react'
import type { LatLng } from '@/lib/geo'

export type GeolocationState =
  | { status: 'idle' }
  | { status: 'locating' }
  | { status: 'located'; position: LatLng }
  | { status: 'error'; message: string }

const ERROR_MESSAGES: Record<number, string> = {
  1: 'Permissão de localização negada. Libere o acesso nas configurações do navegador.',
  2: 'Não foi possível obter sua localização agora.',
  3: 'A localização demorou demais para responder. Tente de novo.',
}

const OPTIONS: PositionOptions = { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 }

/**
 * Geolocalização do navegador sob demanda: só pede permissão quando `locate()` é chamado
 * (os navegadores exigem um gesto do usuário para não bloquear o pedido).
 */
export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({ status: 'idle' })

  const locate = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setState({ status: 'error', message: 'Este navegador não oferece geolocalização.' })
      return
    }
    setState({ status: 'locating' })
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        setState({ status: 'located', position: { latitude: coords.latitude, longitude: coords.longitude } }),
      (error) => setState({ status: 'error', message: ERROR_MESSAGES[error.code] ?? ERROR_MESSAGES[2]! }),
      OPTIONS,
    )
  }, [])

  return { state, locate }
}
