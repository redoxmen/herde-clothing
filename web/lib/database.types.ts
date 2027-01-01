
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "activity_log": {
                  Row: {
                    "action": string,"actor_id": string | null,"after": Json | null,"before": Json | null,"created_at": string,"id": string,"target": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"actor_id"?: string | null,"after"?: Json | null,"before"?: Json | null,"created_at"?: string,"id"?: string,"target"?: string | null
                  }
                  Update: {
                    "action"?: string,"actor_id"?: string | null,"after"?: Json | null,"before"?: Json | null,"created_at"?: string,"id"?: string,"target"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"addresses": {
                  Row: {
                    "city": string,"created_at": string,"full_name": string,"id": string,"is_default": boolean,"line1": string,"line2": string | null,"phone": string,"pincode": string,"state": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "city": string,"created_at"?: string,"full_name": string,"id"?: string,"is_default"?: boolean,"line1": string,"line2"?: string | null,"phone": string,"pincode": string,"state": string,"user_id": string
                  }
                  Update: {
                    "city"?: string,"created_at"?: string,"full_name"?: string,"id"?: string,"is_default"?: boolean,"line1"?: string,"line2"?: string | null,"phone"?: string,"pincode"?: string,"state"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"collections": {
                  Row: {
                    "created_at": string,"description": string | null,"id": string,"image_path": string | null,"is_active": boolean,"position": number,"slug": string,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"description"?: string | null,"id"?: string,"image_path"?: string | null,"is_active"?: boolean,"position"?: number,"slug": string,"title": string
                  }
                  Update: {
                    "created_at"?: string,"description"?: string | null,"id"?: string,"image_path"?: string | null,"is_active"?: boolean,"position"?: number,"slug"?: string,"title"?: string
                  }
                  Relationships: [
                    
                  ]
                },"coupons": {
                  Row: {
                    "code": string,"expires_at": string | null,"is_active": boolean,"kind": string,"max_uses": number | null,"min_subtotal": number,"used": number,"value": number
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"expires_at"?: string | null,"is_active"?: boolean,"kind": string,"max_uses"?: number | null,"min_subtotal"?: number,"used"?: number,"value": number
                  }
                  Update: {
                    "code"?: string,"expires_at"?: string | null,"is_active"?: boolean,"kind"?: string,"max_uses"?: number | null,"min_subtotal"?: number,"used"?: number,"value"?: number
                  }
                  Relationships: [
                    
                  ]
                },"order_items": {
                  Row: {
                    "id": string,"image_path": string | null,"name": string,"order_id": string,"product_id": string | null,"qty": number,"size_label": string,"unit_price": number,"variant_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"image_path"?: string | null,"name": string,"order_id": string,"product_id"?: string | null,"qty": number,"size_label": string,"unit_price": number,"variant_id"?: string | null
                  }
                  Update: {
                    "id"?: string,"image_path"?: string | null,"name"?: string,"order_id"?: string,"product_id"?: string | null,"qty"?: number,"size_label"?: string,"unit_price"?: number,"variant_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "order_items_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_items_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "order_items_variant_id_fkey"
      columns: ["variant_id"]
isOneToOne: false
      referencedRelation: "product_variants"
      referencedColumns: ["id"]
    }
                  ]
                },"orders": {
                  Row: {
                    "admin_note": string | null,"coupon_code": string | null,"created_at": string,"delivery_fee": number,"discount": number,"guest_email": string | null,"guest_phone": string | null,"id": string,"needs_review": boolean,"order_no": string,"ship_city": string,"ship_line1": string,"ship_line2": string | null,"ship_name": string,"ship_phone": string,"ship_pincode": string,"ship_state": string,"status": string,"subtotal": number,"total": number,"tracking_no": string | null,"updated_at": string,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "admin_note"?: string | null,"coupon_code"?: string | null,"created_at"?: string,"delivery_fee"?: number,"discount"?: number,"guest_email"?: string | null,"guest_phone"?: string | null,"id"?: string,"needs_review"?: boolean,"order_no"?: string,"ship_city": string,"ship_line1": string,"ship_line2"?: string | null,"ship_name": string,"ship_phone": string,"ship_pincode": string,"ship_state": string,"status"?: string,"subtotal": number,"total": number,"tracking_no"?: string | null,"updated_at"?: string,"user_id"?: string | null
                  }
                  Update: {
                    "admin_note"?: string | null,"coupon_code"?: string | null,"created_at"?: string,"delivery_fee"?: number,"discount"?: number,"guest_email"?: string | null,"guest_phone"?: string | null,"id"?: string,"needs_review"?: boolean,"order_no"?: string,"ship_city"?: string,"ship_line1"?: string,"ship_line2"?: string | null,"ship_name"?: string,"ship_phone"?: string,"ship_pincode"?: string,"ship_state"?: string,"status"?: string,"subtotal"?: number,"total"?: number,"tracking_no"?: string | null,"updated_at"?: string,"user_id"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"payment_events": {
                  Row: {
                    "event_id": string,"order_id": string | null,"payload": Json | null,"received_at": string,"type": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "event_id": string,"order_id"?: string | null,"payload"?: Json | null,"received_at"?: string,"type"?: string | null
                  }
                  Update: {
                    "event_id"?: string,"order_id"?: string | null,"payload"?: Json | null,"received_at"?: string,"type"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "payment_events_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    }
                  ]
                },"payments": {
                  Row: {
                    "amount": number,"created_at": string,"id": string,"method": string | null,"order_id": string,"razorpay_order_id": string | null,"razorpay_payment_id": string | null,"status": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount": number,"created_at"?: string,"id"?: string,"method"?: string | null,"order_id": string,"razorpay_order_id"?: string | null,"razorpay_payment_id"?: string | null,"status"?: string
                  }
                  Update: {
                    "amount"?: number,"created_at"?: string,"id"?: string,"method"?: string | null,"order_id"?: string,"razorpay_order_id"?: string | null,"razorpay_payment_id"?: string | null,"status"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "payments_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    }
                  ]
                },"product_collections": {
                  Row: {
                    "collection_id": string,"product_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "collection_id": string,"product_id": string
                  }
                  Update: {
                    "collection_id"?: string,"product_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_collections_collection_id_fkey"
      columns: ["collection_id"]
isOneToOne: false
      referencedRelation: "collections"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "product_collections_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"product_images": {
                  Row: {
                    "alt": string | null,"id": string,"position": number,"product_id": string,"storage_path": string
                  }
                  ComputedFields: never
                  Insert: {
                    "alt"?: string | null,"id"?: string,"position"?: number,"product_id": string,"storage_path": string
                  }
                  Update: {
                    "alt"?: string | null,"id"?: string,"position"?: number,"product_id"?: string,"storage_path"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_images_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"product_variants": {
                  Row: {
                    "id": string,"position": number,"product_id": string,"size_label": string,"stock": number
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"position"?: number,"product_id": string,"size_label": string,"stock"?: number
                  }
                  Update: {
                    "id"?: string,"position"?: number,"product_id"?: string,"size_label"?: string,"stock"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_variants_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"products": {
                  Row: {
                    "compare_price": number | null,"created_at": string,"description": string | null,"id": string,"is_active": boolean,"is_new": boolean,"name": string,"price": number,"slug": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "compare_price"?: number | null,"created_at"?: string,"description"?: string | null,"id"?: string,"is_active"?: boolean,"is_new"?: boolean,"name": string,"price": number,"slug": string,"updated_at"?: string
                  }
                  Update: {
                    "compare_price"?: number | null,"created_at"?: string,"description"?: string | null,"id"?: string,"is_active"?: boolean,"is_new"?: boolean,"name"?: string,"price"?: number,"slug"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"profiles": {
                  Row: {
                    "created_at": string,"full_name": string | null,"id": string,"phone": string | null,"role": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"full_name"?: string | null,"id": string,"phone"?: string | null,"role"?: string
                  }
                  Update: {
                    "created_at"?: string,"full_name"?: string | null,"id"?: string,"phone"?: string | null,"role"?: string
                  }
                  Relationships: [
                    
                  ]
                },"return_items": {
                  Row: {
                    "id": string,"order_item_id": string,"qty": number,"return_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"order_item_id": string,"qty": number,"return_id": string
                  }
                  Update: {
                    "id"?: string,"order_item_id"?: string,"qty"?: number,"return_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "return_items_order_item_id_fkey"
      columns: ["order_item_id"]
isOneToOne: false
      referencedRelation: "order_items"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "return_items_return_id_fkey"
      columns: ["return_id"]
isOneToOne: false
      referencedRelation: "returns"
      referencedColumns: ["id"]
    }
                  ]
                },"returns": {
                  Row: {
                    "created_at": string,"id": string,"order_id": string,"photo_path": string | null,"reason": string | null,"refund_amount": number | null,"status": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"order_id": string,"photo_path"?: string | null,"reason"?: string | null,"refund_amount"?: number | null,"status"?: string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"order_id"?: string,"photo_path"?: string | null,"reason"?: string | null,"refund_amount"?: number | null,"status"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "returns_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    }
                  ]
                },"settings": {
                  Row: {
                    "key": string,"updated_at": string,"value": NonNullable<Json>
                  }
                  ComputedFields: never
                  Insert: {
                    "key": string,"updated_at"?: string,"value": NonNullable<Json>
                  }
                  Update: {
                    "key"?: string,"updated_at"?: string,"value"?: NonNullable<Json>
                  }
                  Relationships: [
                    
                  ]
                },"stock_holds": {
                  Row: {
                    "created_at": string,"expires_at": string,"id": string,"order_id": string,"qty": number,"variant_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"expires_at"?: string,"id"?: string,"order_id": string,"qty": number,"variant_id": string
                  }
                  Update: {
                    "created_at"?: string,"expires_at"?: string,"id"?: string,"order_id"?: string,"qty"?: number,"variant_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "stock_holds_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "stock_holds_variant_id_fkey"
      columns: ["variant_id"]
isOneToOne: false
      referencedRelation: "product_variants"
      referencedColumns: ["id"]
    }
                  ]
                },"wishlists": {
                  Row: {
                    "created_at": string,"product_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"product_id": string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"product_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "wishlists_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "cancel_unpaid_order":
{ Args: { "p_order_id": string }; Returns: boolean
                           },
"confirm_order_stock":
{ Args: { "p_order_id": string }; Returns: string
                           },
"hold_stock":
{ Args: { "p_minutes"?: number,"p_order_id": string,"p_qty": number,"p_variant_id": string }; Returns: boolean
                           },
"is_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"mark_order_paid":
{ Args: { "p_order_id": string }; Returns: string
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

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            
          }
        }
} as const
