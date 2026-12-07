-- Migration: RBAC enhancements and Leads Management fields
-- Run this in Supabase SQL Editor to add dedicated columns for City, PIN Code, Instrument, Read status, and Owner/Revoked flags.

ALTER TABLE public.consultation_requests
  ADD COLUMN IF NOT EXISTS city text,
  ADD COLUMN IF NOT EXISTS pin_code text,
  ADD COLUMN IF NOT EXISTS instrument text,
  ADD COLUMN IF NOT EXISTS is_read boolean DEFAULT false;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_owner boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_revoked boolean DEFAULT false;

-- Ensure primary owner is marked (update email if needed)
UPDATE public.profiles
SET role = 'super_admin', is_owner = true
WHERE role = 'super_admin';
