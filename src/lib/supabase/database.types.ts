/**
 * Generated database types for the public schema. Do not edit by hand.
 *
 * Regenerate after a migration with the local stack running:
 *   npx supabase gen types typescript --local --schema public \
 *     > src/lib/supabase/database.types.ts
 *   npx prettier --write src/lib/supabase/database.types.ts
 *
 * The Supabase clients are typed with this (createClient<Database>), so a query
 * like supabase.from("invoices").select() is checked against the real columns.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      account_members: {
        Row: {
          account_id: string;
          created_at: string;
          is_lead: boolean;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          account_id: string;
          created_at?: string;
          is_lead?: boolean;
          user_id: string;
        };
        Update: {
          account_id?: string;
          created_at?: string;
          is_lead?: boolean;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "account_members_account_id_fkey";
            columns: ["account_id"];
            isOneToOne: false;
            referencedRelation: "accounts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "account_members_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      accounts: {
        Row: {
          archived_at: string | null;
          created_at: string;
          id: string;
          is_demo: boolean;
          name: string;
        };
        ComputedFields: never;
        Insert: {
          archived_at?: string | null;
          created_at?: string;
          id?: string;
          is_demo?: boolean;
          name: string;
        };
        Update: {
          archived_at?: string | null;
          created_at?: string;
          id?: string;
          is_demo?: boolean;
          name?: string;
        };
        Relationships: [];
      };
      api_keys: {
        Row: {
          created_at: string;
          created_by: string | null;
          id: string;
          last_used_at: string | null;
          name: string;
          prefix: string;
          status: string;
          token_hash: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          last_used_at?: string | null;
          name: string;
          prefix: string;
          status?: string;
          token_hash: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          id?: string;
          last_used_at?: string | null;
          name?: string;
          prefix?: string;
          status?: string;
          token_hash?: string;
        };
        Relationships: [
          {
            foreignKeyName: "api_keys_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      approvals: {
        Row: {
          account_id: string;
          brand_id: string | null;
          created_at: string;
          decided_at: string | null;
          decided_by: string | null;
          id: string;
          item: string;
          kind: string | null;
          status: string;
          submitted_at: string;
          waiting_on: string | null;
        };
        ComputedFields: never;
        Insert: {
          account_id: string;
          brand_id?: string | null;
          created_at?: string;
          decided_at?: string | null;
          decided_by?: string | null;
          id?: string;
          item: string;
          kind?: string | null;
          status?: string;
          submitted_at?: string;
          waiting_on?: string | null;
        };
        Update: {
          account_id?: string;
          brand_id?: string | null;
          created_at?: string;
          decided_at?: string | null;
          decided_by?: string | null;
          id?: string;
          item?: string;
          kind?: string | null;
          status?: string;
          submitted_at?: string;
          waiting_on?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "approvals_account_id_fkey";
            columns: ["account_id"];
            isOneToOne: false;
            referencedRelation: "accounts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "approvals_brand_id_fkey";
            columns: ["brand_id"];
            isOneToOne: false;
            referencedRelation: "brands";
            referencedColumns: ["id"];
          },
        ];
      };
      audit_log: {
        Row: {
          account_id: string | null;
          action: string;
          actor_email: string | null;
          actor_id: string | null;
          at: string;
          detail: Json | null;
          id: string;
          target: string | null;
        };
        ComputedFields: never;
        Insert: {
          account_id?: string | null;
          action: string;
          actor_email?: string | null;
          actor_id?: string | null;
          at?: string;
          detail?: Json | null;
          id?: string;
          target?: string | null;
        };
        Update: {
          account_id?: string | null;
          action?: string;
          actor_email?: string | null;
          actor_id?: string | null;
          at?: string;
          detail?: Json | null;
          id?: string;
          target?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "audit_log_account_id_fkey";
            columns: ["account_id"];
            isOneToOne: false;
            referencedRelation: "accounts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "audit_log_actor_id_fkey";
            columns: ["actor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      brands: {
        Row: {
          account_id: string;
          archived_at: string | null;
          created_at: string;
          id: string;
          lead: string | null;
          name: string;
          slug: string;
        };
        ComputedFields: never;
        Insert: {
          account_id: string;
          archived_at?: string | null;
          created_at?: string;
          id?: string;
          lead?: string | null;
          name: string;
          slug: string;
        };
        Update: {
          account_id?: string;
          archived_at?: string | null;
          created_at?: string;
          id?: string;
          lead?: string | null;
          name?: string;
          slug?: string;
        };
        Relationships: [
          {
            foreignKeyName: "brands_account_id_fkey";
            columns: ["account_id"];
            isOneToOne: false;
            referencedRelation: "accounts";
            referencedColumns: ["id"];
          },
        ];
      };
      campaigns: {
        Row: {
          account_id: string;
          archived_at: string | null;
          brand_id: string | null;
          created_at: string;
          delivered_count: number;
          id: string;
          name: string;
          status: string;
          total_count: number;
          window_label: string | null;
        };
        ComputedFields: never;
        Insert: {
          account_id: string;
          archived_at?: string | null;
          brand_id?: string | null;
          created_at?: string;
          delivered_count?: number;
          id?: string;
          name: string;
          status?: string;
          total_count?: number;
          window_label?: string | null;
        };
        Update: {
          account_id?: string;
          archived_at?: string | null;
          brand_id?: string | null;
          created_at?: string;
          delivered_count?: number;
          id?: string;
          name?: string;
          status?: string;
          total_count?: number;
          window_label?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "campaigns_account_id_fkey";
            columns: ["account_id"];
            isOneToOne: false;
            referencedRelation: "accounts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "campaigns_brand_id_fkey";
            columns: ["brand_id"];
            isOneToOne: false;
            referencedRelation: "brands";
            referencedColumns: ["id"];
          },
        ];
      };
      client_configs: {
        Row: {
          accent: string | null;
          account_id: string;
          display_name: string;
          features: string[];
          kind: string;
          nav_labels: NonNullable<Json>;
          updated_at: string;
          workspace_label: string;
        };
        ComputedFields: never;
        Insert: {
          accent?: string | null;
          account_id: string;
          display_name: string;
          features?: string[];
          kind?: string;
          nav_labels?: NonNullable<Json>;
          updated_at?: string;
          workspace_label: string;
        };
        Update: {
          accent?: string | null;
          account_id?: string;
          display_name?: string;
          features?: string[];
          kind?: string;
          nav_labels?: NonNullable<Json>;
          updated_at?: string;
          workspace_label?: string;
        };
        Relationships: [
          {
            foreignKeyName: "client_configs_account_id_fkey";
            columns: ["account_id"];
            isOneToOne: true;
            referencedRelation: "accounts";
            referencedColumns: ["id"];
          },
        ];
      };
      client_contacts: {
        Row: {
          access: string;
          account_id: string;
          archived_at: string | null;
          brand_id: string | null;
          created_at: string;
          id: string;
          last_active_at: string | null;
          name: string;
          role: string | null;
        };
        ComputedFields: never;
        Insert: {
          access?: string;
          account_id: string;
          archived_at?: string | null;
          brand_id?: string | null;
          created_at?: string;
          id?: string;
          last_active_at?: string | null;
          name: string;
          role?: string | null;
        };
        Update: {
          access?: string;
          account_id?: string;
          archived_at?: string | null;
          brand_id?: string | null;
          created_at?: string;
          id?: string;
          last_active_at?: string | null;
          name?: string;
          role?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "client_contacts_account_id_fkey";
            columns: ["account_id"];
            isOneToOne: false;
            referencedRelation: "accounts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_contacts_brand_id_fkey";
            columns: ["brand_id"];
            isOneToOne: false;
            referencedRelation: "brands";
            referencedColumns: ["id"];
          },
        ];
      };
      client_integrations: {
        Row: {
          account_id: string;
          integration_key: string;
          last_synced_at: string | null;
          status: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          account_id: string;
          integration_key: string;
          last_synced_at?: string | null;
          status?: string;
          updated_at?: string;
        };
        Update: {
          account_id?: string;
          integration_key?: string;
          last_synced_at?: string | null;
          status?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "client_integrations_account_id_fkey";
            columns: ["account_id"];
            isOneToOne: false;
            referencedRelation: "accounts";
            referencedColumns: ["id"];
          },
        ];
      };
      content_posts: {
        Row: {
          account_id: string;
          brand_id: string | null;
          caption: string | null;
          created_at: string;
          id: string;
          platform: string | null;
          scheduled_at: string;
          status: string;
        };
        ComputedFields: never;
        Insert: {
          account_id: string;
          brand_id?: string | null;
          caption?: string | null;
          created_at?: string;
          id?: string;
          platform?: string | null;
          scheduled_at: string;
          status?: string;
        };
        Update: {
          account_id?: string;
          brand_id?: string | null;
          caption?: string | null;
          created_at?: string;
          id?: string;
          platform?: string | null;
          scheduled_at?: string;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "content_posts_account_id_fkey";
            columns: ["account_id"];
            isOneToOne: false;
            referencedRelation: "accounts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "content_posts_brand_id_fkey";
            columns: ["brand_id"];
            isOneToOne: false;
            referencedRelation: "brands";
            referencedColumns: ["id"];
          },
        ];
      };
      deliverables: {
        Row: {
          account_id: string;
          archived_at: string | null;
          brand_id: string | null;
          channel: string | null;
          created_at: string;
          due_date: string | null;
          id: string;
          owner: string | null;
          stage: string | null;
          status: string;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          account_id: string;
          archived_at?: string | null;
          brand_id?: string | null;
          channel?: string | null;
          created_at?: string;
          due_date?: string | null;
          id?: string;
          owner?: string | null;
          stage?: string | null;
          status?: string;
          title: string;
        };
        Update: {
          account_id?: string;
          archived_at?: string | null;
          brand_id?: string | null;
          channel?: string | null;
          created_at?: string;
          due_date?: string | null;
          id?: string;
          owner?: string | null;
          stage?: string | null;
          status?: string;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "deliverables_account_id_fkey";
            columns: ["account_id"];
            isOneToOne: false;
            referencedRelation: "accounts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "deliverables_brand_id_fkey";
            columns: ["brand_id"];
            isOneToOne: false;
            referencedRelation: "brands";
            referencedColumns: ["id"];
          },
        ];
      };
      invitations: {
        Row: {
          accepted_at: string | null;
          account_id: string | null;
          created_at: string;
          email: string;
          id: string;
          invited_by: string | null;
          role_id: string;
          status: string;
          token: string;
        };
        ComputedFields: never;
        Insert: {
          accepted_at?: string | null;
          account_id?: string | null;
          created_at?: string;
          email: string;
          id?: string;
          invited_by?: string | null;
          role_id: string;
          status?: string;
          token?: string;
        };
        Update: {
          accepted_at?: string | null;
          account_id?: string | null;
          created_at?: string;
          email?: string;
          id?: string;
          invited_by?: string | null;
          role_id?: string;
          status?: string;
          token?: string;
        };
        Relationships: [
          {
            foreignKeyName: "invitations_account_id_fkey";
            columns: ["account_id"];
            isOneToOne: false;
            referencedRelation: "accounts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "invitations_invited_by_fkey";
            columns: ["invited_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "invitations_role_id_fkey";
            columns: ["role_id"];
            isOneToOne: false;
            referencedRelation: "roles";
            referencedColumns: ["id"];
          },
        ];
      };
      invoices: {
        Row: {
          account_id: string;
          amount_pence: number;
          brand_id: string | null;
          created_at: string;
          currency: string;
          due_date: string | null;
          id: string;
          number: string;
          period: string | null;
          status: string;
        };
        ComputedFields: never;
        Insert: {
          account_id: string;
          amount_pence: number;
          brand_id?: string | null;
          created_at?: string;
          currency?: string;
          due_date?: string | null;
          id?: string;
          number: string;
          period?: string | null;
          status?: string;
        };
        Update: {
          account_id?: string;
          amount_pence?: number;
          brand_id?: string | null;
          created_at?: string;
          currency?: string;
          due_date?: string | null;
          id?: string;
          number?: string;
          period?: string | null;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "invoices_account_id_fkey";
            columns: ["account_id"];
            isOneToOne: false;
            referencedRelation: "accounts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "invoices_brand_id_fkey";
            columns: ["brand_id"];
            isOneToOne: false;
            referencedRelation: "brands";
            referencedColumns: ["id"];
          },
        ];
      };
      legal_documents: {
        Row: {
          body: string;
          created_at: string;
          effective_date: string | null;
          id: string;
          slug: string;
          status: string;
          title: string;
          updated_at: string;
          updated_by: string | null;
          version: number;
        };
        ComputedFields: never;
        Insert: {
          body?: string;
          created_at?: string;
          effective_date?: string | null;
          id?: string;
          slug: string;
          status?: string;
          title: string;
          updated_at?: string;
          updated_by?: string | null;
          version?: number;
        };
        Update: {
          body?: string;
          created_at?: string;
          effective_date?: string | null;
          id?: string;
          slug?: string;
          status?: string;
          title?: string;
          updated_at?: string;
          updated_by?: string | null;
          version?: number;
        };
        Relationships: [
          {
            foreignKeyName: "legal_documents_updated_by_fkey";
            columns: ["updated_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      permissions: {
        Row: {
          description: string;
          id: string;
          staff_only: boolean;
        };
        ComputedFields: never;
        Insert: {
          description: string;
          id: string;
          staff_only?: boolean;
        };
        Update: {
          description?: string;
          id?: string;
          staff_only?: boolean;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          archived_at: string | null;
          created_at: string;
          email: string;
          full_name: string | null;
          id: string;
          permission_grants: string[];
          permission_revokes: string[];
          role_id: string;
        };
        ComputedFields: never;
        Insert: {
          archived_at?: string | null;
          created_at?: string;
          email: string;
          full_name?: string | null;
          id: string;
          permission_grants?: string[];
          permission_revokes?: string[];
          role_id: string;
        };
        Update: {
          archived_at?: string | null;
          created_at?: string;
          email?: string;
          full_name?: string | null;
          id?: string;
          permission_grants?: string[];
          permission_revokes?: string[];
          role_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_role_id_fkey";
            columns: ["role_id"];
            isOneToOne: false;
            referencedRelation: "roles";
            referencedColumns: ["id"];
          },
        ];
      };
      reports: {
        Row: {
          account_id: string;
          brand_id: string | null;
          created_at: string;
          delta_pct: number | null;
          engagement: number | null;
          id: string;
          period_label: string;
          reach: number | null;
          status: string;
        };
        ComputedFields: never;
        Insert: {
          account_id: string;
          brand_id?: string | null;
          created_at?: string;
          delta_pct?: number | null;
          engagement?: number | null;
          id?: string;
          period_label: string;
          reach?: number | null;
          status?: string;
        };
        Update: {
          account_id?: string;
          brand_id?: string | null;
          created_at?: string;
          delta_pct?: number | null;
          engagement?: number | null;
          id?: string;
          period_label?: string;
          reach?: number | null;
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "reports_account_id_fkey";
            columns: ["account_id"];
            isOneToOne: false;
            referencedRelation: "accounts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_brand_id_fkey";
            columns: ["brand_id"];
            isOneToOne: false;
            referencedRelation: "brands";
            referencedColumns: ["id"];
          },
        ];
      };
      role_permissions: {
        Row: {
          permission_id: string;
          role_id: string;
        };
        ComputedFields: never;
        Insert: {
          permission_id: string;
          role_id: string;
        };
        Update: {
          permission_id?: string;
          role_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_id_fkey";
            columns: ["permission_id"];
            isOneToOne: false;
            referencedRelation: "permissions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "role_permissions_role_id_fkey";
            columns: ["role_id"];
            isOneToOne: false;
            referencedRelation: "roles";
            referencedColumns: ["id"];
          },
        ];
      };
      roles: {
        Row: {
          id: string;
          kind: string;
          label: string;
          rank: number;
        };
        ComputedFields: never;
        Insert: {
          id: string;
          kind: string;
          label: string;
          rank: number;
        };
        Update: {
          id?: string;
          kind?: string;
          label?: string;
          rank?: number;
        };
        Relationships: [];
      };
      scope_lines: {
        Row: {
          account_id: string;
          brand_id: string | null;
          created_at: string;
          delivered: number;
          id: string;
          sold: number;
        };
        ComputedFields: never;
        Insert: {
          account_id: string;
          brand_id?: string | null;
          created_at?: string;
          delivered?: number;
          id?: string;
          sold?: number;
        };
        Update: {
          account_id?: string;
          brand_id?: string | null;
          created_at?: string;
          delivered?: number;
          id?: string;
          sold?: number;
        };
        Relationships: [
          {
            foreignKeyName: "scope_lines_account_id_fkey";
            columns: ["account_id"];
            isOneToOne: false;
            referencedRelation: "accounts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "scope_lines_brand_id_fkey";
            columns: ["brand_id"];
            isOneToOne: false;
            referencedRelation: "brands";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      log_event: {
        Args: {
          p_account: string;
          p_action: string;
          p_detail?: Json;
          p_target?: string;
        };
        Returns: undefined;
      };
      my_access: { Args: Record<PropertyKey, never>; Returns: Json };
      purge_archived: {
        Args: { p_older_than?: string };
        Returns: {
          accounts_deleted: number;
          profiles_deleted: number;
        }[];
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
