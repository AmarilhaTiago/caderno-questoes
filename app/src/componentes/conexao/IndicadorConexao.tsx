import { useOnline } from './useOnline'

export function IndicadorConexao() {
  const online = useOnline()

  return (
    <span className="flex items-center gap-2 text-sm font-medium">
      <span
        aria-hidden="true"
        className={`size-2.5 rounded-full ${online ? 'bg-green-600' : 'bg-red-600'}`}
      />
      {online ? 'online' : 'sem conexão'}
    </span>
  )
}
