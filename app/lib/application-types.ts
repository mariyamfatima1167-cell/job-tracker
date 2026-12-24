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
  updated_at: string;
};

export type ApplicationFields = Pick<
  Application,
  "company" | "role" | "applied_date" | "status" | "notes"
>;

export type CareerPathProgress = {
  id: number;
  user_id: string;
  selected_skills: string[];
  completed_steps: string[];
  created_at: string;
  updated_at: string;
};

export type ProfileProject = {
  title: string;
  description: string;
  url: string;
};

export type UserProfile = {
  id: number;
  user_id: string;
  name: string;
  headline: string;
  education: string;
  skills: string[];
  portfolio_url: string;
  github_url: string;
  linkedin_url: string;
  projects: ProfileProject[];
  setup_skipped: boolean;
  created_at: string;
  updated_at: string;
};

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
          updated_at?: string;
        };
        Update: Partial<ApplicationFields> & {
          user_id?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      career_path_progress: {
        Row: CareerPathProgress;
        Insert: {
          id?: number;
          user_id?: string;
          selected_skills?: string[];
          completed_steps?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Pick<CareerPathProgress, "selected_skills" | "completed_steps" | "updated_at">> & {
          user_id?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: UserProfile;
        Insert: {
          id?: number;
          user_id?: string;
          name?: string;
          headline?: string;
          education?: string;
          skills?: string[];
          portfolio_url?: string;
          github_url?: string;
          linkedin_url?: string;
          projects?: ProfileProject[];
          setup_skipped?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Pick<UserProfile, "name" | "headline" | "education" | "skills" | "portfolio_url" | "github_url" | "linkedin_url" | "projects" | "setup_skipped" | "updated_at">> & {
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
};
