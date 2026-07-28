export type InventoryEventType =
  'added' | 'removed' | 'moved' | 'corrected' | 'deleted'

export interface Database {
  public: {
    Tables: {
      rooms: {
        Row: { id: string; name: string; code: string; created_at: string }
        Insert: { id?: string; name: string; code: string; created_at?: string }
        Update: {
          id?: string
          name?: string
          code?: string
          created_at?: string
        }
        Relationships: []
      }
      boxes: {
        Row: {
          id: string
          room_id: string
          label: string
          location_detail: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          room_id: string
          label: string
          location_detail?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          room_id?: string
          label?: string
          location_detail?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      categories: {
        Row: { id: string; name: string; created_at: string }
        Insert: { id?: string; name: string; created_at?: string }
        Update: { id?: string; name?: string; created_at?: string }
        Relationships: []
      }
      products: {
        Row: {
          id: string
          name: string
          category_id: string
          note: string | null
          deleted_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          category_id: string
          note?: string | null
          deleted_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          category_id?: string
          note?: string | null
          deleted_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      inventory: {
        Row: {
          product_id: string
          box_id: string
          quantity: number
          updated_at: string
        }
        Insert: {
          product_id: string
          box_id: string
          quantity: number
          updated_at?: string
        }
        Update: {
          product_id?: string
          box_id?: string
          quantity?: number
          updated_at?: string
        }
        Relationships: []
      }
      inventory_events: {
        Row: {
          id: string
          product_id: string
          event_type: InventoryEventType
          box_id: string | null
          from_box_id: string | null
          to_box_id: string | null
          quantity_delta: number | null
          note: string | null
          created_at: string
        }
        Insert: {
          id?: string
          product_id: string
          event_type: InventoryEventType
          box_id?: string | null
          from_box_id?: string | null
          to_box_id?: string | null
          quantity_delta?: number | null
          note?: string | null
          created_at?: string
        }
        // Kein Update vorgesehen: item_events hat bewusst keine update-Policy (siehe Migration).
        Update: {
          id?: string
          product_id?: string
          event_type?: InventoryEventType
          box_id?: string | null
          from_box_id?: string | null
          to_box_id?: string | null
          quantity_delta?: number | null
          note?: string | null
          created_at?: string
        }
        Relationships: []
      }
      feedback: {
        Row: {
          id: string
          message: string
          done: boolean
          created_at: string
          done_at: string | null
        }
        Insert: {
          id?: string
          message: string
          done?: boolean
          created_at?: string
          done_at?: string | null
        }
        Update: {
          id?: string
          message?: string
          done?: boolean
          created_at?: string
          done_at?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      box_former_contents: {
        Row: { box_id: string; product_id: string }
        Relationships: []
      }
    }
    Functions: {
      next_box_id: {
        Args: { p_room_id: string; p_room_code: string }
        Returns: string
      }
      add_inventory_item: {
        Args: {
          p_box_id: string
          p_quantity: number
          p_product_id?: string | null
          p_new_product_name?: string | null
          p_new_product_category_id?: string | null
          p_new_product_note?: string | null
        }
        Returns: string
      }
      remove_inventory_item: {
        Args: {
          p_box_id: string
          p_product_id: string
          p_quantity: number
        }
        Returns: undefined
      }
      delete_product: {
        Args: { p_product_id: string }
        Returns: undefined
      }
    }
  }
}
