import { act } from '@testing-library/react'

/** Simula a perda ou a volta da conexão como o navegador faz. */
export function mudarConexao(online: boolean) {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(online)
  act(() => {
    window.dispatchEvent(new Event(online ? 'online' : 'offline'))
  })
}
