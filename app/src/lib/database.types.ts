export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
      cartoes: {
        Row: {
          alterado_em: string
          anki_note_id: number | null
          created_at: string
          erro_id: string | null
          exportado_em: string | null
          guid_anki: string
          id: string
          questao_id: string | null
          tipo: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          alterado_em?: string
          anki_note_id?: number | null
          created_at?: string
          erro_id?: string | null
          exportado_em?: string | null
          guid_anki?: string
          id?: string
          questao_id?: string | null
          tipo: string
          user_id?: string
        }
        Update: {
          alterado_em?: string
          anki_note_id?: number | null
          created_at?: string
          erro_id?: string | null
          exportado_em?: string | null
          guid_anki?: string
          id?: string
          questao_id?: string | null
          tipo?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'cartoes_erro_id_fkey'
            columns: ['erro_id']
            isOneToOne: true
            referencedRelation: 'erros'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'cartoes_questao_id_fkey'
            columns: ['questao_id']
            isOneToOne: true
            referencedRelation: 'questoes'
            referencedColumns: ['id']
          },
        ]
      }
      concurso_areas: {
        Row: {
          concurso_id: string
          created_at: string
          eliminatoria: boolean
          id: string
          n_questoes: number
          nome: string
          nome_normalizado: string | null
          ordem: number
          pontos: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          concurso_id: string
          created_at?: string
          eliminatoria?: boolean
          id?: string
          n_questoes: number
          nome: string
          nome_normalizado?: never
          ordem?: number
          pontos: number
          updated_at?: string
          user_id?: string
        }
        Update: {
          concurso_id?: string
          created_at?: string
          eliminatoria?: boolean
          id?: string
          n_questoes?: number
          nome?: string
          nome_normalizado?: never
          ordem?: number
          pontos?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'concurso_areas_concurso_id_fkey'
            columns: ['concurso_id']
            isOneToOne: false
            referencedRelation: 'concursos'
            referencedColumns: ['id']
          },
        ]
      }
      concurso_materia: {
        Row: {
          area_id: string
          concurso_id: string
          created_at: string
          materia_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          area_id: string
          concurso_id: string
          created_at?: string
          materia_id: string
          user_id?: string
        }
        Update: {
          area_id?: string
          concurso_id?: string
          created_at?: string
          materia_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'concurso_materia_area_id_concurso_id_fkey'
            columns: ['area_id', 'concurso_id']
            isOneToOne: false
            referencedRelation: 'concurso_areas'
            referencedColumns: ['id', 'concurso_id']
          },
          {
            foreignKeyName: 'concurso_materia_concurso_id_fkey'
            columns: ['concurso_id']
            isOneToOne: false
            referencedRelation: 'concursos'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'concurso_materia_materia_id_fkey'
            columns: ['materia_id']
            isOneToOne: false
            referencedRelation: 'materias'
            referencedColumns: ['id']
          },
        ]
      }
      concurso_topico: {
        Row: {
          concurso_id: string
          created_at: string
          topico_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          concurso_id: string
          created_at?: string
          topico_id: string
          user_id?: string
        }
        Update: {
          concurso_id?: string
          created_at?: string
          topico_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'concurso_topico_concurso_id_fkey'
            columns: ['concurso_id']
            isOneToOne: false
            referencedRelation: 'concursos'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'concurso_topico_topico_id_fkey'
            columns: ['topico_id']
            isOneToOne: false
            referencedRelation: 'topicos'
            referencedColumns: ['id']
          },
        ]
      }
      concursos: {
        Row: {
          banca: string
          cargo: string
          created_at: string
          data_prova: string
          id: string
          nome: string
          slug: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          banca: string
          cargo: string
          created_at?: string
          data_prova: string
          id?: string
          nome: string
          slug: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          banca?: string
          cargo?: string
          created_at?: string
          data_prova?: string
          id?: string
          nome?: string
          slug?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      erros: {
        Row: {
          como_evitar: string | null
          created_at: string
          entendi_errado: string | null
          fonte_externa: string | null
          frente_cartao: string | null
          id: string
          origem: string
          questao_id: string | null
          regra: string | null
          status: string
          tentativa_id: string | null
          topico_id: string
          ultimo_erro_em: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          como_evitar?: string | null
          created_at?: string
          entendi_errado?: string | null
          fonte_externa?: string | null
          frente_cartao?: string | null
          id?: string
          origem?: string
          questao_id?: string | null
          regra?: string | null
          status?: string
          tentativa_id?: string | null
          topico_id: string
          ultimo_erro_em?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          como_evitar?: string | null
          created_at?: string
          entendi_errado?: string | null
          fonte_externa?: string | null
          frente_cartao?: string | null
          id?: string
          origem?: string
          questao_id?: string | null
          regra?: string | null
          status?: string
          tentativa_id?: string | null
          topico_id?: string
          ultimo_erro_em?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'erros_questao_id_fkey'
            columns: ['questao_id']
            isOneToOne: false
            referencedRelation: 'questoes'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'erros_tentativa_id_fkey'
            columns: ['tentativa_id']
            isOneToOne: false
            referencedRelation: 'tentativas'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'erros_topico_id_fkey'
            columns: ['topico_id']
            isOneToOne: false
            referencedRelation: 'topicos'
            referencedColumns: ['id']
          },
        ]
      }
      erros_historico: {
        Row: {
          campo: string
          created_at: string
          de: string | null
          erro_id: string
          id: string
          para: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          campo: string
          created_at?: string
          de?: string | null
          erro_id: string
          id?: string
          para: string
          user_id?: string
        }
        Update: {
          campo?: string
          created_at?: string
          de?: string | null
          erro_id?: string
          id?: string
          para?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'erros_historico_erro_id_fkey'
            columns: ['erro_id']
            isOneToOne: false
            referencedRelation: 'erros'
            referencedColumns: ['id']
          },
        ]
      }
      lotes: {
        Row: {
          created_at: string
          data: string | null
          ext_id: string
          id: string
          titulo: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: string | null
          ext_id: string
          id?: string
          titulo: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          data?: string | null
          ext_id?: string
          id?: string
          titulo?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      materias: {
        Row: {
          created_at: string
          id: string
          nome: string
          nome_normalizado: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          nome: string
          nome_normalizado?: never
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          nome?: string
          nome_normalizado?: never
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      questoes: {
        Row: {
          alternativas: NonNullable<Json>
          ano: number | null
          banca: string | null
          created_at: string
          enunciado_md: string
          explicacao_md: string | null
          ext_id: string
          fonte: string
          gabarito: number
          id: string
          lote_id: string | null
          regra: string | null
          tags: string[]
          tipo: string
          topico_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          alternativas: NonNullable<Json>
          ano?: number | null
          banca?: string | null
          created_at?: string
          enunciado_md: string
          explicacao_md?: string | null
          ext_id: string
          fonte?: string
          gabarito: number
          id?: string
          lote_id?: string | null
          regra?: string | null
          tags?: string[]
          tipo: string
          topico_id: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          alternativas?: NonNullable<Json>
          ano?: number | null
          banca?: string | null
          created_at?: string
          enunciado_md?: string
          explicacao_md?: string | null
          ext_id?: string
          fonte?: string
          gabarito?: number
          id?: string
          lote_id?: string | null
          regra?: string | null
          tags?: string[]
          tipo?: string
          topico_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'questoes_lote_id_fkey'
            columns: ['lote_id']
            isOneToOne: false
            referencedRelation: 'lotes'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'questoes_topico_id_fkey'
            columns: ['topico_id']
            isOneToOne: false
            referencedRelation: 'topicos'
            referencedColumns: ['id']
          },
        ]
      }
      tentativas: {
        Row: {
          acertou: boolean
          confianca: string
          created_at: string
          id: string
          questao_id: string
          resposta: number
          tempo_s: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acertou: boolean
          confianca: string
          created_at?: string
          id?: string
          questao_id: string
          resposta: number
          tempo_s?: number | null
          user_id?: string
        }
        Update: {
          acertou?: boolean
          confianca?: string
          created_at?: string
          id?: string
          questao_id?: string
          resposta?: number
          tempo_s?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'tentativas_questao_id_fkey'
            columns: ['questao_id']
            isOneToOne: false
            referencedRelation: 'questoes'
            referencedColumns: ['id']
          },
        ]
      }
      topicos: {
        Row: {
          created_at: string
          ext_id: string | null
          id: string
          materia_id: string
          nome: string
          nome_normalizado: string | null
          parent_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ext_id?: string | null
          id?: string
          materia_id: string
          nome: string
          nome_normalizado?: never
          parent_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          ext_id?: string | null
          id?: string
          materia_id?: string
          nome?: string
          nome_normalizado?: never
          parent_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'topicos_materia_id_fkey'
            columns: ['materia_id']
            isOneToOne: false
            referencedRelation: 'materias'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'topicos_parent_id_materia_id_fkey'
            columns: ['parent_id', 'materia_id']
            isOneToOne: false
            referencedRelation: 'topicos'
            referencedColumns: ['id', 'materia_id']
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      normalizar: { Args: { texto: string }; Returns: string }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
