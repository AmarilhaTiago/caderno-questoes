import '@testing-library/jest-dom/vitest'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  // Alguns testes rodam no ambiente node (sem DOM).
  if (typeof document === 'undefined') return
  localStorage.clear()
  document.documentElement.className = ''
  document.title = ''
})
