
CREATE TABLE public.favourite_jewellery (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  name text NOT NULL,
  type text NOT NULL,
  reason text NOT NULL,
  image_key text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.favourite_jewellery ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own favourites"
  ON public.favourite_jewellery FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own favourites"
  ON public.favourite_jewellery FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own favourites"
  ON public.favourite_jewellery FOR DELETE
  USING (auth.uid() = user_id);
