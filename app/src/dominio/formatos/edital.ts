import { z } from 'zod'
import {
  dataIsoSchema,
  normalizar,
  repetidos,
  slugConcursoSchema,
  textoObrigatorioSchema,
  topicoSchema,
} from './comum'

export const EDITAL_SCHEMA_ID = 'caderno.edital.v1'

export const areaSchema = z
  .object({
    nome: textoObrigatorioSchema.describe('Ex.: Conhecimentos Específicos.'),
    n_questoes: z.number().int().positive(),
    pontos: z.number().nonnegative(),
    eliminatoria: z.boolean().default(true).describe('Zerar a área elimina o candidato.'),
  })
  .strict()

export const concursoSchema = z
  .object({
    slug: slugConcursoSchema,
    nome: textoObrigatorioSchema,
    banca: textoObrigatorioSchema,
    cargo: textoObrigatorioSchema,
    data_prova: dataIsoSchema,
    areas: z.array(areaSchema).min(1),
  })
  .strict()
  .superRefine((c, ctx) => {
    for (const nome of repetidos(c.areas.map((a) => normalizar(a.nome)))) {
      ctx.addIssue({ code: 'custom', message: `Área repetida: ${nome}`, path: ['areas'] })
    }
  })

export const materiaSchema = z
  .object({
    nome: textoObrigatorioSchema,
    areas: z
      .array(
        z
          .object({
            concurso: slugConcursoSchema,
            area: textoObrigatorioSchema.describe('Nome da área do concurso.'),
          })
          .strict(),
      )
      .default([])
      .describe('Em qual área de cada concurso a matéria cai.'),
  })
  .strict()

export const editalSchema = z
  .object({
    schema: z.literal(EDITAL_SCHEMA_ID),
    concursos: z.array(concursoSchema).default([]),
    materias: z.array(materiaSchema).default([]),
    topicos: z.array(topicoSchema).default([]),
  })
  .strict()
  .superRefine((e, ctx) => {
    for (const slug of repetidos(e.concursos.map((c) => c.slug))) {
      ctx.addIssue({
        code: 'custom',
        message: `Concurso repetido: ${slug}`,
        path: ['concursos'],
      })
    }
    for (const nome of repetidos(e.materias.map((m) => normalizar(m.nome)))) {
      ctx.addIssue({ code: 'custom', message: `Matéria repetida: ${nome}`, path: ['materias'] })
    }
    for (const id of repetidos(e.topicos.map((t) => t.ext_id))) {
      ctx.addIssue({
        code: 'custom',
        message: `ext_id de tópico repetido: ${id}`,
        path: ['topicos'],
      })
    }
    // Áreas citadas nas matérias precisam existir nos concursos deste arquivo (quando o concurso está nele).
    const areasPorConcurso = new Map(
      e.concursos.map((c) => [c.slug, new Set(c.areas.map((a) => normalizar(a.nome)))]),
    )
    e.materias.forEach((m, i) => {
      m.areas.forEach((ref, j) => {
        const areas = areasPorConcurso.get(ref.concurso)
        if (areas && !areas.has(normalizar(ref.area))) {
          ctx.addIssue({
            code: 'custom',
            message: `A área "${ref.area}" não existe no concurso ${ref.concurso}.`,
            path: ['materias', i, 'areas', j, 'area'],
          })
        }
      })
    })
  })

export type Edital = z.infer<typeof editalSchema>
export type EditalEntrada = z.input<typeof editalSchema>
