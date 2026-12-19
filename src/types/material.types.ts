import type { Tables, TablesInsert, TablesUpdate } from "./supabase"

export type Material = Tables<"materials">
export type MaterialInsert = TablesInsert<"materials">
export type MaterialUpdate = TablesUpdate<"materials">

export type MaterialType =
    | "wax"
    | "fragrance"
    | "dye"
    | "wick"
    | "container"

export type PurchaseUnit = "g" | "ml" | "pcs"