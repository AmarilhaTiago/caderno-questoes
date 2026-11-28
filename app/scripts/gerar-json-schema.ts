/**
 * Gera os JSON Schemas (draft 2020-12) a partir dos schemas Zod, que são a fonte da verdade.
 *   npm run schemas:gerar     -> escreve docs/schemas/*.schema.json
 *   npm run schemas:verificar -> falha se os arquivos estiverem desatualizados (usado no CI)
 * Refinamentos (gabarito dentro das alternativas, ids repetidos) só existem no Zod.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { format, resolveConfig } from 'prettier'
import { z } from 'zod'
import { EDITAL_SCHEMA_ID, editalSchema } from '../src/dominio/formatos/edital'
import { LOTE_SCHEMA_ID, loteSchema } from '../src/dominio/formatos/lote'

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const pasta = resolve(raiz, 'docs', 'schemas')

const alvos = [
  { id: LOTE_SCHEMA_ID, schema: loteSchema, titulo: 'Lote de questões do Caderno' },
  {
    id: EDITAL_SCHEMA_ID,
    schema: editalSchema,
    titulo: 'Edital (concursos, áreas, matérias e tópicos)',
  },
]

export async function gerar(): Promise<Map<string, string>> {
  const saida = new Map<string, string>()
  for (const alvo of alvos) {
    const json = z.toJSONSchema(alvo.schema, { target: 'draft-2020-12', io: 'input' })
    const documento = {
      $id: `https://github.com/AmarilhaTiago/caderno-questoes/docs/schemas/${alvo.id}.schema.json`,
      title: alvo.titulo,
      ...json,
    }
    const caminho = resolve(pasta, `${alvo.id}.schema.json`)
    // Formata com o Prettier do projeto: o arquivo gerado sai igual ao `npm run format`.
    const opcoes = (await resolveConfig(caminho)) ?? {}
    saida.set(caminho, await format(JSON.stringify(documento), { ...opcoes, parser: 'json' }))
  }
  return saida
}

const verificar = process.argv.includes('--verificar')
let desatualizados = 0
for (const [caminho, conteudo] of await gerar()) {
  if (verificar) {
    const atual = existsSync(caminho) ? readFileSync(caminho, 'utf8').replace(/\r\n/g, '\n') : ''
    if (atual !== conteudo) {
      console.error(`Desatualizado: ${caminho}. Rode npm run schemas:gerar.`)
      desatualizados++
    }
  } else {
    mkdirSync(pasta, { recursive: true })
    writeFileSync(caminho, conteudo)
    console.log(`Gerado: ${caminho}`)
  }
}
if (desatualizados > 0) process.exit(1)
if (verificar) console.log('JSON Schemas em dia.')
