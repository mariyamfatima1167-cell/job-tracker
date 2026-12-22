export const applicationStatuses = [
  "Applied",
  "In Review",
  "Interview",
  "Offer",
  "Rejected",
  "Withdrawn",
] as const;

export type ApplicationStatus = (typeof applicationStatuses)[number];

export type Application = {
  id: number;
  user_id: string;
  company: string;
  role: string;
  applied_date: string;
  status: ApplicationStatus;
  notes: string | null;
  created_at: string;
};

export type ApplicationFields = Pick<
  Application,
  "company" | "role" | "applied_date" | "status" | "notes"
>;

export type Database = {
  public: {
    Tables: {
      applications: {
        Row: Application;
        Insert: {
          id?: number;
          user_id?: string;
          company: string;
          role: string;
          applied_date: string;
          status: ApplicationStatus;
          notes?: string | null;
          created_at?: string;
        };
        Update: Partial<ApplicationFields> & {
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
};
