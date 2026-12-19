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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      materials: {
        Row: {
          container_volume: number | null
          created_at: string
          density: number | null
          id: string
          is_archived: boolean
          name: string
          price_per_unit: number | null
          purchase_price: number | null
          purchase_quantity: number | null
          purchase_unit: string | null
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          container_volume?: number | null
          created_at?: string
          density?: number | null
          id?: string
          is_archived?: boolean
          name: string
          price_per_unit?: number | null
          purchase_price?: number | null
          purchase_quantity?: number | null
          purchase_unit?: string | null
          type: string
          updated_at?: string
        }
        Update: {
          container_volume?: number | null
          created_at?: string
          density?: number | null
          id?: string
          is_archived?: boolean
          name?: string
          price_per_unit?: number | null
          purchase_price?: number | null
          purchase_quantity?: number | null
          purchase_unit?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      part_templates: {
        Row: {
          amount_unit: string
          created_at: string
          description: string | null
          fragrance_mode: string | null
          fragrance_value: number | null
          id: string
          is_archived: boolean
          name: string
          reference_weight: number
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_unit?: string
          created_at?: string
          description?: string | null
          fragrance_mode?: string | null
          fragrance_value?: number | null
          id?: string
          is_archived?: boolean
          name: string
          reference_weight: number
          type: string
          updated_at?: string
        }
        Update: {
          amount_unit?: string
          created_at?: string
          description?: string | null
          fragrance_mode?: string | null
          fragrance_value?: number | null
          id?: string
          is_archived?: boolean
          name?: string
          reference_weight?: number
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      recipe_material_snapshots: {
        Row: {
          container_volume: number | null
          created_at: string
          density: number | null
          id: string
          material_id: string
          name: string
          price_per_unit: number | null
          purchase_price: number | null
          purchase_quantity: number | null
          purchase_unit: string | null
          recipe_id: number
          type: string
        }
        ComputedFields: never
        Insert: {
          container_volume?: number | null
          created_at?: string
          density?: number | null
          id?: string
          material_id: string
          name: string
          price_per_unit?: number | null
          purchase_price?: number | null
          purchase_quantity?: number | null
          purchase_unit?: string | null
          recipe_id: number
          type: string
        }
        Update: {
          container_volume?: number | null
          created_at?: string
          density?: number | null
          id?: string
          material_id?: string
          name?: string
          price_per_unit?: number | null
          purchase_price?: number | null
          purchase_quantity?: number | null
          purchase_unit?: string | null
          recipe_id?: number
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "recipe_material_snapshots_material_fk"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_material_snapshots_recipe_fk"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
        ]
      }
      recipe_part_dyes: {
        Row: {
          amount: number
          amount_unit: string
          created_at: string
          dye_material_id: string
          id: string
          recipe_part_id: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          amount_unit: string
          created_at?: string
          dye_material_id: string
          id?: string
          recipe_part_id: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          amount?: number
          amount_unit?: string
          created_at?: string
          dye_material_id?: string
          id?: string
          recipe_part_id?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "recipe_part_dyes_material_fk"
            columns: ["dye_material_id"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_part_dyes_part_fk"
            columns: ["recipe_part_id"]
            isOneToOne: false
            referencedRelation: "recipe_parts"
            referencedColumns: ["id"]
          },
        ]
      }
      recipe_part_waxes: {
        Row: {
          created_at: string
          id: string
          percentage: number
          recipe_part_id: string
          sort_order: number
          updated_at: string
          wax_material_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          percentage: number
          recipe_part_id: string
          sort_order?: number
          updated_at?: string
          wax_material_id: string
        }
        Update: {
          created_at?: string
          id?: string
          percentage?: number
          recipe_part_id?: string
          sort_order?: number
          updated_at?: string
          wax_material_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recipe_part_waxes_material_fk"
            columns: ["wax_material_id"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_part_waxes_part_fk"
            columns: ["recipe_part_id"]
            isOneToOne: false
            referencedRelation: "recipe_parts"
            referencedColumns: ["id"]
          },
        ]
      }
      recipe_parts: {
        Row: {
          amount: number | null
          amount_unit: string | null
          created_at: string
          fragrance_mode: string
          fragrance_value: number | null
          id: string
          name: string
          recipe_size_id: string
          sort_order: number
          template_id: string | null
          template_name: string | null
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          amount_unit?: string | null
          created_at?: string
          fragrance_mode?: string
          fragrance_value?: number | null
          id?: string
          name: string
          recipe_size_id: string
          sort_order?: number
          template_id?: string | null
          template_name?: string | null
          type: string
          updated_at?: string
        }
        Update: {
          amount?: number | null
          amount_unit?: string | null
          created_at?: string
          fragrance_mode?: string
          fragrance_value?: number | null
          id?: string
          name?: string
          recipe_size_id?: string
          sort_order?: number
          template_id?: string | null
          template_name?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "recipe_parts_recipe_size_fk"
            columns: ["recipe_size_id"]
            isOneToOne: false
            referencedRelation: "recipe_sizes"
            referencedColumns: ["id"]
          },
        ]
      }
      recipe_size_materials: {
        Row: {
          created_at: string
          id: string
          material_id: string
          quantity: number
          recipe_size_id: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          material_id: string
          quantity?: number
          recipe_size_id: string
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          material_id?: string
          quantity?: number
          recipe_size_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "recipe_size_materials_material_fk"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_size_materials_size_fk"
            columns: ["recipe_size_id"]
            isOneToOne: false
            referencedRelation: "recipe_sizes"
            referencedColumns: ["id"]
          },
        ]
      }
      recipe_sizes: {
        Row: {
          container_id: string | null
          created_at: string
          custom_basis: string
          custom_price: number | null
          fill_percentage: number
          fragrance_percentage: number
          id: string
          manual_weight_total_mode: number | null
          margin: number
          markup: number
          name: string
          pricing_method: string
          quantity: number | null
          recipe_id: number
          updated_at: string
          vat: number
          weight_per_candle: number | null
        }
        ComputedFields: never
        Insert: {
          container_id?: string | null
          created_at?: string
          custom_basis?: string
          custom_price?: number | null
          fill_percentage: number
          fragrance_percentage: number
          id?: string
          manual_weight_total_mode?: number | null
          margin: number
          markup: number
          name: string
          pricing_method?: string
          quantity?: number | null
          recipe_id: number
          updated_at?: string
          vat: number
          weight_per_candle?: number | null
        }
        Update: {
          container_id?: string | null
          created_at?: string
          custom_basis?: string
          custom_price?: number | null
          fill_percentage?: number
          fragrance_percentage?: number
          id?: string
          manual_weight_total_mode?: number | null
          margin?: number
          markup?: number
          name?: string
          pricing_method?: string
          quantity?: number | null
          recipe_id?: number
          updated_at?: string
          vat?: number
          weight_per_candle?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "recipe_sizes_container_fk"
            columns: ["container_id"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_sizes_recipe_fk"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
        ]
      }
      recipes: {
        Row: {
          calculation_mode: string
          created_at: string
          fragrance_material_id: string | null
          has_fragrance: boolean
          id: number
          is_archived: boolean
          name: string
          notes: string | null
          status: string
          total_mass: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          calculation_mode?: string
          created_at?: string
          fragrance_material_id?: string | null
          has_fragrance?: boolean
          id?: number
          is_archived?: boolean
          name: string
          notes?: string | null
          status?: string
          total_mass?: number | null
          updated_at?: string
        }
        Update: {
          calculation_mode?: string
          created_at?: string
          fragrance_material_id?: string | null
          has_fragrance?: boolean
          id?: number
          is_archived?: boolean
          name?: string
          notes?: string | null
          status?: string
          total_mass?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "recipes_fragrance_material_fk"
            columns: ["fragrance_material_id"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["id"]
          },
        ]
      }
      setting_wax_ratios: {
        Row: {
          created_at: string
          id: string
          percentage: number
          sort_order: number
          wax_material_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          percentage: number
          sort_order?: number
          wax_material_id: string
        }
        Update: {
          created_at?: string
          id?: string
          percentage?: number
          sort_order?: number
          wax_material_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "setting_wax_ratios_material_fk"
            columns: ["wax_material_id"]
            isOneToOne: true
            referencedRelation: "materials"
            referencedColumns: ["id"]
          },
        ]
      }
      settings: {
        Row: {
          created_at: string
          default_fill_percentage: number
          default_fragrance_percentage: number
          default_margin: number
          default_markup: number
          default_vat: number
          id: string
          pricing_method: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          default_fill_percentage?: number
          default_fragrance_percentage?: number
          default_margin?: number
          default_markup?: number
          default_vat?: number
          id?: string
          pricing_method?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          default_fill_percentage?: number
          default_fragrance_percentage?: number
          default_margin?: number
          default_markup?: number
          default_vat?: number
          id?: string
          pricing_method?: string
          updated_at?: string
        }
        Relationships: []
      }
      template_ingredients: {
        Row: {
          amount: number
          amount_unit: string
          created_at: string
          id: string
          ingredient_type: string
          material_id: string
          sort_order: number
          template_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          amount_unit: string
          created_at?: string
          id?: string
          ingredient_type: string
          material_id: string
          sort_order?: number
          template_id: string
        }
        Update: {
          amount?: number
          amount_unit?: string
          created_at?: string
          id?: string
          ingredient_type?: string
          material_id?: string
          sort_order?: number
          template_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "template_ingredients_material_fk"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "template_ingredients_template_fk"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "part_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          role: string
          user_id: string
        }
        Update: {
          created_at?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      copy_recipe: {
        Args: { p_name: string; p_recipe_id: number }
        Returns: number
      }
      create_template_with_ingredients: {
        Args: { p_ingredients: Json; p_template: Json }
        Returns: string
      }
      has_role: { Args: { required_role: string }; Returns: boolean }
      refresh_recipe_material_snapshots: {
        Args: { p_recipe_id: number }
        Returns: undefined
      }
      save_recipe: {
        Args: { p_recipe: Json; p_recipe_id: number; p_status: string }
        Returns: number
      }
      update_template_with_ingredients: {
        Args: { p_ingredients: Json; p_template: Json; p_template_id: string }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
