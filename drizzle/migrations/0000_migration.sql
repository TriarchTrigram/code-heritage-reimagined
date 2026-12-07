CREATE TABLE public.progress_saves (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code_hash text NOT NULL UNIQUE,
  save jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.progress_saves TO service_role;
ALTER TABLE public.progress_saves ENABLE ROW LEVEL SECURITY;