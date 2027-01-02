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
    PostgrestVersion: "14.15"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      ab_tests: {
        Row: {
          auto_promote: boolean
          completed_at: string | null
          created_at: string
          holdout_percent: number
          id: string
          min_sample_size: number
          name: string
          recipient_email: string | null
          segment_filters: NonNullable<Json>
          started_at: string | null
          stat_method: string
          status: string
          updated_at: string
          user_id: string
          variant_a_body: string | null
          variant_a_clicks: number
          variant_a_opens: number
          variant_a_sends: number
          variant_a_subject: string
          variant_b_body: string | null
          variant_b_clicks: number
          variant_b_opens: number
          variant_b_sends: number
          variant_b_subject: string
          version: number
          winner: string | null
          winner_promoted_at: string | null
        }
        ComputedFields: never
        Insert: {
          auto_promote?: boolean
          completed_at?: string | null
          created_at?: string
          holdout_percent?: number
          id?: string
          min_sample_size?: number
          name: string
          recipient_email?: string | null
          segment_filters?: NonNullable<Json>
          started_at?: string | null
          stat_method?: string
          status?: string
          updated_at?: string
          user_id: string
          variant_a_body?: string | null
          variant_a_clicks?: number
          variant_a_opens?: number
          variant_a_sends?: number
          variant_a_subject: string
          variant_b_body?: string | null
          variant_b_clicks?: number
          variant_b_opens?: number
          variant_b_sends?: number
          variant_b_subject: string
          version?: number
          winner?: string | null
          winner_promoted_at?: string | null
        }
        Update: {
          auto_promote?: boolean
          completed_at?: string | null
          created_at?: string
          holdout_percent?: number
          id?: string
          min_sample_size?: number
          name?: string
          recipient_email?: string | null
          segment_filters?: NonNullable<Json>
          started_at?: string | null
          stat_method?: string
          status?: string
          updated_at?: string
          user_id?: string
          variant_a_body?: string | null
          variant_a_clicks?: number
          variant_a_opens?: number
          variant_a_sends?: number
          variant_a_subject?: string
          variant_b_body?: string | null
          variant_b_clicks?: number
          variant_b_opens?: number
          variant_b_sends?: number
          variant_b_subject?: string
          version?: number
          winner?: string | null
          winner_promoted_at?: string | null
        }
        Relationships: []
      }
      active_sessions: {
        Row: {
          created_at: string
          device_info: Json | null
          expires_at: string
          id: string
          ip_address: string | null
          last_activity_at: string
          session_token: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_info?: Json | null
          expires_at: string
          id?: string
          ip_address?: string | null
          last_activity_at?: string
          session_token: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          device_info?: Json | null
          expires_at?: string
          id?: string
          ip_address?: string | null
          last_activity_at?: string
          session_token?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      alert_dispatch_log: {
        Row: {
          admin_count: number | null
          channel: string
          channels: string[] | null
          dispatched_at: string
          error_message: string | null
          event_id: string | null
          id: string
          security_event_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          admin_count?: number | null
          channel: string
          channels?: string[] | null
          dispatched_at?: string
          error_message?: string | null
          event_id?: string | null
          id?: string
          security_event_id: string
          status: string
        }
        Update: {
          admin_count?: number | null
          channel?: string
          channels?: string[] | null
          dispatched_at?: string
          error_message?: string | null
          event_id?: string | null
          id?: string
          security_event_id?: string
          status?: string
        }
        Relationships: []
      }
      alert_thresholds: {
        Row: {
          bounce_rate_critical: number | null
          bounce_rate_warning: number | null
          created_at: string
          id: string
          low_delivery_rate: number | null
          low_open_rate: number | null
          updated_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          bounce_rate_critical?: number | null
          bounce_rate_warning?: number | null
          created_at?: string
          id?: string
          low_delivery_rate?: number | null
          low_open_rate?: number | null
          updated_at?: string
          user_id: string
          version?: number
        }
        Update: {
          bounce_rate_critical?: number | null
          bounce_rate_warning?: number | null
          created_at?: string
          id?: string
          low_delivery_rate?: number | null
          low_open_rate?: number | null
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: []
      }
      api_keys: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          key: string
          last_used_at: string | null
          name: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          key: string
          last_used_at?: string | null
          name?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          key?: string
          last_used_at?: string | null
          name?: string | null
          user_id?: string
        }
        Relationships: []
      }
      audit_config: {
        Row: {
          business_hours_end: number
          business_hours_start: number
          created_at: string
          id: string
          internal_domains: string[]
          timezone: string
          updated_at: string
          version: number
          volume_threshold_daily: number
          volume_threshold_hourly: number
        }
        ComputedFields: never
        Insert: {
          business_hours_end?: number
          business_hours_start?: number
          created_at?: string
          id?: string
          internal_domains?: string[]
          timezone?: string
          updated_at?: string
          version?: number
          volume_threshold_daily?: number
          volume_threshold_hourly?: number
        }
        Update: {
          business_hours_end?: number
          business_hours_start?: number
          created_at?: string
          id?: string
          internal_domains?: string[]
          timezone?: string
          updated_at?: string
          version?: number
          volume_threshold_daily?: number
          volume_threshold_hourly?: number
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          created_at: string
          description: string | null
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          severity: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      audit_logs_2026_06: {
        Row: {
          created_at: string
          description: string | null
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          severity: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      audit_logs_2026_07: {
        Row: {
          created_at: string
          description: string | null
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          severity: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      audit_logs_2026_08: {
        Row: {
          created_at: string
          description: string | null
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          severity: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      audit_logs_2026_09: {
        Row: {
          created_at: string
          description: string | null
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          severity: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      audit_logs_2026_10: {
        Row: {
          created_at: string
          description: string | null
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          severity: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      audit_logs_2026_11: {
        Row: {
          created_at: string
          description: string | null
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          severity: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      audit_logs_2026_12: {
        Row: {
          created_at: string
          description: string | null
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          severity: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      audit_logs_2027_01: {
        Row: {
          created_at: string
          description: string | null
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          severity: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      audit_logs_2027_02: {
        Row: {
          created_at: string
          description: string | null
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          severity: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      audit_logs_2027_03: {
        Row: {
          created_at: string
          description: string | null
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          severity: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      audit_logs_2027_04: {
        Row: {
          created_at: string
          description: string | null
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          severity: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      audit_logs_default: {
        Row: {
          created_at: string
          description: string | null
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          severity: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      bitrix24_config: {
        Row: {
          auto_create_deals: boolean
          auto_register_activities: boolean
          auto_sync_contacts: boolean
          created_at: string
          default_deal_category: string
          default_deal_stage: string
          enabled: boolean
          id: string
          send_notifications: boolean
          updated_at: string
          user_id: string
          version: number
          webhook_url: string | null
        }
        ComputedFields: never
        Insert: {
          auto_create_deals?: boolean
          auto_register_activities?: boolean
          auto_sync_contacts?: boolean
          created_at?: string
          default_deal_category?: string
          default_deal_stage?: string
          enabled?: boolean
          id?: string
          send_notifications?: boolean
          updated_at?: string
          user_id: string
          version?: number
          webhook_url?: string | null
        }
        Update: {
          auto_create_deals?: boolean
          auto_register_activities?: boolean
          auto_sync_contacts?: boolean
          created_at?: string
          default_deal_category?: string
          default_deal_stage?: string
          enabled?: boolean
          id?: string
          send_notifications?: boolean
          updated_at?: string
          user_id?: string
          version?: number
          webhook_url?: string | null
        }
        Relationships: []
      }
      bitrix24_sync_logs: {
        Row: {
          action: string
          created_at: string
          email: string | null
          entity_id: string | null
          entity_type: string | null
          error_message: string | null
          id: string
          metadata: Json | null
          request_data: Json | null
          response_data: Json | null
          success: boolean
          tracking_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          email?: string | null
          entity_id?: string | null
          entity_type?: string | null
          error_message?: string | null
          id?: string
          metadata?: Json | null
          request_data?: Json | null
          response_data?: Json | null
          success?: boolean
          tracking_id?: string | null
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string
          email?: string | null
          entity_id?: string | null
          entity_type?: string | null
          error_message?: string | null
          id?: string
          metadata?: Json | null
          request_data?: Json | null
          response_data?: Json | null
          success?: boolean
          tracking_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      blocked_ips: {
        Row: {
          blocked_at: string
          blocked_by: string | null
          created_at: string
          expires_at: string | null
          id: string
          ip_address: string
          is_permanent: boolean | null
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          blocked_at?: string
          blocked_by?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          ip_address: string
          is_permanent?: boolean | null
          metadata?: Json | null
          reason: string
        }
        Update: {
          blocked_at?: string
          blocked_by?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          ip_address?: string
          is_permanent?: boolean | null
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      bounce_alerts: {
        Row: {
          alert_type: string
          bounce_rate: number
          created_at: string
          domain: string
          id: string
          is_read: boolean | null
          is_resolved: boolean | null
          resolved_at: string | null
          threshold: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          alert_type?: string
          bounce_rate: number
          created_at?: string
          domain: string
          id?: string
          is_read?: boolean | null
          is_resolved?: boolean | null
          resolved_at?: string | null
          threshold: number
          user_id: string
        }
        Update: {
          alert_type?: string
          bounce_rate?: number
          created_at?: string
          domain?: string
          id?: string
          is_read?: boolean | null
          is_resolved?: boolean | null
          resolved_at?: string | null
          threshold?: number
          user_id?: string
        }
        Relationships: []
      }
      campaigns: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          status: string
          updated_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          status?: string
          updated_at?: string
          user_id: string
          version?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          status?: string
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: []
      }
      contact_scores: {
        Row: {
          created_at: string
          email: string
          engagement_score: number | null
          first_interaction_at: string | null
          id: string
          last_interaction_at: string | null
          score_level: string | null
          total_bounces: number | null
          total_clicks: number | null
          total_emails_sent: number | null
          total_opens: number | null
          unique_opens: number | null
          updated_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          engagement_score?: number | null
          first_interaction_at?: string | null
          id?: string
          last_interaction_at?: string | null
          score_level?: string | null
          total_bounces?: number | null
          total_clicks?: number | null
          total_emails_sent?: number | null
          total_opens?: number | null
          unique_opens?: number | null
          updated_at?: string
          user_id: string
          version?: number
        }
        Update: {
          created_at?: string
          email?: string
          engagement_score?: number | null
          first_interaction_at?: string | null
          id?: string
          last_interaction_at?: string | null
          score_level?: string | null
          total_bounces?: number | null
          total_clicks?: number | null
          total_emails_sent?: number | null
          total_opens?: number | null
          unique_opens?: number | null
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: []
      }
      crm_activities: {
        Row: {
          contact_email: string | null
          contact_id: string | null
          created_at: string
          description: string
          id: string
          subject: string
          tracking_id: string | null
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contact_email?: string | null
          contact_id?: string | null
          created_at?: string
          description?: string
          id?: string
          subject: string
          tracking_id?: string | null
          type: string
          user_id: string
        }
        Update: {
          contact_email?: string | null
          contact_id?: string | null
          created_at?: string
          description?: string
          id?: string
          subject?: string
          tracking_id?: string | null
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_activities_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_contacts: {
        Row: {
          company: string | null
          created_at: string
          email: string
          emails_opened: number
          emails_sent: number
          id: string
          last_contacted: string | null
          list_ids: string[]
          name: string | null
          notes: string
          phone: string | null
          source: string
          tags: string[]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company?: string | null
          created_at?: string
          email: string
          emails_opened?: number
          emails_sent?: number
          id?: string
          last_contacted?: string | null
          list_ids?: string[]
          name?: string | null
          notes?: string
          phone?: string | null
          source?: string
          tags?: string[]
          updated_at?: string
          user_id: string
        }
        Update: {
          company?: string | null
          created_at?: string
          email?: string
          emails_opened?: number
          emails_sent?: number
          id?: string
          last_contacted?: string | null
          list_ids?: string[]
          name?: string | null
          notes?: string
          phone?: string | null
          source?: string
          tags?: string[]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      crm_deals: {
        Row: {
          closed_at: string | null
          contact_id: string | null
          created_at: string
          currency: string
          id: string
          notes: string
          source: string | null
          stage: string
          title: string
          updated_at: string
          user_id: string
          value: number | null
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          contact_id?: string | null
          created_at?: string
          currency?: string
          id?: string
          notes?: string
          source?: string | null
          stage?: string
          title: string
          updated_at?: string
          user_id: string
          value?: number | null
        }
        Update: {
          closed_at?: string | null
          contact_id?: string | null
          created_at?: string
          currency?: string
          id?: string
          notes?: string
          source?: string | null
          stage?: string
          title?: string
          updated_at?: string
          user_id?: string
          value?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_deals_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_lists: {
        Row: {
          contact_count: number
          created_at: string
          description: string | null
          id: string
          name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contact_count?: number
          created_at?: string
          description?: string | null
          id?: string
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          contact_count?: number
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      crm_settings: {
        Row: {
          auto_create_deals: boolean
          auto_register_activities: boolean
          auto_sync_contacts: boolean
          created_at: string
          default_deal_stage: string
          enabled: boolean
          send_notifications: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auto_create_deals?: boolean
          auto_register_activities?: boolean
          auto_sync_contacts?: boolean
          created_at?: string
          default_deal_stage?: string
          enabled?: boolean
          send_notifications?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          auto_create_deals?: boolean
          auto_register_activities?: boolean
          auto_sync_contacts?: boolean
          created_at?: string
          default_deal_stage?: string
          enabled?: boolean
          send_notifications?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      cron_job_failures: {
        Row: {
          attempts: number
          created_at: string
          duration_ms: number | null
          error_message: string | null
          http_status: number | null
          id: string
          job_name: string
          request_body: Json | null
          request_headers: NonNullable<Json>
          request_url: string
          resolved_at: string | null
          resolved_by: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          duration_ms?: number | null
          error_message?: string | null
          http_status?: number | null
          id?: string
          job_name: string
          request_body?: Json | null
          request_headers?: NonNullable<Json>
          request_url: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          created_at?: string
          duration_ms?: number | null
          error_message?: string | null
          http_status?: number | null
          id?: string
          job_name?: string
          request_body?: Json | null
          request_headers?: NonNullable<Json>
          request_url?: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      custom_domains: {
        Row: {
          created_at: string
          domain: string
          id: string
          ssl_enabled: boolean
          status: string
          updated_at: string
          user_id: string
          verification_token: string | null
          verification_type: string
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          domain: string
          id?: string
          ssl_enabled?: boolean
          status?: string
          updated_at?: string
          user_id: string
          verification_token?: string | null
          verification_type?: string
          verified?: boolean
        }
        Update: {
          created_at?: string
          domain?: string
          id?: string
          ssl_enabled?: boolean
          status?: string
          updated_at?: string
          user_id?: string
          verification_token?: string | null
          verification_type?: string
          verified?: boolean
        }
        Relationships: []
      }
      deliverability_logs: {
        Row: {
          created_at: string
          delivery_rate: number | null
          domain: string
          emails_bounced: number | null
          emails_delivered: number | null
          emails_opened: number | null
          emails_sent: number | null
          hard_bounces: number | null
          id: string
          period_end: string
          period_start: string
          reputation_score: number | null
          soft_bounces: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delivery_rate?: number | null
          domain: string
          emails_bounced?: number | null
          emails_delivered?: number | null
          emails_opened?: number | null
          emails_sent?: number | null
          hard_bounces?: number | null
          id?: string
          period_end: string
          period_start: string
          reputation_score?: number | null
          soft_bounces?: number | null
          user_id: string
        }
        Update: {
          created_at?: string
          delivery_rate?: number | null
          domain?: string
          emails_bounced?: number | null
          emails_delivered?: number | null
          emails_opened?: number | null
          emails_sent?: number | null
          hard_bounces?: number | null
          id?: string
          period_end?: string
          period_start?: string
          reputation_score?: number | null
          soft_bounces?: number | null
          user_id?: string
        }
        Relationships: []
      }
      document_events: {
        Row: {
          browser: string | null
          city: string | null
          country: string | null
          created_at: string
          device_type: string | null
          document_id: string
          duration_seconds: number | null
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          os: string | null
          page_number: number | null
          referer: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          browser?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          device_type?: string | null
          document_id: string
          duration_seconds?: number | null
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          os?: string | null
          page_number?: number | null
          referer?: string | null
          user_agent?: string | null
        }
        Update: {
          browser?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          device_type?: string | null
          document_id?: string
          duration_seconds?: number | null
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          os?: string | null
          page_number?: number | null
          referer?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "document_events_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "tracked_documents"
            referencedColumns: ["document_id"]
          },
        ]
      }
      document_signatures: {
        Row: {
          created_at: string
          document_id: string
          hash: string
          id: string
          position: Json | null
          signature_data: string | null
          signature_type: string
          signed_at: string
          signer_email: string
          signer_ip: string | null
          signer_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document_id: string
          hash: string
          id?: string
          position?: Json | null
          signature_data?: string | null
          signature_type?: string
          signed_at?: string
          signer_email: string
          signer_ip?: string | null
          signer_name: string
        }
        Update: {
          created_at?: string
          document_id?: string
          hash?: string
          id?: string
          position?: Json | null
          signature_data?: string | null
          signature_type?: string
          signed_at?: string
          signer_email?: string
          signer_ip?: string | null
          signer_name?: string
        }
        Relationships: []
      }
      domain_reputation: {
        Row: {
          bounce_rate: number | null
          created_at: string
          dkim_valid: boolean | null
          dmarc_valid: boolean | null
          domain: string
          id: string
          last_checked_at: string | null
          open_rate: number | null
          reputation_score: number | null
          spf_valid: boolean | null
          total_bounced: number | null
          total_delivered: number | null
          total_opened: number | null
          total_sent: number | null
          updated_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          bounce_rate?: number | null
          created_at?: string
          dkim_valid?: boolean | null
          dmarc_valid?: boolean | null
          domain: string
          id?: string
          last_checked_at?: string | null
          open_rate?: number | null
          reputation_score?: number | null
          spf_valid?: boolean | null
          total_bounced?: number | null
          total_delivered?: number | null
          total_opened?: number | null
          total_sent?: number | null
          updated_at?: string
          user_id: string
          version?: number
        }
        Update: {
          bounce_rate?: number | null
          created_at?: string
          dkim_valid?: boolean | null
          dmarc_valid?: boolean | null
          domain?: string
          id?: string
          last_checked_at?: string | null
          open_rate?: number | null
          reputation_score?: number | null
          spf_valid?: boolean | null
          total_bounced?: number | null
          total_delivered?: number | null
          total_opened?: number | null
          total_sent?: number | null
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: []
      }
      dsar_requests: {
        Row: {
          completed_at: string | null
          created_at: string
          deadline_at: string
          download_expires_at: string | null
          download_url: string | null
          export_path: string | null
          id: string
          notes: string | null
          request_type: string
          requested_at: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          deadline_at?: string
          download_expires_at?: string | null
          download_url?: string | null
          export_path?: string | null
          id?: string
          notes?: string | null
          request_type?: string
          requested_at?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          deadline_at?: string
          download_expires_at?: string | null
          download_url?: string | null
          export_path?: string | null
          id?: string
          notes?: string | null
          request_type?: string
          requested_at?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      email_audit_logs: {
        Row: {
          created_at: string
          direction: string
          external_domain: string | null
          id: string
          is_external: boolean | null
          metadata: Json | null
          recipient_email: string
          sender_email: string
          subject: string | null
          timestamp: string
          user_email: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          direction: string
          external_domain?: string | null
          id?: string
          is_external?: boolean | null
          metadata?: Json | null
          recipient_email: string
          sender_email: string
          subject?: string | null
          timestamp?: string
          user_email: string
          user_id: string
        }
        Update: {
          created_at?: string
          direction?: string
          external_domain?: string | null
          id?: string
          is_external?: boolean | null
          metadata?: Json | null
          recipient_email?: string
          sender_email?: string
          subject?: string | null
          timestamp?: string
          user_email?: string
          user_id?: string
        }
        Relationships: []
      }
      email_batches: {
        Row: {
          created_at: string
          id: string
          priority: string
          scheduled_at: string | null
          status: string
          total_count: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          priority?: string
          scheduled_at?: string | null
          status?: string
          total_count?: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          priority?: string
          scheduled_at?: string | null
          status?: string
          total_count?: number
          user_id?: string
        }
        Relationships: []
      }
      email_sequences: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          settings: Json | null
          status: string
          total_completed: number | null
          total_enrolled: number | null
          total_replied: number | null
          trigger_type: string
          updated_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          settings?: Json | null
          status?: string
          total_completed?: number | null
          total_enrolled?: number | null
          total_replied?: number | null
          trigger_type?: string
          updated_at?: string
          user_id: string
          version?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          settings?: Json | null
          status?: string
          total_completed?: number | null
          total_enrolled?: number | null
          total_replied?: number | null
          trigger_type?: string
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: []
      }
      email_templates: {
        Row: {
          body: string
          category: string
          created_at: string
          id: string
          name: string
          subject: string
          updated_at: string
          usage_count: number
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          body: string
          category?: string
          created_at?: string
          id?: string
          name: string
          subject: string
          updated_at?: string
          usage_count?: number
          user_id: string
          version?: number
        }
        Update: {
          body?: string
          category?: string
          created_at?: string
          id?: string
          name?: string
          subject?: string
          updated_at?: string
          usage_count?: number
          user_id?: string
          version?: number
        }
        Relationships: []
      }
      email_verification_tokens: {
        Row: {
          created_at: string
          email: string
          expires_at: string
          id: string
          token: string
          user_id: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          expires_at: string
          id?: string
          token: string
          user_id: string
          verified_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          token?: string
          user_id?: string
          verified_at?: string | null
        }
        Relationships: []
      }
      entity_versions: {
        Row: {
          change_summary: string | null
          changed_at: string
          changed_by: string | null
          data: NonNullable<Json>
          entity_id: string
          entity_type: string
          id: string
          version_number: number
        }
        ComputedFields: never
        Insert: {
          change_summary?: string | null
          changed_at?: string
          changed_by?: string | null
          data?: NonNullable<Json>
          entity_id: string
          entity_type: string
          id?: string
          version_number: number
        }
        Update: {
          change_summary?: string | null
          changed_at?: string
          changed_by?: string | null
          data?: NonNullable<Json>
          entity_id?: string
          entity_type?: string
          id?: string
          version_number?: number
        }
        Relationships: []
      }
      feature_flags: {
        Row: {
          conditions: Json | null
          created_at: string
          created_by: string | null
          description: string | null
          enabled: boolean
          id: string
          key: string
          name: string
          percentage: number | null
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          conditions?: Json | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          enabled?: boolean
          id?: string
          key: string
          name: string
          percentage?: number | null
          updated_at?: string
          version?: number
        }
        Update: {
          conditions?: Json | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          enabled?: boolean
          id?: string
          key?: string
          name?: string
          percentage?: number | null
          updated_at?: string
          version?: number
        }
        Relationships: []
      }
      follow_up_reminders: {
        Row: {
          created_at: string
          id: string
          reminded_at: string | null
          reminder_days: number
          status: string
          tracking_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          reminded_at?: string | null
          reminder_days?: number
          status?: string
          tracking_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          reminded_at?: string | null
          reminder_days?: number
          status?: string
          tracking_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "follow_up_reminders_tracking_id_fkey"
            columns: ["tracking_id"]
            isOneToOne: false
            referencedRelation: "email_stats_mv"
            referencedColumns: ["tracking_id"]
          },
          {
            foreignKeyName: "follow_up_reminders_tracking_id_fkey"
            columns: ["tracking_id"]
            isOneToOne: false
            referencedRelation: "tracked_emails"
            referencedColumns: ["tracking_id"]
          },
          {
            foreignKeyName: "follow_up_reminders_tracking_id_fkey"
            columns: ["tracking_id"]
            isOneToOne: false
            referencedRelation: "v_tracking_summary"
            referencedColumns: ["tracking_id"]
          },
        ]
      }
      fraud_alerts: {
        Row: {
          alert_type: string
          created_at: string
          description: string
          email_audit_log_id: string | null
          id: string
          is_resolved: boolean | null
          metadata: Json | null
          resolved_at: string | null
          resolved_by: string | null
          severity: string
          user_email: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          alert_type: string
          created_at?: string
          description: string
          email_audit_log_id?: string | null
          id?: string
          is_resolved?: boolean | null
          metadata?: Json | null
          resolved_at?: string | null
          resolved_by?: string | null
          severity: string
          user_email: string
          user_id: string
        }
        Update: {
          alert_type?: string
          created_at?: string
          description?: string
          email_audit_log_id?: string | null
          id?: string
          is_resolved?: boolean | null
          metadata?: Json | null
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
          user_email?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fraud_alerts_email_audit_log_id_fkey"
            columns: ["email_audit_log_id"]
            isOneToOne: false
            referencedRelation: "email_audit_logs"
            referencedColumns: ["id"]
          },
        ]
      }
      geo_whitelist: {
        Row: {
          added_by: string | null
          country_code: string
          country_name: string
          created_at: string
          id: string
          is_active: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          added_by?: string | null
          country_code: string
          country_name: string
          created_at?: string
          id?: string
          is_active?: boolean
          updated_at?: string
        }
        Update: {
          added_by?: string | null
          country_code?: string
          country_name?: string
          created_at?: string
          id?: string
          is_active?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      gmail_configurations: {
        Row: {
          access_token: string | null
          created_at: string | null
          email: string
          expires_at: string | null
          id: string
          is_active: boolean | null
          refresh_token: string | null
          updated_at: string | null
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          access_token?: string | null
          created_at?: string | null
          email: string
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          refresh_token?: string | null
          updated_at?: string | null
          user_id: string
          version?: number
        }
        Update: {
          access_token?: string | null
          created_at?: string | null
          email?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          refresh_token?: string | null
          updated_at?: string | null
          user_id?: string
          version?: number
        }
        Relationships: []
      }
      health_score_snapshots: {
        Row: {
          breakdown: NonNullable<Json>
          captured_by: string | null
          created_at: string
          grade: string
          id: string
          score: number
          source: string
        }
        ComputedFields: never
        Insert: {
          breakdown?: NonNullable<Json>
          captured_by?: string | null
          created_at?: string
          grade: string
          id?: string
          score: number
          source?: string
        }
        Update: {
          breakdown?: NonNullable<Json>
          captured_by?: string | null
          created_at?: string
          grade?: string
          id?: string
          score?: number
          source?: string
        }
        Relationships: []
      }
      index_advisor_runs: {
        Row: {
          created_at: string
          details: NonNullable<Json>
          high_count: number
          id: string
          medium_count: number
          ran_at: string
          triggered_by: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: NonNullable<Json>
          high_count?: number
          id?: string
          medium_count?: number
          ran_at?: string
          triggered_by?: string
        }
        Update: {
          created_at?: string
          details?: NonNullable<Json>
          high_count?: number
          id?: string
          medium_count?: number
          ran_at?: string
          triggered_by?: string
        }
        Relationships: []
      }
      index_drop_impact_analysis: {
        Row: {
          baseline_captured_at: string | null
          baseline_total_cost: number | null
          created_at: string
          id: string
          index_name: string
          notes: string | null
          post_captured_at: string | null
          post_total_cost: number | null
          queries: NonNullable<Json>
          schema_name: string
          status: string
          table_name: string
          updated_at: string
          verdict: string | null
        }
        ComputedFields: never
        Insert: {
          baseline_captured_at?: string | null
          baseline_total_cost?: number | null
          created_at?: string
          id?: string
          index_name: string
          notes?: string | null
          post_captured_at?: string | null
          post_total_cost?: number | null
          queries?: NonNullable<Json>
          schema_name?: string
          status?: string
          table_name: string
          updated_at?: string
          verdict?: string | null
        }
        Update: {
          baseline_captured_at?: string | null
          baseline_total_cost?: number | null
          created_at?: string
          id?: string
          index_name?: string
          notes?: string | null
          post_captured_at?: string | null
          post_total_cost?: number | null
          queries?: NonNullable<Json>
          schema_name?: string
          status?: string
          table_name?: string
          updated_at?: string
          verdict?: string | null
        }
        Relationships: []
      }
      index_usage_snapshots: {
        Row: {
          created_at: string
          id: string
          idx_scan: number
          idx_tup_fetch: number
          idx_tup_read: number
          index_name: string
          index_size_bytes: number
          schema_name: string
          snapshot_at: string
          table_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          idx_scan: number
          idx_tup_fetch: number
          idx_tup_read: number
          index_name: string
          index_size_bytes: number
          schema_name: string
          snapshot_at?: string
          table_name: string
        }
        Update: {
          created_at?: string
          id?: string
          idx_scan?: number
          idx_tup_fetch?: number
          idx_tup_read?: number
          index_name?: string
          index_size_bytes?: number
          schema_name?: string
          snapshot_at?: string
          table_name?: string
        }
        Relationships: []
      }
      indicadores_360_chaves: {
        Row: {
          ativo: boolean
          chave_hash: string
          criado_em: string
          id: string
          nome: string
          revogado_em: string | null
          ultimo_acesso_em: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          chave_hash: string
          criado_em?: string
          id?: string
          nome: string
          revogado_em?: string | null
          ultimo_acesso_em?: string | null
        }
        Update: {
          ativo?: boolean
          chave_hash?: string
          criado_em?: string
          id?: string
          nome?: string
          revogado_em?: string | null
          ultimo_acesso_em?: string | null
        }
        Relationships: []
      }
      internal_config: {
        Row: {
          created_at: string
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          created_at?: string
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      ip_whitelist: {
        Row: {
          added_by: string | null
          created_at: string
          description: string | null
          id: string
          ip_address: string
          is_active: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          added_by?: string | null
          created_at?: string
          description?: string | null
          id?: string
          ip_address: string
          is_active?: boolean
          updated_at?: string
        }
        Update: {
          added_by?: string | null
          created_at?: string
          description?: string | null
          id?: string
          ip_address?: string
          is_active?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      link_click_events: {
        Row: {
          browser: string | null
          city: string | null
          country: string | null
          created_at: string
          device_type: string | null
          id: string
          ip_address: string | null
          link_id: string
          os: string | null
          referer: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          browser?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          device_type?: string | null
          id?: string
          ip_address?: string | null
          link_id: string
          os?: string | null
          referer?: string | null
          user_agent?: string | null
        }
        Update: {
          browser?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          device_type?: string | null
          id?: string
          ip_address?: string | null
          link_id?: string
          os?: string | null
          referer?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      login_attempts: {
        Row: {
          created_at: string
          email: string
          id: string
          ip_address: string | null
          metadata: Json | null
          success: boolean
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          success?: boolean
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          success?: boolean
          user_agent?: string | null
        }
        Relationships: []
      }
      login_attempts_2026_10: {
        Row: {
          created_at: string
          email: string
          id: string
          ip_address: string | null
          metadata: Json | null
          success: boolean
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          success?: boolean
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          success?: boolean
          user_agent?: string | null
        }
        Relationships: []
      }
      login_attempts_2026_11: {
        Row: {
          created_at: string
          email: string
          id: string
          ip_address: string | null
          metadata: Json | null
          success: boolean
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          success?: boolean
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          success?: boolean
          user_agent?: string | null
        }
        Relationships: []
      }
      login_attempts_2026_12: {
        Row: {
          created_at: string
          email: string
          id: string
          ip_address: string | null
          metadata: Json | null
          success: boolean
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          success?: boolean
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          success?: boolean
          user_agent?: string | null
        }
        Relationships: []
      }
      login_attempts_2027_01: {
        Row: {
          created_at: string
          email: string
          id: string
          ip_address: string | null
          metadata: Json | null
          success: boolean
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          success?: boolean
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          success?: boolean
          user_agent?: string | null
        }
        Relationships: []
      }
      login_attempts_2027_02: {
        Row: {
          created_at: string
          email: string
          id: string
          ip_address: string | null
          metadata: Json | null
          success: boolean
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          success?: boolean
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          success?: boolean
          user_agent?: string | null
        }
        Relationships: []
      }
      login_attempts_2027_03: {
        Row: {
          created_at: string
          email: string
          id: string
          ip_address: string | null
          metadata: Json | null
          success: boolean
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          success?: boolean
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          success?: boolean
          user_agent?: string | null
        }
        Relationships: []
      }
      login_attempts_2027_04: {
        Row: {
          created_at: string
          email: string
          id: string
          ip_address: string | null
          metadata: Json | null
          success: boolean
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          success?: boolean
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          success?: boolean
          user_agent?: string | null
        }
        Relationships: []
      }
      login_attempts_default: {
        Row: {
          created_at: string
          email: string
          id: string
          ip_address: string | null
          metadata: Json | null
          success: boolean
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          success?: boolean
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          success?: boolean
          user_agent?: string | null
        }
        Relationships: []
      }
      login_lockouts: {
        Row: {
          created_at: string
          email: string
          failed_attempts: number
          id: string
          ip_address: string | null
          last_failed_at: string | null
          lockout_until: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          failed_attempts?: number
          id?: string
          ip_address?: string | null
          last_failed_at?: string | null
          lockout_until?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          failed_attempts?: number
          id?: string
          ip_address?: string | null
          last_failed_at?: string | null
          lockout_until?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      mail_merge_jobs: {
        Row: {
          created_at: string
          id: string
          merge_id: string
          recipient_email: string
          recipient_name: string | null
          rendered_body: string | null
          sent_at: string | null
          status: string
          tracking_id: string | null
          user_id: string
          variables: Json | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          merge_id: string
          recipient_email: string
          recipient_name?: string | null
          rendered_body?: string | null
          sent_at?: string | null
          status?: string
          tracking_id?: string | null
          user_id?: string
          variables?: Json | null
        }
        Update: {
          created_at?: string
          id?: string
          merge_id?: string
          recipient_email?: string
          recipient_name?: string | null
          rendered_body?: string | null
          sent_at?: string | null
          status?: string
          tracking_id?: string | null
          user_id?: string
          variables?: Json | null
        }
        Relationships: []
      }
      mass_email_campaigns: {
        Row: {
          campaign_id: string | null
          created_at: string
          id: string
          status: string
          subject: string
          total_recipients: number
          track_clicks: boolean
          track_opens: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          created_at?: string
          id?: string
          status?: string
          subject: string
          total_recipients?: number
          track_clicks?: boolean
          track_opens?: boolean
          user_id: string
        }
        Update: {
          campaign_id?: string | null
          created_at?: string
          id?: string
          status?: string
          subject?: string
          total_recipients?: number
          track_clicks?: boolean
          track_opens?: boolean
          user_id?: string
        }
        Relationships: []
      }
      mfa_backup_codes: {
        Row: {
          code_hash: string
          created_at: string
          id: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code_hash: string
          created_at?: string
          id?: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          code_hash?: string
          created_at?: string
          id?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      mfa_settings: {
        Row: {
          backup_codes: string[] | null
          created_at: string
          enrolled_at: string | null
          id: string
          is_enabled: boolean
          last_verified_at: string | null
          recovery_email: string | null
          totp_secret: string | null
          updated_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          backup_codes?: string[] | null
          created_at?: string
          enrolled_at?: string | null
          id?: string
          is_enabled?: boolean
          last_verified_at?: string | null
          recovery_email?: string | null
          totp_secret?: string | null
          updated_at?: string
          user_id: string
          version?: number
        }
        Update: {
          backup_codes?: string[] | null
          created_at?: string
          enrolled_at?: string | null
          id?: string
          is_enabled?: boolean
          last_verified_at?: string | null
          recovery_email?: string | null
          totp_secret?: string | null
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: []
      }
      notification_history: {
        Row: {
          created_at: string
          id: string
          is_read: boolean | null
          message: string
          metadata: Json | null
          severity: string
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean | null
          message: string
          metadata?: Json | null
          severity?: string
          title: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean | null
          message?: string
          metadata?: Json | null
          severity?: string
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      partition_archive_log: {
        Row: {
          archive_path: string
          archived_at: string
          checksum_sha256: string | null
          dropped_at: string | null
          error: string | null
          id: string
          metadata: NonNullable<Json>
          parent_table: string
          partition_name: string
          row_count: number
          size_bytes: number
          status: string
          verification_status: string | null
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          archive_path: string
          archived_at?: string
          checksum_sha256?: string | null
          dropped_at?: string | null
          error?: string | null
          id?: string
          metadata?: NonNullable<Json>
          parent_table: string
          partition_name: string
          row_count?: number
          size_bytes?: number
          status?: string
          verification_status?: string | null
          verified_at?: string | null
        }
        Update: {
          archive_path?: string
          archived_at?: string
          checksum_sha256?: string | null
          dropped_at?: string | null
          error?: string | null
          id?: string
          metadata?: NonNullable<Json>
          parent_table?: string
          partition_name?: string
          row_count?: number
          size_bytes?: number
          status?: string
          verification_status?: string | null
          verified_at?: string | null
        }
        Relationships: []
      }
      password_reset_requests: {
        Row: {
          created_at: string
          email: string
          expires_at: string
          id: string
          ip_address: string | null
          metadata: Json | null
          rejection_reason: string | null
          requested_at: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          rejection_reason?: string | null
          requested_at?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          rejection_reason?: string | null
          requested_at?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      password_reset_tokens: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          token: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          token: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          token?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      permissions: {
        Row: {
          category: string
          created_at: string
          description: string | null
          id: string
          name: string
          permission_key: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          name: string
          permission_key: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          permission_key?: string
        }
        Relationships: []
      }
      poll_options: {
        Row: {
          created_at: string
          id: string
          label: string
          poll_id: string
          sort_order: number
          votes_count: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          label: string
          poll_id: string
          sort_order?: number
          votes_count?: number
        }
        Update: {
          created_at?: string
          id?: string
          label?: string
          poll_id?: string
          sort_order?: number
          votes_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "poll_options_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "polls"
            referencedColumns: ["id"]
          },
        ]
      }
      poll_votes: {
        Row: {
          created_at: string
          id: string
          metadata: Json | null
          option_id: string
          poll_id: string
          voter_email: string | null
          voter_ip: string | null
          voter_name: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          metadata?: Json | null
          option_id: string
          poll_id: string
          voter_email?: string | null
          voter_ip?: string | null
          voter_name?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          metadata?: Json | null
          option_id?: string
          poll_id?: string
          voter_email?: string | null
          voter_ip?: string | null
          voter_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "poll_votes_option_id_fkey"
            columns: ["option_id"]
            isOneToOne: false
            referencedRelation: "poll_options"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "poll_votes_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "polls"
            referencedColumns: ["id"]
          },
        ]
      }
      polls: {
        Row: {
          allow_multiple_votes: boolean
          created_at: string
          expires_at: string | null
          id: string
          options: NonNullable<Json>
          question: string
          status: string
          total_votes: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          allow_multiple_votes?: boolean
          created_at?: string
          expires_at?: string | null
          id?: string
          options?: NonNullable<Json>
          question: string
          status?: string
          total_votes?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          allow_multiple_votes?: boolean
          created_at?: string
          expires_at?: string | null
          id?: string
          options?: NonNullable<Json>
          question?: string
          status?: string
          total_votes?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      push_notifications: {
        Row: {
          body: string
          created_at: string
          data: Json | null
          icon: string | null
          id: string
          read_at: string | null
          sent_by: string | null
          title: string
          url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          data?: Json | null
          icon?: string | null
          id?: string
          read_at?: string | null
          sent_by?: string | null
          title: string
          url?: string | null
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          data?: Json | null
          icon?: string | null
          id?: string
          read_at?: string | null
          sent_by?: string | null
          title?: string
          url?: string | null
          user_id?: string
        }
        Relationships: []
      }
      query_performance_snapshots: {
        Row: {
          cache_hit_ratio_pct: number | null
          calls: number
          created_at: string
          id: string
          max_exec_ms: number
          mean_exec_ms: number
          query_text: string
          queryid: number | null
          rows: number | null
          snapshot_at: string
          stddev_exec_ms: number | null
          total_exec_ms: number
        }
        ComputedFields: never
        Insert: {
          cache_hit_ratio_pct?: number | null
          calls: number
          created_at?: string
          id?: string
          max_exec_ms: number
          mean_exec_ms: number
          query_text: string
          queryid?: number | null
          rows?: number | null
          snapshot_at?: string
          stddev_exec_ms?: number | null
          total_exec_ms: number
        }
        Update: {
          cache_hit_ratio_pct?: number | null
          calls?: number
          created_at?: string
          id?: string
          max_exec_ms?: number
          mean_exec_ms?: number
          query_text?: string
          queryid?: number | null
          rows?: number | null
          snapshot_at?: string
          stddev_exec_ms?: number | null
          total_exec_ms?: number
        }
        Relationships: []
      }
      rate_limit_logs: {
        Row: {
          city: string | null
          country: string | null
          created_at: string
          endpoint: string
          id: string
          ip_address: string
          is_blocked: boolean | null
          request_count: number
          user_agent: string | null
          user_id: string | null
          window_end: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string
          endpoint: string
          id?: string
          ip_address: string
          is_blocked?: boolean | null
          request_count?: number
          user_agent?: string | null
          user_id?: string | null
          window_end: string
          window_start?: string
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string
          endpoint?: string
          id?: string
          ip_address?: string
          is_blocked?: boolean | null
          request_count?: number
          user_agent?: string | null
          user_id?: string | null
          window_end?: string
          window_start?: string
        }
        Relationships: []
      }
      rate_limit_logs_2026_12: {
        Row: {
          city: string | null
          country: string | null
          created_at: string
          endpoint: string
          id: string
          ip_address: string
          is_blocked: boolean | null
          request_count: number
          user_agent: string | null
          user_id: string | null
          window_end: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string
          endpoint: string
          id?: string
          ip_address: string
          is_blocked?: boolean | null
          request_count?: number
          user_agent?: string | null
          user_id?: string | null
          window_end: string
          window_start?: string
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string
          endpoint?: string
          id?: string
          ip_address?: string
          is_blocked?: boolean | null
          request_count?: number
          user_agent?: string | null
          user_id?: string | null
          window_end?: string
          window_start?: string
        }
        Relationships: []
      }
      rate_limit_logs_2027_01: {
        Row: {
          city: string | null
          country: string | null
          created_at: string
          endpoint: string
          id: string
          ip_address: string
          is_blocked: boolean | null
          request_count: number
          user_agent: string | null
          user_id: string | null
          window_end: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string
          endpoint: string
          id?: string
          ip_address: string
          is_blocked?: boolean | null
          request_count?: number
          user_agent?: string | null
          user_id?: string | null
          window_end: string
          window_start?: string
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string
          endpoint?: string
          id?: string
          ip_address?: string
          is_blocked?: boolean | null
          request_count?: number
          user_agent?: string | null
          user_id?: string | null
          window_end?: string
          window_start?: string
        }
        Relationships: []
      }
      rate_limit_logs_2027_02: {
        Row: {
          city: string | null
          country: string | null
          created_at: string
          endpoint: string
          id: string
          ip_address: string
          is_blocked: boolean | null
          request_count: number
          user_agent: string | null
          user_id: string | null
          window_end: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string
          endpoint: string
          id?: string
          ip_address: string
          is_blocked?: boolean | null
          request_count?: number
          user_agent?: string | null
          user_id?: string | null
          window_end: string
          window_start?: string
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string
          endpoint?: string
          id?: string
          ip_address?: string
          is_blocked?: boolean | null
          request_count?: number
          user_agent?: string | null
          user_id?: string | null
          window_end?: string
          window_start?: string
        }
        Relationships: []
      }
      rate_limit_logs_2027_03: {
        Row: {
          city: string | null
          country: string | null
          created_at: string
          endpoint: string
          id: string
          ip_address: string
          is_blocked: boolean | null
          request_count: number
          user_agent: string | null
          user_id: string | null
          window_end: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string
          endpoint: string
          id?: string
          ip_address: string
          is_blocked?: boolean | null
          request_count?: number
          user_agent?: string | null
          user_id?: string | null
          window_end: string
          window_start?: string
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string
          endpoint?: string
          id?: string
          ip_address?: string
          is_blocked?: boolean | null
          request_count?: number
          user_agent?: string | null
          user_id?: string | null
          window_end?: string
          window_start?: string
        }
        Relationships: []
      }
      rate_limit_logs_2027_04: {
        Row: {
          city: string | null
          country: string | null
          created_at: string
          endpoint: string
          id: string
          ip_address: string
          is_blocked: boolean | null
          request_count: number
          user_agent: string | null
          user_id: string | null
          window_end: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string
          endpoint: string
          id?: string
          ip_address: string
          is_blocked?: boolean | null
          request_count?: number
          user_agent?: string | null
          user_id?: string | null
          window_end: string
          window_start?: string
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string
          endpoint?: string
          id?: string
          ip_address?: string
          is_blocked?: boolean | null
          request_count?: number
          user_agent?: string | null
          user_id?: string | null
          window_end?: string
          window_start?: string
        }
        Relationships: []
      }
      rate_limit_logs_default: {
        Row: {
          city: string | null
          country: string | null
          created_at: string
          endpoint: string
          id: string
          ip_address: string
          is_blocked: boolean | null
          request_count: number
          user_agent: string | null
          user_id: string | null
          window_end: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string
          endpoint: string
          id?: string
          ip_address: string
          is_blocked?: boolean | null
          request_count?: number
          user_agent?: string | null
          user_id?: string | null
          window_end: string
          window_start?: string
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string
          endpoint?: string
          id?: string
          ip_address?: string
          is_blocked?: boolean | null
          request_count?: number
          user_agent?: string | null
          user_id?: string | null
          window_end?: string
          window_start?: string
        }
        Relationships: []
      }
      role_permissions: {
        Row: {
          created_at: string
          id: string
          permission_id: string
          role: Database["public"]["Enums"]["app_role"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          permission_id: string
          role: Database["public"]["Enums"]["app_role"]
        }
        Update: {
          created_at?: string
          id?: string
          permission_id?: string
          role?: Database["public"]["Enums"]["app_role"]
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_id_fkey"
            columns: ["permission_id"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_filters: {
        Row: {
          created_at: string
          entity_type: string
          filters: NonNullable<Json>
          id: string
          is_default: boolean
          name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entity_type: string
          filters?: NonNullable<Json>
          id?: string
          is_default?: boolean
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          entity_type?: string
          filters?: NonNullable<Json>
          id?: string
          is_default?: boolean
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      scheduled_emails: {
        Row: {
          body: string | null
          created_at: string
          id: string
          metadata: Json | null
          recipient_email: string
          scheduled_at: string
          sender_email: string | null
          sent_at: string | null
          status: string
          subject: string
          tracking_id: string | null
          updated_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          metadata?: Json | null
          recipient_email: string
          scheduled_at: string
          sender_email?: string | null
          sent_at?: string | null
          status?: string
          subject: string
          tracking_id?: string | null
          updated_at?: string
          user_id: string
          version?: number
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          metadata?: Json | null
          recipient_email?: string
          scheduled_at?: string
          sender_email?: string | null
          sent_at?: string | null
          status?: string
          subject?: string
          tracking_id?: string | null
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: []
      }
      scheduled_reports: {
        Row: {
          created_at: string
          enabled: boolean
          format: string
          id: string
          last_provider_message_id: string | null
          last_sent_at: string | null
          metrics: string[]
          name: string
          next_send_at: string | null
          recipients: string[]
          report_type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enabled?: boolean
          format?: string
          id?: string
          last_provider_message_id?: string | null
          last_sent_at?: string | null
          metrics?: string[]
          name: string
          next_send_at?: string | null
          recipients?: string[]
          report_type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          enabled?: boolean
          format?: string
          id?: string
          last_provider_message_id?: string | null
          last_sent_at?: string | null
          metrics?: string[]
          name?: string
          next_send_at?: string | null
          recipients?: string[]
          report_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      schema_snapshots: {
        Row: {
          captured_at: string
          id: string
          snapshot: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          captured_at?: string
          id?: string
          snapshot: NonNullable<Json>
        }
        Update: {
          captured_at?: string
          id?: string
          snapshot?: NonNullable<Json>
        }
        Relationships: []
      }
      security_events: {
        Row: {
          created_at: string
          description: string
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          severity: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      security_events_2026_07: {
        Row: {
          created_at: string
          description: string
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          severity: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      security_events_2026_08: {
        Row: {
          created_at: string
          description: string
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          severity: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      security_events_2026_09: {
        Row: {
          created_at: string
          description: string
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          severity: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      security_events_2026_10: {
        Row: {
          created_at: string
          description: string
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          severity: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      security_events_2026_11: {
        Row: {
          created_at: string
          description: string
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          severity: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      security_events_2026_12: {
        Row: {
          created_at: string
          description: string
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          severity: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      security_events_2027_01: {
        Row: {
          created_at: string
          description: string
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          severity: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      security_events_2027_02: {
        Row: {
          created_at: string
          description: string
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          severity: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      security_events_2027_03: {
        Row: {
          created_at: string
          description: string
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          severity: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      security_events_2027_04: {
        Row: {
          created_at: string
          description: string
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          severity: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      security_events_default: {
        Row: {
          created_at: string
          description: string
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          severity: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      sequence_enrollments: {
        Row: {
          completed_at: string | null
          contact_email: string
          contact_name: string | null
          created_at: string
          current_step: number
          enrolled_at: string
          id: string
          metadata: Json | null
          next_step_at: string | null
          sequence_id: string
          status: string
          updated_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          contact_email: string
          contact_name?: string | null
          created_at?: string
          current_step?: number
          enrolled_at?: string
          id?: string
          metadata?: Json | null
          next_step_at?: string | null
          sequence_id: string
          status?: string
          updated_at?: string
          user_id: string
          version?: number
        }
        Update: {
          completed_at?: string | null
          contact_email?: string
          contact_name?: string | null
          created_at?: string
          current_step?: number
          enrolled_at?: string
          id?: string
          metadata?: Json | null
          next_step_at?: string | null
          sequence_id?: string
          status?: string
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "sequence_enrollments_sequence_id_fkey"
            columns: ["sequence_id"]
            isOneToOne: false
            referencedRelation: "email_sequences"
            referencedColumns: ["id"]
          },
        ]
      }
      sequence_step_executions: {
        Row: {
          clicked_at: string | null
          created_at: string
          enrollment_id: string
          error_message: string | null
          id: string
          opened_at: string | null
          provider_message_id: string | null
          replied_at: string | null
          sent_at: string | null
          status: string
          step_id: string
          tracking_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          clicked_at?: string | null
          created_at?: string
          enrollment_id: string
          error_message?: string | null
          id?: string
          opened_at?: string | null
          provider_message_id?: string | null
          replied_at?: string | null
          sent_at?: string | null
          status?: string
          step_id: string
          tracking_id?: string | null
          updated_at?: string
        }
        Update: {
          clicked_at?: string | null
          created_at?: string
          enrollment_id?: string
          error_message?: string | null
          id?: string
          opened_at?: string | null
          provider_message_id?: string | null
          replied_at?: string | null
          sent_at?: string | null
          status?: string
          step_id?: string
          tracking_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sequence_step_executions_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "sequence_enrollments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sequence_step_executions_step_id_fkey"
            columns: ["step_id"]
            isOneToOne: false
            referencedRelation: "sequence_steps"
            referencedColumns: ["id"]
          },
        ]
      }
      sequence_steps: {
        Row: {
          body: string
          created_at: string
          delay_days: number
          delay_hours: number
          id: string
          is_active: boolean | null
          sequence_id: string
          step_order: number
          subject: string
          trigger_condition: string | null
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          delay_days?: number
          delay_hours?: number
          id?: string
          is_active?: boolean | null
          sequence_id: string
          step_order: number
          subject: string
          trigger_condition?: string | null
          updated_at?: string
          version?: number
        }
        Update: {
          body?: string
          created_at?: string
          delay_days?: number
          delay_hours?: number
          id?: string
          is_active?: boolean | null
          sequence_id?: string
          step_order?: number
          subject?: string
          trigger_condition?: string | null
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "sequence_steps_sequence_id_fkey"
            columns: ["sequence_id"]
            isOneToOne: false
            referencedRelation: "email_sequences"
            referencedColumns: ["id"]
          },
        ]
      }
      signature_requests: {
        Row: {
          completed_at: string | null
          created_at: string
          document_id: string
          expires_at: string | null
          id: string
          message: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          document_id: string
          expires_at?: string | null
          id?: string
          message?: string | null
          status?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          document_id?: string
          expires_at?: string | null
          id?: string
          message?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      signature_signers: {
        Row: {
          created_at: string
          email: string
          id: string
          name: string | null
          order: number
          request_id: string
          signed_at: string | null
          status: string
          token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          name?: string | null
          order?: number
          request_id: string
          signed_at?: string | null
          status?: string
          token: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          name?: string | null
          order?: number
          request_id?: string
          signed_at?: string | null
          status?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "signature_signers_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "signature_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      stale_index_drops: {
        Row: {
          created_at: string
          dropped_at: string | null
          dry_run: boolean
          forced: boolean
          id: string
          impact_analysis_id: string | null
          index_definition: string
          index_name: string
          index_size_bytes: number | null
          reason: string | null
          requested_by: string | null
          restored_at: string | null
          schema_name: string
          status: string
          table_name: string
          updated_at: string
          verdict: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dropped_at?: string | null
          dry_run?: boolean
          forced?: boolean
          id?: string
          impact_analysis_id?: string | null
          index_definition: string
          index_name: string
          index_size_bytes?: number | null
          reason?: string | null
          requested_by?: string | null
          restored_at?: string | null
          schema_name?: string
          status: string
          table_name: string
          updated_at?: string
          verdict?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          dropped_at?: string | null
          dry_run?: boolean
          forced?: boolean
          id?: string
          impact_analysis_id?: string | null
          index_definition?: string
          index_name?: string
          index_size_bytes?: number | null
          reason?: string | null
          requested_by?: string | null
          restored_at?: string | null
          schema_name?: string
          status?: string
          table_name?: string
          updated_at?: string
          verdict?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "stale_index_drops_impact_analysis_id_fkey"
            columns: ["impact_analysis_id"]
            isOneToOne: false
            referencedRelation: "index_drop_impact_analysis"
            referencedColumns: ["id"]
          },
        ]
      }
      standalone_tracked_links: {
        Row: {
          click_count: number | null
          created_at: string
          description: string | null
          id: string
          link_id: string
          original_url: string
          title: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          click_count?: number | null
          created_at?: string
          description?: string | null
          id?: string
          link_id: string
          original_url: string
          title?: string | null
          user_id: string
        }
        Update: {
          click_count?: number | null
          created_at?: string
          description?: string | null
          id?: string
          link_id?: string
          original_url?: string
          title?: string | null
          user_id?: string
        }
        Relationships: []
      }
      tracked_documents: {
        Row: {
          created_at: string
          description: string | null
          document_id: string
          expires_at: string | null
          file_name: string
          file_path: string
          file_size: number | null
          id: string
          recipient_email: string | null
          recipient_name: string | null
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          document_id: string
          expires_at?: string | null
          file_name: string
          file_path: string
          file_size?: number | null
          id?: string
          recipient_email?: string | null
          recipient_name?: string | null
          user_id: string
          version?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          document_id?: string
          expires_at?: string | null
          file_name?: string
          file_path?: string
          file_size?: number | null
          id?: string
          recipient_email?: string | null
          recipient_name?: string | null
          user_id?: string
          version?: number
        }
        Relationships: []
      }
      tracked_emails: {
        Row: {
          bounce_detected_at: string | null
          bounce_reason: string | null
          bounce_type: string | null
          campaign_id: string | null
          created_at: string
          delivery_status: string | null
          id: string
          metadata: Json | null
          recipient_email: string
          sender_email: string
          subject: string | null
          tracking_id: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          bounce_detected_at?: string | null
          bounce_reason?: string | null
          bounce_type?: string | null
          campaign_id?: string | null
          created_at?: string
          delivery_status?: string | null
          id?: string
          metadata?: Json | null
          recipient_email: string
          sender_email: string
          subject?: string | null
          tracking_id: string
          user_id: string
          version?: number
        }
        Update: {
          bounce_detected_at?: string | null
          bounce_reason?: string | null
          bounce_type?: string | null
          campaign_id?: string | null
          created_at?: string
          delivery_status?: string | null
          id?: string
          metadata?: Json | null
          recipient_email?: string
          sender_email?: string
          subject?: string | null
          tracking_id?: string
          user_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "tracked_emails_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      tracked_links: {
        Row: {
          click_count: number | null
          created_at: string
          id: string
          link_id: string
          original_url: string
          tracking_id: string
        }
        ComputedFields: never
        Insert: {
          click_count?: number | null
          created_at?: string
          id?: string
          link_id: string
          original_url: string
          tracking_id: string
        }
        Update: {
          click_count?: number | null
          created_at?: string
          id?: string
          link_id?: string
          original_url?: string
          tracking_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tracked_links_tracking_id_fkey"
            columns: ["tracking_id"]
            isOneToOne: false
            referencedRelation: "email_stats_mv"
            referencedColumns: ["tracking_id"]
          },
          {
            foreignKeyName: "tracked_links_tracking_id_fkey"
            columns: ["tracking_id"]
            isOneToOne: false
            referencedRelation: "tracked_emails"
            referencedColumns: ["tracking_id"]
          },
          {
            foreignKeyName: "tracked_links_tracking_id_fkey"
            columns: ["tracking_id"]
            isOneToOne: false
            referencedRelation: "v_tracking_summary"
            referencedColumns: ["tracking_id"]
          },
        ]
      }
      tracking_events: {
        Row: {
          created_at: string
          event_type: string
          id: string
          ip_address: string | null
          is_self_open: boolean | null
          link_url: string | null
          metadata: Json | null
          referer: string | null
          tracking_id: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          ip_address?: string | null
          is_self_open?: boolean | null
          link_url?: string | null
          metadata?: Json | null
          referer?: string | null
          tracking_id: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          is_self_open?: boolean | null
          link_url?: string | null
          metadata?: Json | null
          referer?: string | null
          tracking_id?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tracking_events_tracking_id_fkey"
            columns: ["tracking_id"]
            isOneToOne: false
            referencedRelation: "email_stats_mv"
            referencedColumns: ["tracking_id"]
          },
          {
            foreignKeyName: "tracking_events_tracking_id_fkey"
            columns: ["tracking_id"]
            isOneToOne: false
            referencedRelation: "tracked_emails"
            referencedColumns: ["tracking_id"]
          },
          {
            foreignKeyName: "tracking_events_tracking_id_fkey"
            columns: ["tracking_id"]
            isOneToOne: false
            referencedRelation: "v_tracking_summary"
            referencedColumns: ["tracking_id"]
          },
        ]
      }
      tracking_events_2026_07: {
        Row: {
          created_at: string
          event_type: string
          id: string
          ip_address: string | null
          is_self_open: boolean | null
          link_url: string | null
          metadata: Json | null
          referer: string | null
          tracking_id: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          ip_address?: string | null
          is_self_open?: boolean | null
          link_url?: string | null
          metadata?: Json | null
          referer?: string | null
          tracking_id: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          is_self_open?: boolean | null
          link_url?: string | null
          metadata?: Json | null
          referer?: string | null
          tracking_id?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      tracking_events_2026_08: {
        Row: {
          created_at: string
          event_type: string
          id: string
          ip_address: string | null
          is_self_open: boolean | null
          link_url: string | null
          metadata: Json | null
          referer: string | null
          tracking_id: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          ip_address?: string | null
          is_self_open?: boolean | null
          link_url?: string | null
          metadata?: Json | null
          referer?: string | null
          tracking_id: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          is_self_open?: boolean | null
          link_url?: string | null
          metadata?: Json | null
          referer?: string | null
          tracking_id?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      tracking_events_2026_09: {
        Row: {
          created_at: string
          event_type: string
          id: string
          ip_address: string | null
          is_self_open: boolean | null
          link_url: string | null
          metadata: Json | null
          referer: string | null
          tracking_id: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          ip_address?: string | null
          is_self_open?: boolean | null
          link_url?: string | null
          metadata?: Json | null
          referer?: string | null
          tracking_id: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          is_self_open?: boolean | null
          link_url?: string | null
          metadata?: Json | null
          referer?: string | null
          tracking_id?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      tracking_events_2026_10: {
        Row: {
          created_at: string
          event_type: string
          id: string
          ip_address: string | null
          is_self_open: boolean | null
          link_url: string | null
          metadata: Json | null
          referer: string | null
          tracking_id: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          ip_address?: string | null
          is_self_open?: boolean | null
          link_url?: string | null
          metadata?: Json | null
          referer?: string | null
          tracking_id: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          is_self_open?: boolean | null
          link_url?: string | null
          metadata?: Json | null
          referer?: string | null
          tracking_id?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      tracking_events_2026_11: {
        Row: {
          created_at: string
          event_type: string
          id: string
          ip_address: string | null
          is_self_open: boolean | null
          link_url: string | null
          metadata: Json | null
          referer: string | null
          tracking_id: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          ip_address?: string | null
          is_self_open?: boolean | null
          link_url?: string | null
          metadata?: Json | null
          referer?: string | null
          tracking_id: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          is_self_open?: boolean | null
          link_url?: string | null
          metadata?: Json | null
          referer?: string | null
          tracking_id?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      tracking_events_2026_12: {
        Row: {
          created_at: string
          event_type: string
          id: string
          ip_address: string | null
          is_self_open: boolean | null
          link_url: string | null
          metadata: Json | null
          referer: string | null
          tracking_id: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          ip_address?: string | null
          is_self_open?: boolean | null
          link_url?: string | null
          metadata?: Json | null
          referer?: string | null
          tracking_id: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          is_self_open?: boolean | null
          link_url?: string | null
          metadata?: Json | null
          referer?: string | null
          tracking_id?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      tracking_events_2027_01: {
        Row: {
          created_at: string
          event_type: string
          id: string
          ip_address: string | null
          is_self_open: boolean | null
          link_url: string | null
          metadata: Json | null
          referer: string | null
          tracking_id: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          ip_address?: string | null
          is_self_open?: boolean | null
          link_url?: string | null
          metadata?: Json | null
          referer?: string | null
          tracking_id: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          is_self_open?: boolean | null
          link_url?: string | null
          metadata?: Json | null
          referer?: string | null
          tracking_id?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      tracking_events_2027_02: {
        Row: {
          created_at: string
          event_type: string
          id: string
          ip_address: string | null
          is_self_open: boolean | null
          link_url: string | null
          metadata: Json | null
          referer: string | null
          tracking_id: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          ip_address?: string | null
          is_self_open?: boolean | null
          link_url?: string | null
          metadata?: Json | null
          referer?: string | null
          tracking_id: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          is_self_open?: boolean | null
          link_url?: string | null
          metadata?: Json | null
          referer?: string | null
          tracking_id?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      tracking_events_2027_03: {
        Row: {
          created_at: string
          event_type: string
          id: string
          ip_address: string | null
          is_self_open: boolean | null
          link_url: string | null
          metadata: Json | null
          referer: string | null
          tracking_id: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          ip_address?: string | null
          is_self_open?: boolean | null
          link_url?: string | null
          metadata?: Json | null
          referer?: string | null
          tracking_id: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          is_self_open?: boolean | null
          link_url?: string | null
          metadata?: Json | null
          referer?: string | null
          tracking_id?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      tracking_events_2027_04: {
        Row: {
          created_at: string
          event_type: string
          id: string
          ip_address: string | null
          is_self_open: boolean | null
          link_url: string | null
          metadata: Json | null
          referer: string | null
          tracking_id: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          ip_address?: string | null
          is_self_open?: boolean | null
          link_url?: string | null
          metadata?: Json | null
          referer?: string | null
          tracking_id: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          is_self_open?: boolean | null
          link_url?: string | null
          metadata?: Json | null
          referer?: string | null
          tracking_id?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      tracking_events_default: {
        Row: {
          created_at: string
          event_type: string
          id: string
          ip_address: string | null
          is_self_open: boolean | null
          link_url: string | null
          metadata: Json | null
          referer: string | null
          tracking_id: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          ip_address?: string | null
          is_self_open?: boolean | null
          link_url?: string | null
          metadata?: Json | null
          referer?: string | null
          tracking_id: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          is_self_open?: boolean | null
          link_url?: string | null
          metadata?: Json | null
          referer?: string | null
          tracking_id?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      unsubscribed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          reason: string | null
          source: string | null
          tracking_id: string | null
          unsubscribed_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          reason?: string | null
          source?: string | null
          tracking_id?: string | null
          unsubscribed_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          reason?: string | null
          source?: string | null
          tracking_id?: string | null
          unsubscribed_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_preferences: {
        Row: {
          auto_reminder_days: number
          auto_reminder_enabled: boolean
          created_at: string
          critical_volume: number | null
          desktop_enabled: boolean
          email_digest_frequency: string | null
          email_enabled: boolean
          font_size: number | null
          id: string
          notification_sound_type: string | null
          notification_volume: number | null
          notify_on_click: boolean
          notify_on_document_download: boolean
          notify_on_document_view: boolean
          notify_on_open: boolean
          sound_enabled: boolean
          updated_at: string
          user_id: string
          version: number
          warning_volume: number | null
        }
        ComputedFields: never
        Insert: {
          auto_reminder_days?: number
          auto_reminder_enabled?: boolean
          created_at?: string
          critical_volume?: number | null
          desktop_enabled?: boolean
          email_digest_frequency?: string | null
          email_enabled?: boolean
          font_size?: number | null
          id?: string
          notification_sound_type?: string | null
          notification_volume?: number | null
          notify_on_click?: boolean
          notify_on_document_download?: boolean
          notify_on_document_view?: boolean
          notify_on_open?: boolean
          sound_enabled?: boolean
          updated_at?: string
          user_id: string
          version?: number
          warning_volume?: number | null
        }
        Update: {
          auto_reminder_days?: number
          auto_reminder_enabled?: boolean
          created_at?: string
          critical_volume?: number | null
          desktop_enabled?: boolean
          email_digest_frequency?: string | null
          email_enabled?: boolean
          font_size?: number | null
          id?: string
          notification_sound_type?: string | null
          notification_volume?: number | null
          notify_on_click?: boolean
          notify_on_document_download?: boolean
          notify_on_document_view?: boolean
          notify_on_open?: boolean
          sound_enabled?: boolean
          updated_at?: string
          user_id?: string
          version?: number
          warning_volume?: number | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      webauthn_challenges: {
        Row: {
          challenge: string
          created_at: string
          email: string | null
          expires_at: string
          id: string
          type: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          challenge: string
          created_at?: string
          email?: string | null
          expires_at: string
          id?: string
          type: string
          user_id?: string | null
        }
        Update: {
          challenge?: string
          created_at?: string
          email?: string | null
          expires_at?: string
          id?: string
          type?: string
          user_id?: string | null
        }
        Relationships: []
      }
      webauthn_credentials: {
        Row: {
          backed_up: boolean | null
          counter: number
          created_at: string
          credential_id: string
          credential_name: string | null
          device_type: string | null
          id: string
          last_used_at: string | null
          public_key: string
          transports: string[] | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          backed_up?: boolean | null
          counter?: number
          created_at?: string
          credential_id: string
          credential_name?: string | null
          device_type?: string | null
          id?: string
          last_used_at?: string | null
          public_key: string
          transports?: string[] | null
          user_id: string
        }
        Update: {
          backed_up?: boolean | null
          counter?: number
          created_at?: string
          credential_id?: string
          credential_name?: string | null
          device_type?: string | null
          id?: string
          last_used_at?: string | null
          public_key?: string
          transports?: string[] | null
          user_id?: string
        }
        Relationships: []
      }
      webhook_circuit_state: {
        Row: {
          consecutive_failures: number
          last_failure_at: string | null
          last_success_at: string | null
          next_probe_at: string | null
          opened_at: string | null
          state: string
          updated_at: string
          webhook_id: string
        }
        ComputedFields: never
        Insert: {
          consecutive_failures?: number
          last_failure_at?: string | null
          last_success_at?: string | null
          next_probe_at?: string | null
          opened_at?: string | null
          state?: string
          updated_at?: string
          webhook_id: string
        }
        Update: {
          consecutive_failures?: number
          last_failure_at?: string | null
          last_success_at?: string | null
          next_probe_at?: string | null
          opened_at?: string | null
          state?: string
          updated_at?: string
          webhook_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "webhook_circuit_state_webhook_id_fkey"
            columns: ["webhook_id"]
            isOneToOne: true
            referencedRelation: "webhook_configs"
            referencedColumns: ["id"]
          },
        ]
      }
      webhook_configs: {
        Row: {
          created_at: string
          events: string[]
          id: string
          is_active: boolean
          secret: string | null
          updated_at: string
          url: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          events?: string[]
          id?: string
          is_active?: boolean
          secret?: string | null
          updated_at?: string
          url: string
          user_id: string
          version?: number
        }
        Update: {
          created_at?: string
          events?: string[]
          id?: string
          is_active?: boolean
          secret?: string | null
          updated_at?: string
          url?: string
          user_id?: string
          version?: number
        }
        Relationships: []
      }
      webhook_idempotency: {
        Row: {
          first_seen_at: string
          idempotency_key: string
          webhook_id: string
        }
        ComputedFields: never
        Insert: {
          first_seen_at?: string
          idempotency_key: string
          webhook_id: string
        }
        Update: {
          first_seen_at?: string
          idempotency_key?: string
          webhook_id?: string
        }
        Relationships: []
      }
      webhook_logs: {
        Row: {
          attempts: number | null
          created_at: string
          duration_ms: number | null
          error: string | null
          event_type: string
          id: string
          payload: Json | null
          response_body: string | null
          response_status: number | null
          success: boolean
          tracking_id: string | null
          user_id: string
          webhook_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number | null
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          event_type: string
          id?: string
          payload?: Json | null
          response_body?: string | null
          response_status?: number | null
          success?: boolean
          tracking_id?: string | null
          user_id: string
          webhook_id?: string | null
        }
        Update: {
          attempts?: number | null
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          event_type?: string
          id?: string
          payload?: Json | null
          response_body?: string | null
          response_status?: number | null
          success?: boolean
          tracking_id?: string | null
          user_id?: string
          webhook_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "webhook_logs_webhook_id_fkey"
            columns: ["webhook_id"]
            isOneToOne: false
            referencedRelation: "webhook_configs"
            referencedColumns: ["id"]
          },
        ]
      }
      webhook_logs_2026_10: {
        Row: {
          attempts: number | null
          created_at: string
          duration_ms: number | null
          error: string | null
          event_type: string
          id: string
          payload: Json | null
          response_body: string | null
          response_status: number | null
          success: boolean
          tracking_id: string | null
          user_id: string
          webhook_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number | null
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          event_type: string
          id?: string
          payload?: Json | null
          response_body?: string | null
          response_status?: number | null
          success?: boolean
          tracking_id?: string | null
          user_id: string
          webhook_id?: string | null
        }
        Update: {
          attempts?: number | null
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          event_type?: string
          id?: string
          payload?: Json | null
          response_body?: string | null
          response_status?: number | null
          success?: boolean
          tracking_id?: string | null
          user_id?: string
          webhook_id?: string | null
        }
        Relationships: []
      }
      webhook_logs_2026_11: {
        Row: {
          attempts: number | null
          created_at: string
          duration_ms: number | null
          error: string | null
          event_type: string
          id: string
          payload: Json | null
          response_body: string | null
          response_status: number | null
          success: boolean
          tracking_id: string | null
          user_id: string
          webhook_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number | null
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          event_type: string
          id?: string
          payload?: Json | null
          response_body?: string | null
          response_status?: number | null
          success?: boolean
          tracking_id?: string | null
          user_id: string
          webhook_id?: string | null
        }
        Update: {
          attempts?: number | null
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          event_type?: string
          id?: string
          payload?: Json | null
          response_body?: string | null
          response_status?: number | null
          success?: boolean
          tracking_id?: string | null
          user_id?: string
          webhook_id?: string | null
        }
        Relationships: []
      }
      webhook_logs_2026_12: {
        Row: {
          attempts: number | null
          created_at: string
          duration_ms: number | null
          error: string | null
          event_type: string
          id: string
          payload: Json | null
          response_body: string | null
          response_status: number | null
          success: boolean
          tracking_id: string | null
          user_id: string
          webhook_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number | null
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          event_type: string
          id?: string
          payload?: Json | null
          response_body?: string | null
          response_status?: number | null
          success?: boolean
          tracking_id?: string | null
          user_id: string
          webhook_id?: string | null
        }
        Update: {
          attempts?: number | null
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          event_type?: string
          id?: string
          payload?: Json | null
          response_body?: string | null
          response_status?: number | null
          success?: boolean
          tracking_id?: string | null
          user_id?: string
          webhook_id?: string | null
        }
        Relationships: []
      }
      webhook_logs_2027_01: {
        Row: {
          attempts: number | null
          created_at: string
          duration_ms: number | null
          error: string | null
          event_type: string
          id: string
          payload: Json | null
          response_body: string | null
          response_status: number | null
          success: boolean
          tracking_id: string | null
          user_id: string
          webhook_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number | null
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          event_type: string
          id?: string
          payload?: Json | null
          response_body?: string | null
          response_status?: number | null
          success?: boolean
          tracking_id?: string | null
          user_id: string
          webhook_id?: string | null
        }
        Update: {
          attempts?: number | null
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          event_type?: string
          id?: string
          payload?: Json | null
          response_body?: string | null
          response_status?: number | null
          success?: boolean
          tracking_id?: string | null
          user_id?: string
          webhook_id?: string | null
        }
        Relationships: []
      }
      webhook_logs_2027_02: {
        Row: {
          attempts: number | null
          created_at: string
          duration_ms: number | null
          error: string | null
          event_type: string
          id: string
          payload: Json | null
          response_body: string | null
          response_status: number | null
          success: boolean
          tracking_id: string | null
          user_id: string
          webhook_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number | null
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          event_type: string
          id?: string
          payload?: Json | null
          response_body?: string | null
          response_status?: number | null
          success?: boolean
          tracking_id?: string | null
          user_id: string
          webhook_id?: string | null
        }
        Update: {
          attempts?: number | null
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          event_type?: string
          id?: string
          payload?: Json | null
          response_body?: string | null
          response_status?: number | null
          success?: boolean
          tracking_id?: string | null
          user_id?: string
          webhook_id?: string | null
        }
        Relationships: []
      }
      webhook_logs_2027_03: {
        Row: {
          attempts: number | null
          created_at: string
          duration_ms: number | null
          error: string | null
          event_type: string
          id: string
          payload: Json | null
          response_body: string | null
          response_status: number | null
          success: boolean
          tracking_id: string | null
          user_id: string
          webhook_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number | null
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          event_type: string
          id?: string
          payload?: Json | null
          response_body?: string | null
          response_status?: number | null
          success?: boolean
          tracking_id?: string | null
          user_id: string
          webhook_id?: string | null
        }
        Update: {
          attempts?: number | null
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          event_type?: string
          id?: string
          payload?: Json | null
          response_body?: string | null
          response_status?: number | null
          success?: boolean
          tracking_id?: string | null
          user_id?: string
          webhook_id?: string | null
        }
        Relationships: []
      }
      webhook_logs_2027_04: {
        Row: {
          attempts: number | null
          created_at: string
          duration_ms: number | null
          error: string | null
          event_type: string
          id: string
          payload: Json | null
          response_body: string | null
          response_status: number | null
          success: boolean
          tracking_id: string | null
          user_id: string
          webhook_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number | null
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          event_type: string
          id?: string
          payload?: Json | null
          response_body?: string | null
          response_status?: number | null
          success?: boolean
          tracking_id?: string | null
          user_id: string
          webhook_id?: string | null
        }
        Update: {
          attempts?: number | null
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          event_type?: string
          id?: string
          payload?: Json | null
          response_body?: string | null
          response_status?: number | null
          success?: boolean
          tracking_id?: string | null
          user_id?: string
          webhook_id?: string | null
        }
        Relationships: []
      }
      webhook_logs_default: {
        Row: {
          attempts: number | null
          created_at: string
          duration_ms: number | null
          error: string | null
          event_type: string
          id: string
          payload: Json | null
          response_body: string | null
          response_status: number | null
          success: boolean
          tracking_id: string | null
          user_id: string
          webhook_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number | null
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          event_type: string
          id?: string
          payload?: Json | null
          response_body?: string | null
          response_status?: number | null
          success?: boolean
          tracking_id?: string | null
          user_id: string
          webhook_id?: string | null
        }
        Update: {
          attempts?: number | null
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          event_type?: string
          id?: string
          payload?: Json | null
          response_body?: string | null
          response_status?: number | null
          success?: boolean
          tracking_id?: string | null
          user_id?: string
          webhook_id?: string | null
        }
        Relationships: []
      }
      webhook_retry_queue: {
        Row: {
          attempts: number
          created_at: string
          event_type: string
          id: string
          last_error: string | null
          max_attempts: number
          next_attempt_at: string
          payload: NonNullable<Json>
          source_log_id: string | null
          status: string
          updated_at: string
          user_id: string
          webhook_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          event_type: string
          id?: string
          last_error?: string | null
          max_attempts?: number
          next_attempt_at?: string
          payload: NonNullable<Json>
          source_log_id?: string | null
          status?: string
          updated_at?: string
          user_id: string
          webhook_id: string
        }
        Update: {
          attempts?: number
          created_at?: string
          event_type?: string
          id?: string
          last_error?: string | null
          max_attempts?: number
          next_attempt_at?: string
          payload?: NonNullable<Json>
          source_log_id?: string | null
          status?: string
          updated_at?: string
          user_id?: string
          webhook_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "webhook_retry_queue_webhook_id_fkey"
            columns: ["webhook_id"]
            isOneToOne: false
            referencedRelation: "webhook_configs"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_configs: {
        Row: {
          api_key: string | null
          auto_follow_up: boolean | null
          business_hours_only: boolean | null
          created_at: string | null
          enabled: boolean | null
          follow_up_delay: number | null
          follow_up_message: string | null
          id: string
          max_retries: number | null
          phone_number: string | null
          updated_at: string | null
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          api_key?: string | null
          auto_follow_up?: boolean | null
          business_hours_only?: boolean | null
          created_at?: string | null
          enabled?: boolean | null
          follow_up_delay?: number | null
          follow_up_message?: string | null
          id?: string
          max_retries?: number | null
          phone_number?: string | null
          updated_at?: string | null
          user_id: string
          version?: number
        }
        Update: {
          api_key?: string | null
          auto_follow_up?: boolean | null
          business_hours_only?: boolean | null
          created_at?: string | null
          enabled?: boolean | null
          follow_up_delay?: number | null
          follow_up_message?: string | null
          id?: string
          max_retries?: number | null
          phone_number?: string | null
          updated_at?: string | null
          user_id?: string
          version?: number
        }
        Relationships: []
      }
      whitelabel_config: {
        Row: {
          created_at: string
          custom_domain: string | null
          custom_link_path: string | null
          custom_pixel_path: string | null
          hide_branding: boolean | null
          id: string
          tracking_brand: string | null
          updated_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          custom_domain?: string | null
          custom_link_path?: string | null
          custom_pixel_path?: string | null
          hide_branding?: boolean | null
          id?: string
          tracking_brand?: string | null
          updated_at?: string
          user_id: string
          version?: number
        }
        Update: {
          created_at?: string
          custom_domain?: string | null
          custom_link_path?: string | null
          custom_pixel_path?: string | null
          hide_branding?: boolean | null
          id?: string
          tracking_brand?: string | null
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: []
      }
    }
    Views: {
      admin_cache_hit_ratio: {
        Row: {
          cache_type: string | null
          hit_ratio_pct: number | null
          hits: number | null
          reads: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      admin_cron_status: {
        Row: {
          active: boolean | null
          failures_24h: number | null
          jobname: string | null
          last_duration_sec: number | null
          last_end: string | null
          last_message: string | null
          last_start: string | null
          last_status: string | null
          schedule: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      admin_partition_coverage: {
        Row: {
          coverage_until: string | null
          future_partitions: number | null
          parent_table: unknown
          partitions: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      admin_slow_queries: {
        Row: {
          cache_hit_ratio_pct: number | null
          calls: number | null
          max_exec_ms: number | null
          mean_exec_ms: number | null
          query: string | null
          queryid: number | null
          rows: number | null
          stddev_exec_ms: number | null
          total_exec_ms: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      admin_table_health: {
        Row: {
          autovacuum_count: number | null
          dead_rows: number | null
          dead_tuple_pct: number | null
          last_analyze: string | null
          last_autoanalyze: string | null
          last_autovacuum: string | null
          last_vacuum: string | null
          live_rows: number | null
          rows_modified_since_analyze: number | null
          schemaname: unknown
          table_name: unknown
          total_size: string | null
          total_size_bytes: number | null
          vacuum_count: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      email_stats_mv: {
        Row: {
          bounce_detected_at: string | null
          bounce_reason: string | null
          bounce_type: string | null
          click_count: number | null
          created_at: string | null
          delivery_status: string | null
          first_opened_at: string | null
          id: string | null
          last_opened_at: string | null
          metadata: Json | null
          open_count: number | null
          recipient_email: string | null
          sender_email: string | null
          subject: string | null
          total_link_clicks: number | null
          tracking_id: string | null
          unique_links_clicked: number | null
          unique_opens: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      indicadores_360_chaves_publicas: {
        Row: {
          ativo: boolean | null
          criado_em: string | null
          id: string | null
          nome: string | null
          revogado_em: string | null
          ultimo_acesso_em: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          criado_em?: string | null
          id?: string | null
          nome?: string | null
          revogado_em?: string | null
          ultimo_acesso_em?: string | null
        }
        Update: {
          ativo?: boolean | null
          criado_em?: string | null
          id?: string | null
          nome?: string | null
          revogado_em?: string | null
          ultimo_acesso_em?: string | null
        }
        Relationships: []
      }
      tracking_events_monthly_agg: {
        Row: {
          distinct_ips: number | null
          event_count: number | null
          event_type: string | null
          first_event_at: string | null
          last_event_at: string | null
          month: string | null
          tracking_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "tracking_events_tracking_id_fkey"
            columns: ["tracking_id"]
            isOneToOne: false
            referencedRelation: "email_stats_mv"
            referencedColumns: ["tracking_id"]
          },
          {
            foreignKeyName: "tracking_events_tracking_id_fkey"
            columns: ["tracking_id"]
            isOneToOne: false
            referencedRelation: "tracked_emails"
            referencedColumns: ["tracking_id"]
          },
          {
            foreignKeyName: "tracking_events_tracking_id_fkey"
            columns: ["tracking_id"]
            isOneToOne: false
            referencedRelation: "v_tracking_summary"
            referencedColumns: ["tracking_id"]
          },
        ]
      }
      v_tracking_summary: {
        Row: {
          click_count: number | null
          id: string | null
          last_opened_at: string | null
          open_count: number | null
          recipient_email: string | null
          sent_at: string | null
          status: string | null
          subject: string | null
          tracking_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      admin_alert_sanity_check: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_auto_promote_ab_winners: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_blocking_queries: {
        Args: Record<PropertyKey, never>
        Returns: {
          blocked_pid: number
          blocked_query: string
          blocked_user: string
          blocking_pid: number
          blocking_query: string
          blocking_user: string
          waited_seconds: number
        }[]
      }
      admin_capture_health_score_snapshot: {
        Args: { _source?: string }
        Returns: {
          breakdown: NonNullable<Json>
          captured_by: string | null
          created_at: string
          grade: string
          id: string
          score: number
          source: string
        }
        SetofOptions: {
          from: "*"
          to: "health_score_snapshots"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_cleanup_index_advisor_runs: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_critical_alerts_summary:
        | {
            Args: { _hours?: number }
            Returns: {
              event_type: string
              failed: number
              last_seen: string
              pending: number
              sent: number
              severity: string
              total: number
            }[]
          }
        | {
            Args: { _hours?: number; _search?: string }
            Returns: {
              event_type: string
              failed: number
              last_seen: string
              pending: number
              sent: number
              severity: string
              total: number
            }[]
          }
      admin_data_integrity_check: {
        Args: Record<PropertyKey, never>
        Returns: {
          check_name: string
          severity: string
          violations: number
        }[]
      }
      admin_detect_schema_drift: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_execute_index_drop:
        | {
            Args: {
              _dry_run?: boolean
              _force?: boolean
              _index_name: string
              _requested_by?: string
            }
            Returns: Json
          }
        | {
            Args: {
              _capture_baseline?: boolean
              _dry_run?: boolean
              _force?: boolean
              _index_name: string
              _requested_by?: string
            }
            Returns: Json
          }
      admin_find_orphan_pii: {
        Args: Record<PropertyKey, never>
        Returns: {
          orphan_count: number
          source_table: string
        }[]
      }
      admin_index_advisor: {
        Args: { min_seq_scans?: number }
        Returns: {
          avg_tuples_per_scan: number
          idx_scan: number
          n_live_tup: number
          recommendation: string
          schema_name: string
          seq_scan: number
          seq_scan_ratio_pct: number
          seq_tup_read: number
          table_name: string
          table_size: string
        }[]
      }
      admin_index_ranking: {
        Args: { _limit?: number; _period_days?: number }
        Returns: {
          classification: string
          current_size_bytes: number
          index_name: string
          period_scans: number
          rank_position: number
          schema_name: string
          table_name: string
        }[]
      }
      admin_index_usage: {
        Args: Record<PropertyKey, never>
        Returns: {
          idx_scan: number
          idx_tup_fetch: number
          idx_tup_read: number
          index_size: string
          indexname: string
          schemaname: string
          tablename: string
        }[]
      }
      admin_index_usage_by_table: {
        Args: { _period_days?: number }
        Returns: {
          cold_indexes: number
          index_count: number
          schema_name: string
          table_name: string
          total_scans: number
          total_size_bytes: number
        }[]
      }
      admin_index_usage_trend: {
        Args: { _days?: number; _limit?: number }
        Returns: {
          avg_size_bytes: number
          bucket_date: string
          index_name: string
          scans_delta: number
          table_name: string
          total_scans: number
        }[]
      }
      admin_last_index_advisor_cleanup: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_list_critical_alerts:
        | {
            Args: {
              _dispatch_status?: string
              _event_types?: string[]
              _hours?: number
              _limit?: number
              _offset?: number
              _severities?: string[]
            }
            Returns: {
              admin_count: number
              channels: string[]
              created_at: string
              description: string
              dispatch_status: string
              dispatched_at: string
              error_message: string
              event_type: string
              id: string
              metadata: Json
              severity: string
              total_count: number
            }[]
          }
        | {
            Args: {
              _dispatch_status?: string
              _event_types?: string[]
              _hours?: number
              _limit?: number
              _offset?: number
              _search?: string
              _severities?: string[]
            }
            Returns: {
              admin_count: number
              channels: string[]
              created_at: string
              description: string
              dispatch_status: string
              dispatched_at: string
              error_message: string
              event_type: string
              id: string
              metadata: Json
              severity: string
              total_count: number
            }[]
          }
      admin_list_cron_failures: {
        Args: { _limit?: number }
        Returns: {
          attempts: number
          created_at: string
          error_message: string
          id: string
          job_name: string
          replayed_at: string
          status_code: number
          url: string
        }[]
      }
      admin_list_health_score_snapshots: {
        Args: { _limit?: number }
        Returns: {
          breakdown: Json
          captured_by: string
          created_at: string
          grade: string
          id: string
          score: number
          source: string
        }[]
      }
      admin_list_index_advisor_runs: {
        Args: { _limit?: number }
        Returns: {
          details: Json
          high_count: number
          id: string
          medium_count: number
          ran_at: string
          triggered_by: string
        }[]
      }
      admin_ops_dashboard: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_pool_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_preview_index_drop: { Args: { _index_name: string }; Returns: Json }
      admin_query_regressions: {
        Args: { _threshold_pct?: number }
        Returns: {
          baseline_mean_ms: number
          current_calls: number
          current_mean_ms: number
          query_text: string
          queryid: number
          regression_pct: number
        }[]
      }
      admin_replay_cron_failure: {
        Args: { _failure_id: string }
        Returns: Json
      }
      admin_report_orphan_pii: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_reset_webhook_circuit: {
        Args: { _webhook_id: string }
        Returns: Json
      }
      admin_restore_dropped_index: {
        Args: { _drop_id: string; _requested_by?: string }
        Returns: Json
      }
      admin_rls_canary: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_rls_canary_full: {
        Args: Record<PropertyKey, never>
        Returns: {
          detail: string
          operation: string
          passed: boolean
          target: string
          test_type: string
        }[]
      }
      admin_rls_canary_write: {
        Args: Record<PropertyKey, never>
        Returns: {
          actual: string
          detail: string
          expected: string
          operation: string
          passed: boolean
          table_name: string
        }[]
      }
      admin_run_index_advisor: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_signing_key_status: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_stale_archive_verifications: {
        Args: Record<PropertyKey, never>
        Returns: {
          age_hours: number
          archive_id: string
          archived_at: string
          partition_name: string
        }[]
      }
      admin_stale_indexes: {
        Args: { _days?: number }
        Returns: {
          current_scans: number
          first_seen: string
          index_name: string
          index_size: string
          last_seen: string
          scans_delta: number
          schema_name: string
          table_name: string
        }[]
      }
      admin_system_health_score: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_system_health_score_impl: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_table_bloat: {
        Args: Record<PropertyKey, never>
        Returns: {
          bloat_ratio_pct: number
          bloat_size: string
          dead_rows: number
          live_rows: number
          schema_name: string
          table_name: string
          table_size: string
          total_size: string
        }[]
      }
      admin_webhook_circuit_dashboard: {
        Args: Record<PropertyKey, never>
        Returns: {
          consecutive_failures: number
          last_failure_at: string
          last_success_at: string
          next_probe_at: string
          opened_at: string
          owner_user_id: string
          state: string
          updated_at: string
          webhook_id: string
          webhook_name: string
          webhook_url: string
        }[]
      }
      admin_webhook_failure_rates: {
        Args: Record<PropertyKey, never>
        Returns: {
          failure_24h: number
          failure_7d: number
          failure_rate_24h: number
          failure_rate_7d: number
          is_active: boolean
          last_failure_at: string
          last_success_at: string
          success_24h: number
          success_7d: number
          total_24h: number
          total_7d: number
          webhook_id: string
          webhook_url: string
        }[]
      }
      admin_webhook_retry_history: {
        Args: { _limit?: number }
        Returns: {
          attempts: number
          created_at: string
          event_type: string
          id: string
          last_error: string
          max_attempts: number
          next_attempt_at: string
          status: string
          updated_at: string
          webhook_id: string
          webhook_url: string
        }[]
      }
      alert_query_regressions: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      analyze_index_post_drop: { Args: { _analysis_id: string }; Returns: Json }
      analyze_index_pre_drop: {
        Args: { _index_name: string; _top_n?: number }
        Returns: Json
      }
      archive_partition_before_drop: {
        Args: { _dry_run?: boolean; _parent_table: string; _partition: string }
        Returns: Json
      }
      auto_promote_ab_winners: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      calculate_domain_deliverability: {
        Args: { p_user_id: string }
        Returns: {
          bounce_rate: number
          delivery_rate: number
          domain: string
          open_rate: number
          reputation_score: number
          total_bounced: number
          total_delivered: number
          total_opened: number
          total_sent: number
        }[]
      }
      capture_index_usage_snapshot: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      capture_query_performance_snapshot: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      check_bounce_alerts: {
        Args: { p_user_id: string }
        Returns: {
          bounce_rate: number
          domain: string
          severity: string
          threshold: number
        }[]
      }
      check_lockout_status: {
        Args: { _email: string; _ip_address?: string }
        Returns: {
          failed_attempts: number
          is_locked: boolean
          lockout_remaining_seconds: number
          lockout_until: string
        }[]
      }
      check_login_attempts: {
        Args: {
          _email: string
          _ip_address: string
          _max_attempts?: number
          _window_minutes?: number
        }
        Returns: boolean
      }
      check_stagnant_indexes: {
        Args: { _min_days?: number; _min_size_mb?: number }
        Returns: Json
      }
      claim_webhook_retries: {
        Args: { p_batch_size?: number }
        Returns: {
          attempts: number
          event_type: string
          id: string
          max_attempts: number
          payload: Json
          user_id: string
          webhook_id: string
        }[]
      }
      cleanup_expired_challenges: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_old_index_advisor_runs: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      cleanup_webhook_idempotency: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      compute_adaptive_limit: {
        Args: { _base_limit: number; _ip: string; _user_id: string }
        Returns: number
      }
      compute_sprt_boundary: {
        Args: {
          _alpha?: number
          _n_a: number
          _n_b: number
          _tau2?: number
          _x_a: number
          _x_b: number
        }
        Returns: Json
      }
      consume_mfa_backup_code: {
        Args: { _code: string; _user_id: string }
        Returns: boolean
      }
      count_dsar_sla_misses: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      create_bounce_alert: {
        Args: {
          _alert_type?: string
          _bounce_rate: number
          _domain: string
          _threshold: number
          _user_id: string
        }
        Returns: string
      }
      create_password_reset_token: {
        Args: { _expires_at: string; _token: string; _user_id: string }
        Returns: string
      }
      create_webauthn_challenge: {
        Args: {
          _challenge: string
          _email: string
          _expires_at: string
          _type: string
          _user_id: string
        }
        Returns: string
      }
      crm_create_deal: {
        Args: {
          p_email?: string
          p_source?: string
          p_stage?: string
          p_title: string
          p_value?: number
        }
        Returns: {
          id: string
          is_new: boolean
        }[]
      }
      crm_register_activity: {
        Args: {
          p_description?: string
          p_email?: string
          p_subject: string
          p_tracking_id?: string
          p_type: string
        }
        Returns: string
      }
      crm_upsert_contact: {
        Args: {
          p_company?: string
          p_email: string
          p_name?: string
          p_phone?: string
          p_source?: string
        }
        Returns: {
          id: string
          is_new: boolean
        }[]
      }
      db_health_check: { Args: Record<PropertyKey, never>; Returns: Json }
      dispatch_critical_alerts: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      ensure_audit_logs_partition: {
        Args: { target_month: string }
        Returns: undefined
      }
      ensure_future_partitions: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      ensure_login_attempts_partition: {
        Args: { target_month: string }
        Returns: undefined
      }
      ensure_rate_limit_logs_partition: {
        Args: { target_month: string }
        Returns: undefined
      }
      ensure_security_events_partition: {
        Args: { target_month: string }
        Returns: undefined
      }
      ensure_tracking_events_partition: {
        Args: { target_month: string }
        Returns: undefined
      }
      ensure_webhook_logs_partition: {
        Args: { target_month: string }
        Returns: undefined
      }
      exec_sql: { Args: { query: string }; Returns: Json[] }
      finalize_webhook_retry: {
        Args: { p_error?: string; p_id: string; p_success: boolean }
        Returns: undefined
      }
      generate_mfa_backup_codes: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      get_due_reminders: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          id: string
          recipient_email: string
          reminder_days: number
          subject: string
          tracking_id: string
          user_id: string
        }[]
      }
      get_emails_with_stats: {
        Args: {
          p_end_date?: string
          p_last_id?: string
          p_last_timestamp?: string
          p_limit?: number
          p_search?: string
          p_start_date?: string
          p_status?: string
          p_user_id: string
        }
        Returns: {
          bounce_detected_at: string
          bounce_reason: string
          bounce_type: string
          click_count: number
          created_at: string
          delivery_status: string
          first_opened_at: string
          id: string
          last_opened_at: string
          metadata: Json
          open_count: number
          recipient_email: string
          sender_email: string
          subject: string
          total_count: number
          total_link_clicks: number
          tracking_id: string
          unique_links_clicked: number
          unique_opens: number
          user_id: string
        }[]
      }
      get_geo_stats: {
        Args: { p_user_id: string }
        Returns: {
          city: string
          click_count: number
          country: string
          open_count: number
        }[]
      }
      get_lockout_status: {
        Args: { _email: string }
        Returns: {
          failed_attempts: number
          is_locked: boolean
          lockout_until: string
        }[]
      }
      get_tracking_monthly_stats: {
        Args: { _months?: number; _user_id: string }
        Returns: {
          distinct_ips: number
          event_count: number
          event_type: string
          month: string
        }[]
      }
      get_user_permissions: {
        Args: { _user_id: string }
        Returns: {
          category: string
          permission_key: string
          permission_name: string
        }[]
      }
      get_user_tracking_stats: {
        Args: { p_user_id: string }
        Returns: {
          bounce_rate: number
          click_rate: number
          open_rate: number
          total_bounces: number
          total_clicks: number
          total_emails: number
          total_opens: number
        }[]
      }
      has_permission: {
        Args: { _permission_key: string; _user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_ab_metrics: {
        Args: {
          p_clicks?: number
          p_id: string
          p_opens?: number
          p_sends?: number
          p_variant: string
        }
        Returns: undefined
      }
      increment_link_click_count: {
        Args: { p_link_id: string }
        Returns: undefined
      }
      increment_poll_option_votes: {
        Args: { p_option_id: string }
        Returns: undefined
      }
      increment_sequence_completed: {
        Args: { seq_id: string }
        Returns: undefined
      }
      indicadores_360_chave_emitir: {
        Args: { p_nome: string }
        Returns: string
      }
      indicadores_360_chave_revogar: {
        Args: { p_nome: string }
        Returns: boolean
      }
      indicadores_360_fuxico: { Args: { desde?: string }; Returns: Json }
      indicadores_360_fuxico_calcular: {
        Args: { p_desde?: string }
        Returns: Json
      }
      indicadores_360_versao: { Args: { p_fonte?: string }; Returns: string }
      internal_get_config: { Args: { _key: string }; Returns: string }
      is_country_allowed: { Args: { _country_code: string }; Returns: boolean }
      is_ip_blocked: { Args: { _ip_address: string }; Returns: boolean }
      is_ip_whitelisted: { Args: { _ip_address: string }; Returns: boolean }
      is_service_context: { Args: Record<PropertyKey, never>; Returns: boolean }
      log_audit_event: {
        Args: {
          p_description: string
          p_event_type: string
          p_metadata?: Json
          p_severity: string
          p_user_id: string
        }
        Returns: string
      }
      log_security_event: {
        Args: {
          _description: string
          _event_type: string
          _ip_address?: string
          _metadata?: Json
          _severity: string
          _user_agent?: string
          _user_id: string
        }
        Returns: string
      }
      manage_email_verification_token: {
        Args: {
          _email: string
          _expires_at: string
          _token: string
          _user_id: string
        }
        Returns: string
      }
      monitor_archive_and_webhook_health: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      monitor_cron_jobs: { Args: Record<PropertyKey, never>; Returns: number }
      monitor_table_bloat: { Args: Record<PropertyKey, never>; Returns: number }
      parse_alert_search: {
        Args: { _search: string }
        Returns: {
          field: string
          kind: string
          value: string
        }[]
      }
      preview_ab_segment: {
        Args: { p_filters?: Json; p_user_id: string }
        Returns: {
          engagement_score: number
          recipient_email: string
          score_level: string
        }[]
      }
      promote_ab_winner: {
        Args: { _test_id: string; _winner: string }
        Returns: Json
      }
      recalculate_all_contact_scores: {
        Args: { p_user_id: string }
        Returns: number
      }
      record_failed_login: {
        Args: { _email: string; _ip_address?: string }
        Returns: {
          is_now_locked: boolean
          lockout_seconds: number
          total_attempts: number
        }[]
      }
      record_login_attempt: {
        Args: {
          _email: string
          _ip_address?: string
          _metadata?: Json
          _success?: boolean
          _user_agent?: string
        }
        Returns: string
      }
      refresh_email_stats_mv: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      refresh_tracking_events_monthly_agg: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      release_singleton_job: { Args: { _job_key: string }; Returns: undefined }
      replay_cron_failure: { Args: { _failure_id: string }; Returns: number }
      replay_failed_webhooks: {
        Args: { _limit?: number; _webhook_id: string }
        Returns: Json
      }
      reset_login_lockout: { Args: { _email: string }; Returns: undefined }
      reset_slow_query_stats: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      run_cron_job: { Args: { _job_name: string; _sql: string }; Returns: Json }
      run_index_advisor_check: {
        Args: { _triggered_by?: string }
        Returns: Json
      }
      run_proactive_maintenance: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      run_retention_cleanup: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      run_tracking_events_retention: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      safe_http_post: {
        Args: { _body: Json; _headers: Json; _job_name: string; _url: string }
        Returns: number
      }
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      snapshot_schema: { Args: Record<PropertyKey, never>; Returns: string }
      try_claim_webhook_idempotency: {
        Args: { _key: string; _webhook_id: string }
        Returns: boolean
      }
      try_singleton_job: { Args: { _job_key: string }; Returns: boolean }
      update_contact_score: {
        Args: { p_email: string; p_user_id: string }
        Returns: undefined
      }
      use_password_reset_token: { Args: { _token: string }; Returns: string }
      verify_email_token: { Args: { _token: string }; Returns: boolean }
      verify_partition_archive: {
        Args: {
          _archive_id: string
          _checksum_sha256: string
          _object_exists: boolean
          _row_count: number
        }
        Returns: {
          archive_id: string
          message: string
          status: string
        }[]
      }
      verify_webauthn_challenge: {
        Args: { _challenge: string }
        Returns: {
          email: string
          type: string
          user_id: string
        }[]
      }
      wcb_can_dispatch: {
        Args: { _cooldown_seconds?: number; _webhook_id: string }
        Returns: boolean
      }
      wcb_record_result: {
        Args: {
          _failure_threshold?: number
          _failure_window_seconds?: number
          _success: boolean
          _webhook_id: string
        }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "user"
      permission_type:
        | "read"
        | "write"
        | "delete"
        | "admin"
        | "manage_users"
        | "manage_roles"
        | "view_analytics"
        | "export_data"
        | "manage_webhooks"
        | "manage_templates"
        | "view_audit_logs"
        | "manage_security"
        | "manage_mfa"
        | "manage_rate_limits"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      app_role: ["admin", "user"],
      permission_type: [
        "read",
        "write",
        "delete",
        "admin",
        "manage_users",
        "manage_roles",
        "view_analytics",
        "export_data",
        "manage_webhooks",
        "manage_templates",
        "view_audit_logs",
        "manage_security",
        "manage_mfa",
        "manage_rate_limits",
      ],
    },
  },
} as const
