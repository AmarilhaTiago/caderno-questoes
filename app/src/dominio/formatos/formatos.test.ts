// @vitest-environment node
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { alternativasDe, editalSchema, loteSchema, normalizar, type LoteEntrada } from './index'

const exemplos = fileURLToPath(new URL('../../../../docs/exemplos/', import.meta.url))
const lerJson = (arquivo: string): unknown =>
  JSON.parse(readFileSync(resolve(exemplos, arquivo), 'utf8'))

function loteMinimo(questoes: LoteEntrada['questoes']): LoteEntrada {
  return { schema: 'caderno.lote.v1', lote: { id: 'teste', titulo: 'Teste' }, questoes }
}

const multipla = {
  ext_id: 'q1',
  topico: 'redes.osi',
  tipo: 'multipla' as const,
  enunciado_md: 'Pergunta?',
  alternativas: ['a', 'b', 'c'],
  gabarito: 2,
}

describe('caderno.lote.v1', () => {
  it('aceita o exemplo de docs/exemplos/lote-exemplo.json', () => {
    const r = loteSchema.safeParse(lerJson('lote-exemplo.json'))
    expect(r.error?.issues).toBeUndefined()
    expect(r.data?.questoes).toHaveLength(3)
  })

  it('preenche os padrões (fonte = professor, tags vazias, topicos vazio)', () => {
    const lote = loteSchema.parse(loteMinimo([multipla]))
    expect(lote.topicos).toEqual([])
    expect(lote.questoes[0]).toMatchObject({ fonte: 'professor', tags: [] })
  })

  it('rejeita gabarito fora das alternativas', () => {
    const r = loteSchema.safeParse(loteMinimo([{ ...multipla, gabarito: 3 }]))
    expect(r.success).toBe(false)
    expect(r.error?.issues[0]?.path).toEqual(['questoes', 0, 'gabarito'])
  })

  it('rejeita menos de 2 ou mais de 5 alternativas', () => {
    expect(
      loteSchema.safeParse(loteMinimo([{ ...multipla, alternativas: ['a'], gabarito: 0 }])).success,
    ).toBe(false)
    expect(
      loteSchema.safeParse(
        loteMinimo([{ ...multipla, alternativas: ['a', 'b', 'c', 'd', 'e', 'f'] }]),
      ).success,
    ).toBe(false)
  })

  it('aceita certo/errado sem alternativas e devolve ["Certo", "Errado"]', () => {
    const lote = loteSchema.parse(
      loteMinimo([
        {
          ext_id: 'q2',
          topico: 't',
          tipo: 'certo_errado',
          enunciado_md: 'Afirmação.',
          gabarito: 0,
        },
      ]),
    )
    expect(alternativasDe(lote.questoes[0]!)).toEqual(['Certo', 'Errado'])
  })

  it('rejeita certo/errado com gabarito diferente de 0 ou 1', () => {
    const r = loteSchema.safeParse(
      loteMinimo([
        { ext_id: 'q2', topico: 't', tipo: 'certo_errado', enunciado_md: 'x', gabarito: 2 as 0 },
      ]),
    )
    expect(r.success).toBe(false)
  })

  it('rejeita ext_id de questão repetido no mesmo lote', () => {
    const r = loteSchema.safeParse(loteMinimo([multipla, multipla]))
    expect(r.success).toBe(false)
    expect(r.error?.issues.some((i) => i.message.includes('repetido: q1'))).toBe(true)
  })

  it('rejeita ext_id com maiúsculas ou espaços', () => {
    expect(loteSchema.safeParse(loteMinimo([{ ...multipla, ext_id: 'Redes Q1' }])).success).toBe(
      false,
    )
  })

  it('rejeita campos desconhecidos (pega erro de digitação do professor)', () => {
    expect(
      loteSchema.safeParse(loteMinimo([{ ...multipla, gabarto: 1 } as typeof multipla])).success,
    ).toBe(false)
  })

  it('rejeita lote sem questões', () => {
    expect(loteSchema.safeParse(loteMinimo([])).success).toBe(false)
  })
})

describe('caderno.edital.v1', () => {
  it('aceita docs/exemplos/edital-ufms.json com 2 concursos de 100 pontos', () => {
    const r = editalSchema.safeParse(lerJson('edital-ufms.json'))
    expect(r.error?.issues).toBeUndefined()
    for (const c of r.data!.concursos) {
      expect(c.areas.reduce((soma, a) => soma + a.pontos, 0)).toBe(100)
      expect(c.areas.every((a) => a.eliminatoria)).toBe(true)
    }
  })

  it('rejeita matéria ligada a uma área que não existe no concurso', () => {
    const edital = lerJson('edital-ufms.json') as { materias: { areas: { area: string }[] }[] }
    edital.materias[0]!.areas[0]!.area = 'Área Inexistente'
    const r = editalSchema.safeParse(edital)
    expect(r.success).toBe(false)
    expect(r.error?.issues[0]?.message).toContain('Área Inexistente')
  })

  it('compara nomes de matéria sem acento e sem caixa', () => {
    const r = editalSchema.safeParse({
      schema: 'caderno.edital.v1',
      materias: [{ nome: 'Língua Portuguesa' }, { nome: 'LINGUA portuguesa' }],
    })
    expect(r.success).toBe(false)
  })
})

describe('normalizar', () => {
  it('tira acento, caixa e espaços extras (igual a public.normalizar)', () => {
    expect(normalizar('  Língua   PORTUGUESA ')).toBe('lingua portuguesa')
  })
})
