-- Migration: Portfolio Management CMS table
-- Stores structured JSON content for About, Performances, Achievements, Events, and Social/Contact

CREATE TABLE IF NOT EXISTS public.cms_content (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  section text NOT NULL UNIQUE,
  published_data jsonb,
  draft_data jsonb,
  is_published boolean DEFAULT true,
  updated_by text,
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.cms_content ENABLE ROW LEVEL SECURITY;

-- Public can read published_data
CREATE POLICY "Public can read published cms_content"
  ON public.cms_content FOR SELECT
  USING (true);
