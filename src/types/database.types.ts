export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  uplink: {
    Tables: {
      articles: {
        Row: {
          slug: string;
          position: number;
          part: 'start' | 'watch' | 'connect';
          title: string;
          title_ar: string;
          body: string;
          body_ar: string;
        };
        Insert: {
          slug: string;
          position: number;
          part: 'start' | 'watch' | 'connect';
          title: string;
          title_ar: string;
          body: string;
          body_ar: string;
        };
        Update: {
          slug?: string;
          position?: number;
          part?: 'start' | 'watch' | 'connect';
          title?: string;
          title_ar?: string;
          body?: string;
          body_ar?: string;
        };
        Relationships: [];
      };
      changes: {
        Row: {
          id: string;
          day: string;
          tag: 'new' | 'better' | 'fixed';
          title: string;
          title_ar: string;
          body: string;
          body_ar: string;
        };
        Insert: {
          id?: string;
          day: string;
          tag: 'new' | 'better' | 'fixed';
          title: string;
          title_ar: string;
          body: string;
          body_ar: string;
        };
        Update: {
          id?: string;
          day?: string;
          tag?: 'new' | 'better' | 'fixed';
          title?: string;
          title_ar?: string;
          body?: string;
          body_ar?: string;
        };
        Relationships: [];
      };
      incidents: {
        Row: {
          id: string;
          service: string;
          at: string;
          minutes: number;
          title: string;
          title_ar: string;
          said: Json;
        };
        Insert: {
          id?: string;
          service: string;
          at: string;
          minutes: number;
          title: string;
          title_ar: string;
          said: Json;
        };
        Update: {
          id?: string;
          service?: string;
          at?: string;
          minutes?: number;
          title?: string;
          title_ar?: string;
          said?: Json;
        };
        Relationships: [
          {
            foreignKeyName: 'incidents_service_fkey';
            columns: ['service'];
            isOneToOne: false;
            referencedRelation: 'services';
            referencedColumns: ['slug'];
          },
        ];
      };
      monitors: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          url: string;
          every: 'five' | 'one' | 'quarter';
          is_paused: boolean;
          made_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          name: string;
          url: string;
          every?: 'five' | 'one' | 'quarter';
          is_paused?: boolean;
          made_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          url?: string;
          every?: 'five' | 'one' | 'quarter';
          is_paused?: boolean;
          made_at?: string;
        };
        Relationships: [];
      };
      outages: {
        Row: {
          id: string;
          monitor_id: string;
          began_at: string;
          ended_at: string | null;
        };
        Insert: {
          id?: string;
          monitor_id: string;
          began_at?: string;
          ended_at?: string | null;
        };
        Update: {
          id?: string;
          monitor_id?: string;
          began_at?: string;
          ended_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'outages_monitor_id_fkey';
            columns: ['monitor_id'];
            isOneToOne: false;
            referencedRelation: 'monitors';
            referencedColumns: ['id'];
          },
        ];
      };
      services: {
        Row: {
          slug: string;
          position: number;
          name: string;
          name_ar: string;
        };
        Insert: {
          slug: string;
          position: number;
          name: string;
          name_ar: string;
        };
        Update: {
          slug?: string;
          position?: number;
          name?: string;
          name_ar?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      fill_demo: {
        Args: { language: string };
        Returns: undefined;
      };
      pull: {
        Args: { monitor: string };
        Returns: undefined;
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
