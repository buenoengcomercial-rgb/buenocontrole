export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      asos: {
        Row: {
          created_at: string
          employee_id: string
          exam_date: string
          expiry_date: string
          file_name: string
          id: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          employee_id: string
          exam_date: string
          expiry_date: string
          file_name?: string
          id?: string
          type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          employee_id?: string
          exam_date?: string
          expiry_date?: string
          file_name?: string
          id?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "asos_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      attachments: {
        Row: {
          created_at: string
          entity_id: string
          entity_type: string
          file_data: string | null
          file_name: string
          file_size: number
          file_type: string
          id: string
          storage_bucket: string | null
          storage_checksum: string | null
          storage_migrated_at: string | null
          storage_path: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entity_id: string
          entity_type: string
          file_data?: string | null
          file_name: string
          file_size?: number
          file_type?: string
          id?: string
          storage_bucket?: string | null
          storage_checksum?: string | null
          storage_migrated_at?: string | null
          storage_path?: string | null
        }
        Update: {
          created_at?: string
          entity_id?: string
          entity_type?: string
          file_data?: string | null
          file_name?: string
          file_size?: number
          file_type?: string
          id?: string
          storage_bucket?: string | null
          storage_checksum?: string | null
          storage_migrated_at?: string | null
          storage_path?: string | null
        }
        Relationships: []
      }
      audit_log: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          entity_id: string
          entity_type: string
          id: string
          user_id: string | null
          username: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          entity_id?: string
          entity_type: string
          id?: string
          user_id?: string | null
          username?: string
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          entity_id?: string
          entity_type?: string
          id?: string
          user_id?: string | null
          username?: string
        }
        Relationships: []
      }
      bid_items: {
        Row: {
          bid_total: number
          bid_unit_price: number
          code: string
          created_at: string
          description: string
          id: string
          project_id: string | null
          quantity: number
          unit: string
        }
        ComputedFields: never
        Insert: {
          bid_total?: number
          bid_unit_price?: number
          code: string
          created_at?: string
          description: string
          id?: string
          project_id?: string | null
          quantity?: number
          unit?: string
        }
        Update: {
          bid_total?: number
          bid_unit_price?: number
          code?: string
          created_at?: string
          description?: string
          id?: string
          project_id?: string | null
          quantity?: number
          unit?: string
        }
        Relationships: [
          {
            foreignKeyName: "bid_items_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      company_charges: {
        Row: {
          charge_type: string
          created_at: string
          due_date: string
          id: string
          month: string
          notes: string
          paid: boolean
          payment_date: string | null
          updated_at: string
          value: number
        }
        ComputedFields: never
        Insert: {
          charge_type?: string
          created_at?: string
          due_date: string
          id?: string
          month: string
          notes?: string
          paid?: boolean
          payment_date?: string | null
          updated_at?: string
          value?: number
        }
        Update: {
          charge_type?: string
          created_at?: string
          due_date?: string
          id?: string
          month?: string
          notes?: string
          paid?: boolean
          payment_date?: string | null
          updated_at?: string
          value?: number
        }
        Relationships: []
      }
      comparison_item_prices: {
        Row: {
          created_at: string
          id: string
          item_id: string
          price: number
          supplier_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_id: string
          price?: number
          supplier_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          item_id?: string
          price?: number
          supplier_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "comparison_item_prices_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "comparison_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comparison_item_prices_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "comparison_suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      comparison_items: {
        Row: {
          base_price: number
          code: string
          comparison_id: string
          created_at: string
          description: string
          id: string
          quantity: number
          unit: string
        }
        ComputedFields: never
        Insert: {
          base_price?: number
          code?: string
          comparison_id: string
          created_at?: string
          description?: string
          id?: string
          quantity?: number
          unit?: string
        }
        Update: {
          base_price?: number
          code?: string
          comparison_id?: string
          created_at?: string
          description?: string
          id?: string
          quantity?: number
          unit?: string
        }
        Relationships: [
          {
            foreignKeyName: "comparison_items_comparison_id_fkey"
            columns: ["comparison_id"]
            isOneToOne: false
            referencedRelation: "purchase_comparisons"
            referencedColumns: ["id"]
          },
        ]
      }
      comparison_suppliers: {
        Row: {
          comparison_id: string
          created_at: string
          delivery_days: number
          id: string
          name: string
          rating: number
        }
        ComputedFields: never
        Insert: {
          comparison_id: string
          created_at?: string
          delivery_days?: number
          id?: string
          name?: string
          rating?: number
        }
        Update: {
          comparison_id?: string
          created_at?: string
          delivery_days?: number
          id?: string
          name?: string
          rating?: number
        }
        Relationships: [
          {
            foreignKeyName: "comparison_suppliers_comparison_id_fkey"
            columns: ["comparison_id"]
            isOneToOne: false
            referencedRelation: "purchase_comparisons"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_worker_settlements: {
        Row: {
          carry_advance: number
          created_at: string
          id: string
          labor_amount: number
          meal_amount: number
          notes: string
          payments: NonNullable<Json>
          period_end: string
          period_start: string
          source_key: string | null
          updated_at: string
          work_days: NonNullable<Json>
          worker_name: string
        }
        ComputedFields: never
        Insert: {
          carry_advance?: number
          created_at?: string
          id?: string
          labor_amount?: number
          meal_amount?: number
          notes?: string
          payments?: NonNullable<Json>
          period_end: string
          period_start: string
          source_key?: string | null
          updated_at?: string
          work_days?: NonNullable<Json>
          worker_name: string
        }
        Update: {
          carry_advance?: number
          created_at?: string
          id?: string
          labor_amount?: number
          meal_amount?: number
          notes?: string
          payments?: NonNullable<Json>
          period_end?: string
          period_start?: string
          source_key?: string | null
          updated_at?: string
          work_days?: NonNullable<Json>
          worker_name?: string
        }
        Relationships: []
      }
      das_expenses: {
        Row: {
          created_at: string
          due_date: string
          id: string
          month: string
          paid: boolean
          project_id: string | null
          updated_at: string
          value: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          due_date: string
          id?: string
          month: string
          paid?: boolean
          project_id?: string | null
          updated_at?: string
          value?: number
        }
        Update: {
          created_at?: string
          due_date?: string
          id?: string
          month?: string
          paid?: boolean
          project_id?: string | null
          updated_at?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "das_expenses_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      employee_documents: {
        Row: {
          completed: boolean
          created_at: string
          date: string
          employee_id: string
          file_name: string
          id: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          created_at?: string
          date: string
          employee_id: string
          file_name?: string
          id?: string
          type: string
          updated_at?: string
        }
        Update: {
          completed?: boolean
          created_at?: string
          date?: string
          employee_id?: string
          file_name?: string
          id?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_documents_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_warnings: {
        Row: {
          created_at: string
          date: string
          description: string
          employee_id: string
          id: string
          notes: string
          reason: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date: string
          description?: string
          employee_id: string
          id?: string
          notes?: string
          reason?: string
          type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          date?: string
          description?: string
          employee_id?: string
          id?: string
          notes?: string
          reason?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_warnings_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employees: {
        Row: {
          admission_date: string
          cpf: string
          created_at: string
          gross_salary: number
          id: string
          name: string
          phone: string
          pix_key: string
          pix_key_type: string
          role: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admission_date: string
          cpf?: string
          created_at?: string
          gross_salary?: number
          id?: string
          name: string
          phone?: string
          pix_key?: string
          pix_key_type?: string
          role?: string
          status?: string
          updated_at?: string
        }
        Update: {
          admission_date?: string
          cpf?: string
          created_at?: string
          gross_salary?: number
          id?: string
          name?: string
          phone?: string
          pix_key?: string
          pix_key_type?: string
          role?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      energisa_billings: {
        Row: {
          billing_date: string
          billing_number: number
          created_at: string
          id: string
          invoice_date: string | null
          invoice_issued: boolean
          invoice_number: string | null
          labor_value: number
          material_value: number
          notes: string | null
          records_count: number
          return_date: string | null
          return_received: boolean
          sent_date: string | null
          snapshot: Json | null
          total_value: number
          verification_deadline: string | null
        }
        ComputedFields: never
        Insert: {
          billing_date?: string
          billing_number: number
          created_at?: string
          id?: string
          invoice_date?: string | null
          invoice_issued?: boolean
          invoice_number?: string | null
          labor_value?: number
          material_value?: number
          notes?: string | null
          records_count?: number
          return_date?: string | null
          return_received?: boolean
          sent_date?: string | null
          snapshot?: Json | null
          total_value?: number
          verification_deadline?: string | null
        }
        Update: {
          billing_date?: string
          billing_number?: number
          created_at?: string
          id?: string
          invoice_date?: string | null
          invoice_issued?: boolean
          invoice_number?: string | null
          labor_value?: number
          material_value?: number
          notes?: string | null
          records_count?: number
          return_date?: string | null
          return_received?: boolean
          sent_date?: string | null
          snapshot?: Json | null
          total_value?: number
          verification_deadline?: string | null
        }
        Relationships: []
      }
      energisa_contract_items: {
        Row: {
          category: string
          created_at: string
          description: string
          id: string
          item_code: string
          labor_unit_value: number
          material_unit_value: number
          quantity: number
          total_value: number
          unit: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description: string
          id?: string
          item_code: string
          labor_unit_value?: number
          material_unit_value?: number
          quantity?: number
          total_value?: number
          unit?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          id?: string
          item_code?: string
          labor_unit_value?: number
          material_unit_value?: number
          quantity?: number
          total_value?: number
          unit?: string
        }
        Relationships: []
      }
      energisa_service_records: {
        Row: {
          billed: boolean
          billing_id: string | null
          contract_item_id: string
          created_at: string
          date: string
          id: string
          laudo_id: string | null
          month: string
          notes: string
          quantity: number
          unit_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          billed?: boolean
          billing_id?: string | null
          contract_item_id: string
          created_at?: string
          date: string
          id?: string
          laudo_id?: string | null
          month: string
          notes?: string
          quantity?: number
          unit_name?: string
          updated_at?: string
        }
        Update: {
          billed?: boolean
          billing_id?: string | null
          contract_item_id?: string
          created_at?: string
          date?: string
          id?: string
          laudo_id?: string | null
          month?: string
          notes?: string
          quantity?: number
          unit_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "energisa_service_records_billing_id_fkey"
            columns: ["billing_id"]
            isOneToOne: false
            referencedRelation: "energisa_billings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "energisa_service_records_contract_item_id_fkey"
            columns: ["contract_item_id"]
            isOneToOne: false
            referencedRelation: "energisa_contract_items"
            referencedColumns: ["id"]
          },
        ]
      }
      epi_deliveries: {
        Row: {
          created_at: string
          delivery_date: string
          employee_id: string
          epi_type: string
          file_name: string
          id: string
          notes: string
          quantity: number
          unit: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delivery_date: string
          employee_id: string
          epi_type: string
          file_name?: string
          id?: string
          notes?: string
          quantity?: number
          unit?: string
        }
        Update: {
          created_at?: string
          delivery_date?: string
          employee_id?: string
          epi_type?: string
          file_name?: string
          id?: string
          notes?: string
          quantity?: number
          unit?: string
        }
        Relationships: [
          {
            foreignKeyName: "epi_deliveries_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      equipment_rentals: {
        Row: {
          billing_type: string
          created_at: string
          end_date: string | null
          equipment_name: string
          equipment_type: string
          id: string
          invoice_number: string
          notes: string
          project_id: string
          quantity: number
          start_date: string
          supplier: string
          total_value: number
          unit_value: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          billing_type?: string
          created_at?: string
          end_date?: string | null
          equipment_name: string
          equipment_type?: string
          id?: string
          invoice_number?: string
          notes?: string
          project_id: string
          quantity?: number
          start_date: string
          supplier?: string
          total_value?: number
          unit_value?: number
          updated_at?: string
        }
        Update: {
          billing_type?: string
          created_at?: string
          end_date?: string | null
          equipment_name?: string
          equipment_type?: string
          id?: string
          invoice_number?: string
          notes?: string
          project_id?: string
          quantity?: number
          start_date?: string
          supplier?: string
          total_value?: number
          unit_value?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "equipment_rentals_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      laudos: {
        Row: {
          area: string
          cliente: string
          cnpj: string
          created_at: string
          data_vencimento: string | null
          distrito: string
          email: string
          endereco: string
          id: string
          municipio: string
          numero_projetos: string
          observacoes: string
          responsavel: string
          sat: string
          setor_atendimento: string
          status_bueno: string
          status_cbm: string
          updated_at: string
          utilizacao: string
        }
        ComputedFields: never
        Insert: {
          area?: string
          cliente: string
          cnpj?: string
          created_at?: string
          data_vencimento?: string | null
          distrito?: string
          email?: string
          endereco?: string
          id?: string
          municipio?: string
          numero_projetos?: string
          observacoes?: string
          responsavel?: string
          sat?: string
          setor_atendimento?: string
          status_bueno?: string
          status_cbm?: string
          updated_at?: string
          utilizacao?: string
        }
        Update: {
          area?: string
          cliente?: string
          cnpj?: string
          created_at?: string
          data_vencimento?: string | null
          distrito?: string
          email?: string
          endereco?: string
          id?: string
          municipio?: string
          numero_projetos?: string
          observacoes?: string
          responsavel?: string
          sat?: string
          setor_atendimento?: string
          status_bueno?: string
          status_cbm?: string
          updated_at?: string
          utilizacao?: string
        }
        Relationships: []
      }
      materials: {
        Row: {
          category: string
          created_at: string
          description: string
          id: string
          name: string
          notes: string
          unit: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string
          id?: string
          name: string
          notes?: string
          unit?: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          id?: string
          name?: string
          notes?: string
          unit?: string
          updated_at?: string
        }
        Relationships: []
      }
      measurements: {
        Row: {
          created_at: string
          date: string
          description: string
          id: string
          number: number
          percent_executed: number
          project_id: string
          status: string
          updated_at: string
          value: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date: string
          description?: string
          id?: string
          number: number
          percent_executed?: number
          project_id: string
          status?: string
          updated_at?: string
          value?: number
        }
        Update: {
          created_at?: string
          date?: string
          description?: string
          id?: string
          number?: number
          percent_executed?: number
          project_id?: string
          status?: string
          updated_at?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "measurements_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      obra_materials: {
        Row: {
          code: string
          created_at: string
          description: string
          id: string
          linked_group_id: string | null
          price: number
          project_id: string | null
          purchase_group: string
          quantity: number
          unit: string
        }
        ComputedFields: never
        Insert: {
          code?: string
          created_at?: string
          description?: string
          id?: string
          linked_group_id?: string | null
          price?: number
          project_id?: string | null
          purchase_group?: string
          quantity?: number
          unit?: string
        }
        Update: {
          code?: string
          created_at?: string
          description?: string
          id?: string
          linked_group_id?: string | null
          price?: number
          project_id?: string | null
          purchase_group?: string
          quantity?: number
          unit?: string
        }
        Relationships: [
          {
            foreignKeyName: "obra_materials_linked_group_id_fkey"
            columns: ["linked_group_id"]
            isOneToOne: false
            referencedRelation: "purchase_comparisons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "obra_materials_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      outsourced_payments: {
        Row: {
          created_at: string
          date: string
          id: string
          notes: string
          outsourced_service_id: string
          value: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date: string
          id?: string
          notes?: string
          outsourced_service_id: string
          value?: number
        }
        Update: {
          created_at?: string
          date?: string
          id?: string
          notes?: string
          outsourced_service_id?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "outsourced_payments_outsourced_service_id_fkey"
            columns: ["outsourced_service_id"]
            isOneToOne: false
            referencedRelation: "outsourced_services"
            referencedColumns: ["id"]
          },
        ]
      }
      outsourced_services: {
        Row: {
          cnpj: string
          company: string
          created_at: string
          date: string
          description: string
          file_name: string
          finalized: boolean
          finalized_at: string | null
          id: string
          invoice_number: string
          project_id: string | null
          service_category: string
          value: number
        }
        ComputedFields: never
        Insert: {
          cnpj?: string
          company: string
          created_at?: string
          date: string
          description?: string
          file_name?: string
          finalized?: boolean
          finalized_at?: string | null
          id?: string
          invoice_number?: string
          project_id?: string | null
          service_category?: string
          value?: number
        }
        Update: {
          cnpj?: string
          company?: string
          created_at?: string
          date?: string
          description?: string
          file_name?: string
          finalized?: boolean
          finalized_at?: string | null
          id?: string
          invoice_number?: string
          project_id?: string | null
          service_category?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "outsourced_services_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_payments: {
        Row: {
          cpf: string
          created_at: string
          id: string
          month: string
          net_amount: number
          notes: string
          partner_name: string
          payment_date: string
          payment_method: string
          replaces_salary_payment_id: string | null
        }
        ComputedFields: never
        Insert: {
          cpf: string
          created_at?: string
          id?: string
          month: string
          net_amount: number
          notes?: string
          partner_name: string
          payment_date: string
          payment_method?: string
          replaces_salary_payment_id?: string | null
        }
        Update: {
          cpf?: string
          created_at?: string
          id?: string
          month?: string
          net_amount?: number
          notes?: string
          partner_name?: string
          payment_date?: string
          payment_method?: string
          replaces_salary_payment_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "partner_payments_replaces_salary_payment_id_fkey"
            columns: ["replaces_salary_payment_id"]
            isOneToOne: true
            referencedRelation: "salary_payments"
            referencedColumns: ["id"]
          },
        ]
      }
      payroll_charges: {
        Row: {
          created_at: string
          due_date: string | null
          employee_id: string
          fgts_value: number
          id: string
          inss_value: number
          month: string
          paid: boolean
          paid_value: number
          payment_date: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          due_date?: string | null
          employee_id: string
          fgts_value?: number
          id?: string
          inss_value?: number
          month: string
          paid?: boolean
          paid_value?: number
          payment_date?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          due_date?: string | null
          employee_id?: string
          fgts_value?: number
          id?: string
          inss_value?: number
          month?: string
          paid?: boolean
          paid_value?: number
          payment_date?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payroll_charges_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      price_history: {
        Row: {
          comparison_id: string | null
          created_at: string
          date: string
          id: string
          item_code: string
          item_description: string
          price: number
          supplier_name: string
        }
        ComputedFields: never
        Insert: {
          comparison_id?: string | null
          created_at?: string
          date?: string
          id?: string
          item_code?: string
          item_description?: string
          price?: number
          supplier_name?: string
        }
        Update: {
          comparison_id?: string | null
          created_at?: string
          date?: string
          id?: string
          item_code?: string
          item_description?: string
          price?: number
          supplier_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "price_history_comparison_id_fkey"
            columns: ["comparison_id"]
            isOneToOne: false
            referencedRelation: "purchase_comparisons"
            referencedColumns: ["id"]
          },
        ]
      }
      price_quotes: {
        Row: {
          bid_item_id: string
          created_at: string
          id: string
          notes: string
          project_id: string
          quoted_price: number
          supplier_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bid_item_id: string
          created_at?: string
          id?: string
          notes?: string
          project_id: string
          quoted_price?: number
          supplier_name?: string
          updated_at?: string
        }
        Update: {
          bid_item_id?: string
          created_at?: string
          id?: string
          notes?: string
          project_id?: string
          quoted_price?: number
          supplier_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "price_quotes_bid_item_id_fkey"
            columns: ["bid_item_id"]
            isOneToOne: false
            referencedRelation: "bid_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_quotes_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          active: boolean
          created_at: string
          full_name: string
          id: string
          updated_at: string
          username: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          full_name?: string
          id: string
          updated_at?: string
          username: string
        }
        Update: {
          active?: boolean
          created_at?: string
          full_name?: string
          id?: string
          updated_at?: string
          username?: string
        }
        Relationships: []
      }
      project_documents: {
        Row: {
          created_at: string
          description: string
          doc_notes: string
          document_date: string
          expiry_date: string | null
          file_name: string
          id: string
          payment_date: string | null
          payment_status: string
          project_id: string
          type: string
          updated_at: string
          value: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          doc_notes?: string
          document_date: string
          expiry_date?: string | null
          file_name?: string
          id?: string
          payment_date?: string | null
          payment_status?: string
          project_id: string
          type: string
          updated_at?: string
          value?: number
        }
        Update: {
          created_at?: string
          description?: string
          doc_notes?: string
          document_date?: string
          expiry_date?: string | null
          file_name?: string
          id?: string
          payment_date?: string | null
          payment_status?: string
          project_id?: string
          type?: string
          updated_at?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "project_documents_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_purchases: {
        Row: {
          created_at: string
          date: string
          description: string
          first_installment_date: string | null
          freight_payment_date: string | null
          freight_value: number
          icms_payment_date: string | null
          icms_value: number
          id: string
          installment_dates: Json | null
          installment_values: Json | null
          installments: number
          invoice_number: string
          material_id: string | null
          notes: string
          payment_method: string
          project_id: string
          quantity: number
          supplier_id: string | null
          total_value: number
          unit_price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date: string
          description?: string
          first_installment_date?: string | null
          freight_payment_date?: string | null
          freight_value?: number
          icms_payment_date?: string | null
          icms_value?: number
          id?: string
          installment_dates?: Json | null
          installment_values?: Json | null
          installments?: number
          invoice_number?: string
          material_id?: string | null
          notes?: string
          payment_method?: string
          project_id: string
          quantity?: number
          supplier_id?: string | null
          total_value?: number
          unit_price?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          date?: string
          description?: string
          first_installment_date?: string | null
          freight_payment_date?: string | null
          freight_value?: number
          icms_payment_date?: string | null
          icms_value?: number
          id?: string
          installment_dates?: Json | null
          installment_values?: Json | null
          installments?: number
          invoice_number?: string
          material_id?: string | null
          notes?: string
          payment_method?: string
          project_id?: string
          quantity?: number
          supplier_id?: string | null
          total_value?: number
          unit_price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_purchases_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_purchases_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_purchases_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          address: string
          city: string
          client: string
          contract_value: number
          created_at: string
          expected_end_date: string
          id: string
          name: string
          notes: string
          responsible: string
          start_date: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          city?: string
          client?: string
          contract_value?: number
          created_at?: string
          expected_end_date: string
          id?: string
          name: string
          notes?: string
          responsible?: string
          start_date: string
          updated_at?: string
        }
        Update: {
          address?: string
          city?: string
          client?: string
          contract_value?: number
          created_at?: string
          expected_end_date?: string
          id?: string
          name?: string
          notes?: string
          responsible?: string
          start_date?: string
          updated_at?: string
        }
        Relationships: []
      }
      purchase_comparisons: {
        Row: {
          code: string
          created_at: string
          date: string
          description: string
          id: string
          observations: string
          project_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code?: string
          created_at?: string
          date?: string
          description?: string
          id?: string
          observations?: string
          project_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          date?: string
          description?: string
          id?: string
          observations?: string
          project_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_comparisons_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      purchases: {
        Row: {
          city: string
          created_at: string
          date: string
          final_price: number
          id: string
          invoice_number: string
          material_id: string | null
          quantity: number
          supplier_id: string | null
          tax_type: string
          tax_value: number
          total_price: number
          unit_price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          city?: string
          created_at?: string
          date: string
          final_price?: number
          id?: string
          invoice_number?: string
          material_id?: string | null
          quantity?: number
          supplier_id?: string | null
          tax_type?: string
          tax_value?: number
          total_price?: number
          unit_price?: number
          updated_at?: string
        }
        Update: {
          city?: string
          created_at?: string
          date?: string
          final_price?: number
          id?: string
          invoice_number?: string
          material_id?: string | null
          quantity?: number
          supplier_id?: string | null
          tax_type?: string
          tax_value?: number
          total_price?: number
          unit_price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchases_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchases_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      registered_suppliers: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      salary_advances: {
        Row: {
          created_at: string
          employee_id: string
          id: string
          month: string
          notes: string
          payment_date: string
          value: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          employee_id: string
          id?: string
          month: string
          notes?: string
          payment_date: string
          value?: number
        }
        Update: {
          created_at?: string
          employee_id?: string
          id?: string
          month?: string
          notes?: string
          payment_date?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "salary_advances_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      salary_payments: {
        Row: {
          advance_discount: number
          created_at: string
          employee_id: string
          gross_salary: number
          id: string
          month: string
          net_salary: number
          notes: string
          other_additions: number
          other_discounts: number
          payment_date: string
          payment_method: string
        }
        ComputedFields: never
        Insert: {
          advance_discount?: number
          created_at?: string
          employee_id: string
          gross_salary?: number
          id?: string
          month: string
          net_salary?: number
          notes?: string
          other_additions?: number
          other_discounts?: number
          payment_date: string
          payment_method?: string
        }
        Update: {
          advance_discount?: number
          created_at?: string
          employee_id?: string
          gross_salary?: number
          id?: string
          month?: string
          net_salary?: number
          notes?: string
          other_additions?: number
          other_discounts?: number
          payment_date?: string
          payment_method?: string
        }
        Relationships: [
          {
            foreignKeyName: "salary_payments_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          address: string
          cnpj: string
          created_at: string
          email: string
          id: string
          name: string
          notes: string
          phone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          cnpj?: string
          created_at?: string
          email?: string
          id?: string
          name: string
          notes?: string
          phone?: string
          updated_at?: string
        }
        Update: {
          address?: string
          cnpj?: string
          created_at?: string
          email?: string
          id?: string
          name?: string
          notes?: string
          phone?: string
          updated_at?: string
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      terminations: {
        Row: {
          created_at: string
          employee_id: string
          id: string
          notes: string
          payment_date: string | null
          termination_date: string
          updated_at: string
          value: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          employee_id: string
          id?: string
          notes?: string
          payment_date?: string | null
          termination_date: string
          updated_at?: string
          value?: number
        }
        Update: {
          created_at?: string
          employee_id?: string
          id?: string
          notes?: string
          payment_date?: string | null
          termination_date?: string
          updated_at?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "terminations_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      thirteenth_salary_payments: {
        Row: {
          bank_document: string | null
          created_at: string
          employee_id: string | null
          expense_cnpj: string
          id: string
          installment: number
          net_amount: number
          notes: string
          payer_cnpj: string
          payment_date: string
          payment_method: string
          pix_id: string | null
          receipt_filename: string | null
          recipient_kind: string
          recipient_name: string | null
          reference_year: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bank_document?: string | null
          created_at?: string
          employee_id?: string | null
          expense_cnpj?: string
          id?: string
          installment: number
          net_amount: number
          notes?: string
          payer_cnpj?: string
          payment_date: string
          payment_method?: string
          pix_id?: string | null
          receipt_filename?: string | null
          recipient_kind?: string
          recipient_name?: string | null
          reference_year: number
          updated_at?: string
        }
        Update: {
          bank_document?: string | null
          created_at?: string
          employee_id?: string | null
          expense_cnpj?: string
          id?: string
          installment?: number
          net_amount?: number
          notes?: string
          payer_cnpj?: string
          payment_date?: string
          payment_method?: string
          pix_id?: string | null
          receipt_filename?: string | null
          recipient_kind?: string
          recipient_name?: string | null
          reference_year?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "thirteenth_salary_payments_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      trainings: {
        Row: {
          created_at: string
          employee_id: string
          expiry_date: string
          file_name: string
          id: string
          training_date: string
          training_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          employee_id: string
          expiry_date: string
          file_name?: string
          id?: string
          training_date: string
          training_type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          employee_id?: string
          expiry_date?: string
          file_name?: string
          id?: string
          training_date?: string
          training_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trainings_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vacations: {
        Row: {
          bonus_value: number
          created_at: string
          employee_id: string
          end_date: string
          id: string
          notes: string
          payment_date: string | null
          start_date: string
          status: string
          total_paid: number
          updated_at: string
          vacation_value: number
        }
        ComputedFields: never
        Insert: {
          bonus_value?: number
          created_at?: string
          employee_id: string
          end_date: string
          id?: string
          notes?: string
          payment_date?: string | null
          start_date: string
          status?: string
          total_paid?: number
          updated_at?: string
          vacation_value?: number
        }
        Update: {
          bonus_value?: number
          created_at?: string
          employee_id?: string
          end_date?: string
          id?: string
          notes?: string
          payment_date?: string | null
          start_date?: string
          status?: string
          total_paid?: number
          updated_at?: string
          vacation_value?: number
        }
        Relationships: [
          {
            foreignKeyName: "vacations_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      work_allocations: {
        Row: {
          created_at: string
          date: string
          employee_id: string
          id: string
          interior: boolean
          project_id: string
          worked: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date: string
          employee_id: string
          id?: string
          interior?: boolean
          project_id: string
          worked?: boolean
        }
        Update: {
          created_at?: string
          date?: string
          employee_id?: string
          id?: string
          interior?: boolean
          project_id?: string
          worked?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "work_allocations_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_allocations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      work_days: {
        Row: {
          absence_notes: string
          absence_reason: string
          absence_type: string
          created_at: string
          date: string
          employee_id: string
          id: string
          interior: boolean
          meal_voucher_value: number
          project_id: string | null
          worked: boolean
        }
        ComputedFields: never
        Insert: {
          absence_notes?: string
          absence_reason?: string
          absence_type?: string
          created_at?: string
          date: string
          employee_id: string
          id?: string
          interior?: boolean
          meal_voucher_value?: number
          project_id?: string | null
          worked?: boolean
        }
        Update: {
          absence_notes?: string
          absence_reason?: string
          absence_type?: string
          created_at?: string
          date?: string
          employee_id?: string
          id?: string
          interior?: boolean
          meal_voucher_value?: number
          project_id?: string | null
          worked?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "work_days_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_days_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      email_queue_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "seguranca_docs"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "seguranca_docs"],
    },
  },
} as const
