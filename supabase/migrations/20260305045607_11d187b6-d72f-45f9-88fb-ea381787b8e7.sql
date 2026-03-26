
-- Create jewellery_items table for admin management
CREATE TABLE public.jewellery_items (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  category text NOT NULL,
  metal_type text NOT NULL,
  face_shape_match text,
  skin_tone_match text,
  age_group text,
  gender text,
  image_url text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.jewellery_items ENABLE ROW LEVEL SECURITY;

-- Everyone can view jewellery items (public catalog)
CREATE POLICY "Anyone can view jewellery items"
ON public.jewellery_items FOR SELECT
USING (true);

-- Only admins can manage jewellery items
CREATE POLICY "Admins can insert jewellery items"
ON public.jewellery_items FOR INSERT
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update jewellery items"
ON public.jewellery_items FOR UPDATE
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete jewellery items"
ON public.jewellery_items FOR DELETE
USING (public.has_role(auth.uid(), 'admin'));

-- Add updated_at trigger
CREATE TRIGGER update_jewellery_items_updated_at
  BEFORE UPDATE ON public.jewellery_items
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- Create storage bucket for jewellery images
INSERT INTO storage.buckets (id, name, public) VALUES ('jewellery-images', 'jewellery-images', true);

-- Storage policies
CREATE POLICY "Anyone can view jewellery images"
ON storage.objects FOR SELECT
USING (bucket_id = 'jewellery-images');

CREATE POLICY "Admins can upload jewellery images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'jewellery-images' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete jewellery images"
ON storage.objects FOR DELETE
USING (bucket_id = 'jewellery-images' AND public.has_role(auth.uid(), 'admin'));
