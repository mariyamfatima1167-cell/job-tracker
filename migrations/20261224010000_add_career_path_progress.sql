CREATE TABLE public.career_path_progress (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id TEXT NOT NULL DEFAULT auth.uid() UNIQUE,
    selected_skills TEXT[] NOT NULL DEFAULT '{}',
    completed_steps TEXT[] NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.career_path_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY career_path_progress_select_own
ON public.career_path_progress FOR SELECT
TO authenticated
USING ((SELECT auth.uid()) = user_id);

CREATE POLICY career_path_progress_insert_own
ON public.career_path_progress FOR INSERT
TO authenticated
WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY career_path_progress_update_own
ON public.career_path_progress FOR UPDATE
TO authenticated
USING ((SELECT auth.uid()) = user_id)
WITH CHECK ((SELECT auth.uid()) = user_id);

GRANT SELECT, INSERT, UPDATE
ON public.career_path_progress TO authenticated;

GRANT USAGE, SELECT
ON SEQUENCE public.career_path_progress_id_seq TO authenticated;
