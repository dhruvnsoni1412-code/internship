
-- Add new columns to face_analyses
ALTER TABLE public.face_analyses
  ADD COLUMN IF NOT EXISTS face_shape text,
  ADD COLUMN IF NOT EXISTS skin_tone text,
  ADD COLUMN IF NOT EXISTS predicted_age text,
  ADD COLUMN IF NOT EXISTS predicted_gender text,
  ADD COLUMN IF NOT EXISTS recommended_jewellery jsonb;

-- Drop chatbot tables
DROP TABLE IF EXISTS public.chatbot_conversations CASCADE;
DROP TABLE IF EXISTS public.chatbot_settings CASCADE;
