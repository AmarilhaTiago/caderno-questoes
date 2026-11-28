import { z } from 'zod'

/** Id externo estável (ex.: `redes1-q07`, `redes.osi`): minúsculas, números, ponto ou hífen. */
export const extIdSchema = z
  .string()
  .regex(
    /^[a-z0-9]+([.-][a-z0-9]+)*$/,
    'Use só minúsculas, números, ponto ou hífen (ex.: redes1-q07).',
  )
  .describe('Id externo estável. Reimportar com o mesmo id atualiza em vez de duplicar.')

/** Slug do concurso (ex.: `ufms-319`). */
export const slugConcursoSchema = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use só minúsculas, números e hífen (ex.: ufms-319).')
  .describe('Slug do concurso, ex.: ufms-319.')

export const textoObrigatorioSchema = z.string().trim().min(1, 'Campo obrigatório.')

/** Data no formato AAAA-MM-DD. */
export const dataIsoSchema = z.iso.date().describe('Data no formato AAAA-MM-DD.')

/** Tópico como aparece no lote e no edital. */
export const topicoSchema = z
  .object({
    ext_id: extIdSchema,
    materia: textoObrigatorioSchema.describe(
      'Nome da matéria (comparado sem acento e sem caixa). Criada se não existir.',
    ),
    nome: textoObrigatorioSchema,
    parent: extIdSchema.optional().describe('ext_id do tópico pai, se for subtópico.'),
    concursos: z
      .array(slugConcursoSchema)
      .default([])
      .describe('Slugs dos concursos em cujo edital o tópico aparece.'),
  })
  .strict()
  .refine((t) => t.parent !== t.ext_id, {
    message: 'Um tópico não pode ser pai de si mesmo.',
    path: ['parent'],
  })

export type Topico = z.infer<typeof topicoSchema>

/** Devolve os valores que aparecem mais de uma vez. */
export function repetidos(valores: readonly string[]): string[] {
  const vistos = new Set<string>()
  const duplicados = new Set<string>()
  for (const v of valores) {
    if (vistos.has(v)) duplicados.add(v)
    vistos.add(v)
  }
  return [...duplicados]
}

/** Normaliza nomes para comparação: sem acento, minúsculo, espaços colapsados. Igual a public.normalizar(). */
export function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').replace(/\s+/g, ' ').trim().toLowerCase()
}
