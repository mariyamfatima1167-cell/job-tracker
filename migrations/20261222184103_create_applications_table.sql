CREATE TABLE public.applications (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id TEXT NOT NULL DEFAULT auth.uid(),
    company TEXT NOT NULL,
    role TEXT NOT NULL,
    applied_date DATE NOT NULL,
    status TEXT NOT NULL DEFAULT 'Applied'
        CHECK (status IN (
            'Applied',
            'In Review',
            'Interview',
            'Offer',
            'Rejected',
            'Withdrawn'
        )),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (LENGTH(TRIM(company)) > 0),
    CHECK (LENGTH(TRIM(role)) > 0)
);

CREATE INDEX applications_user_date_idx
ON public.applications (user_id, applied_date DESC);

ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY applications_select_own
ON public.applications FOR SELECT
TO authenticated
USING ((SELECT auth.uid()) = user_id);

CREATE POLICY applications_insert_own
ON public.applications FOR INSERT
TO authenticated
WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY applications_update_own
ON public.applications FOR UPDATE
TO authenticated
USING ((SELECT auth.uid()) = user_id)
WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY applications_delete_own
ON public.applications FOR DELETE
TO authenticated
USING ((SELECT auth.uid()) = user_id);

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.applications TO authenticated;

GRANT USAGE, SELECT
ON SEQUENCE public.applications_id_seq TO authenticated;