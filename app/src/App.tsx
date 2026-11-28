import { Route, Routes } from 'react-router'
import { LayoutApp } from './componentes/layout/LayoutApp'
import { PaginaAnki } from './funcionalidades/anki/PaginaAnki'
import { RotaProtegida } from './funcionalidades/auth/RotaProtegida'
import { TelaEntrar } from './funcionalidades/auth/TelaEntrar'
import { PaginaConfiguracoes } from './funcionalidades/configuracoes/PaginaConfiguracoes'
import { PaginaErros } from './funcionalidades/erros/PaginaErros'
import { PaginaImportar } from './funcionalidades/importar/PaginaImportar'
import { PaginaInicio } from './funcionalidades/inicio/PaginaInicio'
import { PaginaMais } from './funcionalidades/mais/PaginaMais'
import { PaginaNaoEncontrada } from './funcionalidades/nao-encontrada/PaginaNaoEncontrada'
import { PaginaResolver } from './funcionalidades/resolver/PaginaResolver'

export function App() {
  return (
    <Routes>
      <Route path="/entrar" element={<TelaEntrar />} />
      <Route element={<RotaProtegida />}>
        <Route element={<LayoutApp />}>
          <Route index element={<PaginaInicio />} />
          <Route path="resolver" element={<PaginaResolver />} />
          <Route path="erros" element={<PaginaErros />} />
          <Route path="importar" element={<PaginaImportar />} />
          <Route path="anki" element={<PaginaAnki />} />
          <Route path="configuracoes" element={<PaginaConfiguracoes />} />
          <Route path="mais" element={<PaginaMais />} />
          <Route path="*" element={<PaginaNaoEncontrada />} />
        </Route>
      </Route>
    </Routes>
  )
}
