import { z } from 'zod'
import {
  dataIsoSchema,
  extIdSchema,
  repetidos,
  textoObrigatorioSchema,
  topicoSchema,
} from './comum'

export const LOTE_SCHEMA_ID = 'caderno.lote.v1'

/** Alternativas fixas de uma questão certo/errado. */
export const ALTERNATIVAS_CERTO_ERRADO = ['Certo', 'Errado'] as const

const camposComuns = {
  ext_id: extIdSchema,
  topico: extIdSchema.describe('ext_id do tópico (deste lote ou já existente no app).'),
  enunciado_md: textoObrigatorioSchema.describe('Enunciado em Markdown.'),
  explicacao_md: z.string().optional().describe('Explicação em Markdown, mostrada após corrigir.'),
  regra: z.string().optional().describe('Regra curta; vira o verso do cartão do Anki.'),
  fonte: z
    .string()
    .trim()
    .min(1)
    .default('professor')
    .describe('Origem da questão: professor, fapec-2024, esquadrao...'),
  banca: z.string().optional().describe('Banca ou estilo de banca, ex.: FAPEC.'),
  ano: z.number().int().min(1990).max(2100).optional(),
  tags: z.array(z.string().trim().min(1)).default([]),
}

export const questaoMultiplaSchema = z
  .object({
    ...camposComuns,
    tipo: z.literal('multipla'),
    alternativas: z.array(textoObrigatorioSchema).min(2).max(5).describe('2 a 5 alternativas.'),
    gabarito: z.number().int().min(0).describe('Índice da alternativa correta, começando em 0.'),
  })
  .strict()
  .refine((q) => q.gabarito < q.alternativas.length, {
    message: 'O gabarito precisa apontar para uma das alternativas (índice começa em 0).',
    path: ['gabarito'],
  })

export const questaoCertoErradoSchema = z
  .object({
    ...camposComuns,
    tipo: z.literal('certo_errado'),
    alternativas: z
      .tuple([z.literal('Certo'), z.literal('Errado')])
      .optional()
      .describe('Opcional; sempre ["Certo", "Errado"].'),
    gabarito: z.union([z.literal(0), z.literal(1)]).describe('0 = Certo, 1 = Errado.'),
  })
  .strict()

export const questaoSchema = z.discriminatedUnion('tipo', [
  questaoMultiplaSchema,
  questaoCertoErradoSchema,
])

export const loteSchema = z
  .object({
    schema: z.literal(LOTE_SCHEMA_ID),
    lote: z
      .object({
        id: extIdSchema.describe('Id do lote (aula ou lista), ex.: redes1-aula1.'),
        titulo: textoObrigatorioSchema,
        data: dataIsoSchema.optional(),
      })
      .strict(),
    topicos: z
      .array(topicoSchema)
      .default([])
      .describe('Tópicos novos ou atualizados por este lote.'),
    questoes: z.array(questaoSchema).min(1, 'O lote precisa de pelo menos uma questão.'),
  })
  .strict()
  .superRefine((lote, ctx) => {
    for (const id of repetidos(lote.questoes.map((q) => q.ext_id))) {
      ctx.addIssue({
        code: 'custom',
        message: `ext_id de questão repetido: ${id}`,
        path: ['questoes'],
      })
    }
    for (const id of repetidos(lote.topicos.map((t) => t.ext_id))) {
      ctx.addIssue({
        code: 'custom',
        message: `ext_id de tópico repetido: ${id}`,
        path: ['topicos'],
      })
    }
  })

export type Lote = z.infer<typeof loteSchema>
export type LoteEntrada = z.input<typeof loteSchema>
export type Questao = z.infer<typeof questaoSchema>

/** Alternativas efetivas de uma questão (certo/errado sempre ["Certo", "Errado"]). */
export function alternativasDe(q: Questao): readonly string[] {
  return q.tipo === 'certo_errado' ? ALTERNATIVAS_CERTO_ERRADO : q.alternativas
}
