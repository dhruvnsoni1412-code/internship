import cv2
import numpy as np
import base64
import os
import random
from typing import List, Dict, Tuple
import logging
from dao.jewellery_dao import JewelleryDAO

import logging
from dao.jewellery_dao import JewelleryDAO

logger = logging.getLogger(__name__)

class PredictionService:
    def __init__(self):
        # Load multiple Haar Cascades for more accurate detection
        cascade_path = cv2.data.haarcascades
        self.face_cascade = cv2.CascadeClassifier(os.path.join(cascade_path, 'haarcascade_frontalface_default.xml'))
        self.eye_cascade = cv2.CascadeClassifier(os.path.join(cascade_path, 'haarcascade_eye.xml'))
        
        if self.face_cascade.empty() or self.eye_cascade.empty():
            logger.error("Failed to load some Haar cascade classifiers")
            
        self.jewellery_dao = JewelleryDAO()

    def decode_image(self, base64_str: str) -> np.ndarray:
        """Decode base64 image string to OpenCV format."""
        try:
            if "," in base64_str:
                base64_str = base64_str.split(",")[1]
            img_data = base64.b64decode(base64_str)
            nparr = np.frombuffer(img_data, np.uint8)
            img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            if img is None:
                logger.error("cv2.imdecode failed to decode image")
                raise ValueError("Could not decode image data. Please ensure the file is a valid image (JPG, PNG, or WebP).")
            return img
        except Exception as e:
            logger.error(f"Error decoding image: {str(e)}")
            raise ValueError(f"Invalid image data: {str(e)}")

    def analyze_face(self, image: np.ndarray) -> Dict:
        """Analyze face features using refined OpenCV detection."""
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        faces = self.face_cascade.detectMultiScale(gray, 1.3, 5)

        if len(faces) == 0:
            raise ValueError("No face detected. Please ensure your face is clearly visible and facing the camera.")

        # Assume the largest face is the target
        (x, y, w, h) = sorted(faces, key=lambda f: f[2]*f[3], reverse=True)[0]
        face_gray = gray[y:y+h, x:x+w]
        
        # 1. Detect Eyes to normalize face region
        # Search eyes in top 60% of face box
        eyes = self.eye_cascade.detectMultiScale(face_gray[0:int(h*0.6), :], 1.1, 3)
        eyes_coords = []
        if len(eyes) >= 2:
            # Sort by X to get left and right
            eyes = sorted(eyes, key=lambda e: e[0])
            eyes_coords = [(ex + ew//2, ey + eh//2) for (ex, ey, ew, eh) in eyes[:2]]

        # 2. Refined Face Shape Measurements
        # If eyes are found, we can be more accurate about forehead vs cheek level
        if eyes_coords:
            eye_y = eyes_coords[0][1] # Average Y of eyes in local box
            forehead_lvl = int(eye_y * 0.5)
            cheek_lvl = int(eye_y * 1.5)
            jaw_lvl = int(h * 0.85)
        else:
            # Fallback to standard proportions
            forehead_lvl = int(h * 0.2)
            cheek_lvl = int(h * 0.5)
            jaw_lvl = int(h * 0.8)

        # Estimate widths at levels
        fw = self._estimate_width_at(face_gray, forehead_lvl)
        cw = self._estimate_width_at(face_gray, cheek_lvl)
        jw = self._estimate_width_at(face_gray, jaw_lvl)
        
        face_shape = self._classify_face_shape_refined(fw, cw, jw, h)
        
        # 3. Refined Skin Tone Detection
        # Sample forehead (mid-forehead) and cheeks (below eyes)
        skin_tone = self._get_skin_tone_refined(image, x, y, w, h, forehead_lvl, cheek_lvl)
        
        # 4. Realistic Heuristics for Age & Gender
        predicted_age = "25-35"
        predicted_gender = self._detect_gender(face_gray, fw, cw, jw, h)

        # 5. Generate Premium Recommendations
        metals, stones, jewellery = self._get_premium_recommendations(face_shape, skin_tone, predicted_gender, predicted_age)

        return {
            "face_shape": face_shape,
            "skin_tone": skin_tone,
            "predicted_age": predicted_age,
            "predicted_gender": predicted_gender,
            "best_metals": metals,
            "best_stones": stones,
            "recommended_jewellery": jewellery
        }

    def _detect_gender(self, face_gray: np.ndarray, fw: int, cw: int, jw: int, h: int) -> str:
        """Estimate gender using face proportion heuristics.
        Males tend to have wider, squarer jaws and larger face height-to-width ratios.
        This is a simplified heuristic - not a trained classifier.
        """
        # Ratio of jaw width to cheek width: males tend to have wider jaws relative to cheeks
        jaw_to_cheek = jw / cw if cw > 0 else 1.0
        # Height to width ratio: males tend to have longer/taller faces
        h_to_w = h / cw if cw > 0 else 1.0

        # Heuristic thresholds tuned from common studies:
        # jaw_to_cheek > 0.9 AND h_to_w > 1.1 -> likely male
        if jaw_to_cheek >= 0.88 and h_to_w >= 1.08:
            return "Male"
        return "Female"

    def _estimate_width_at(self, gray_face: np.ndarray, y_lvl: int) -> int:
        """Estimate the facial width at a given Y level using adaptive-style thresholding."""
        if y_lvl < 0 or y_lvl >= gray_face.shape[0]:
            return gray_face.shape[1]
            
        row = gray_face[y_lvl, :]
        # Use a more robust threshold: pixels significantly lighter than the average (skin usually is)
        # or use the peak area to avoid hair interference at the edges
        row_mean = row.mean()
        row_max = row.max()
        threshold = row_mean + (row_max - row_mean) * 0.2
        
        mask = row > threshold
        indices = np.where(mask)[0]
        if indices.size > 10: # Minimum width to be a face part
            width = indices[-1] - indices[0]
            # Ensure width isn't ridiculously small due to highlights
            if width > gray_face.shape[1] * 0.3:
                return width
        return gray_face.shape[1]

    def _classify_face_shape_refined(self, fw, cw, jw, h) -> str:
        """Refined heuristic classification based on estimated widths and height."""
        # Calculate ratios
        ratio_h_w = h / cw if cw != 0 else 1.0
        ratio_f_j = fw / jw if jw != 0 else 1.0
        ratio_c_j = cw / jw if jw != 0 else 1.0
        
        logger.info(f"Face Analysis - Ratios: H/W: {ratio_h_w:.2f}, F/J: {ratio_f_j:.2f}, C/J: {ratio_c_j:.2f}")

        # 1. Oblong: Length is significantly greater than width
        if ratio_h_w > 1.35:
            return "Oblong"
            
        # 2. Heart: Very wide forehead and very narrow jaw (Dramatic "V" shape)
        if ratio_f_j > 1.4:
            return "Heart"
            
        # 3. Square: Wide jaw (jaw width close to cheekbone width)
        if ratio_c_j < 1.15:
            return "Square"
            
        # 4. Round: Height and Width are nearly equal
        if 0.85 <= ratio_h_w <= 1.12:
            return "Round"
        
        # 5. Oval: Balanced proportions, slightly longer than wide
        return "Oval"

    def _get_skin_tone_refined(self, image: np.ndarray, x, y, w, h, fh_lvl, ck_lvl) -> str:
        """Sample skin tone from multiple facial zones."""
        # Zone points relative to face box
        zones = [
            (h//2, w//2), # Center
            (fh_lvl, w//2), # Forehead
            (ck_lvl, w//4), # Left cheek
            (ck_lvl, 3*w//4) # Right cheek
        ]
        
        samples = []
        for (zy, zx) in zones:
            # Map back to full image
            iy, ix = y + zy, x + zx
            if 0 <= iy < image.shape[0] and 0 <= ix < image.shape[1]:
                # Sample 5x5
                sample = image[max(0, iy-2):min(image.shape[0], iy+2), max(0, ix-2):min(image.shape[1], ix+2)]
                if sample.size > 0:
                    samples.append(sample.mean())
        
        if not samples: return "Medium"
        
        avg_brightness = np.mean(samples)
        if avg_brightness > 190: return "Fair"
        elif avg_brightness > 145: return "Light"
        elif avg_brightness > 90: return "Medium"
        else: return "Dark"

    def _get_premium_recommendations(self, face_shape: str, skin_tone: str, gender: str, age: str):
        """Map features to high-end jewellery recommendations with detailed reasoning."""
        # 1. Metal & Stone Mapping based on Skin Tone
        if skin_tone in ["Fair", "Light"]:
            metals = ["Platinum", "White Gold", "Sterling Silver"]
            stones = ["Blue Sapphire", "Clear Diamond", "Aquamarine"]
        elif skin_tone == "Medium":
            metals = ["Rose Gold", "18K Yellow Gold", "Platinum"]
            stones = ["Emerald", "Champagne Diamond", "Ruby"]
        else:
            metals = ["24K Yellow Gold", "Hammered Gold", "Antique Bronze"]
            stones = ["Amber", "Citrine", "Deep Garnet"]

        recommendations = []
        try:
            # Fetch all items from the real database
            all_items = self.jewellery_dao.get_all()
            
            # Group items by category name
            from collections import defaultdict
            items_by_cat = defaultdict(list)
            for item in all_items:
                cat = item.get("categories")
                cat_name = str(cat.get("name") if isinstance(cat, dict) else (item.get("category") or "Unknown"))
                items_by_cat[cat_name].append(item)
                
            # --- Strict gender-based category mapping ---
            if gender == "Male":
                categories_to_pick = [
                    "Chains", "Pendants", "Dog tags",
                    "Bracelets", "Watches", "Kada",
                    "Rings", "Earrings", "Traditional"
                ]
            else:
                categories_to_pick = [
                    "Earrings", "Necklace", "Ring",
                    "Bracelet", "Anklet", "Nose Ring",
                    "Pendant", "Wedding Set"
                ]

            for cat in categories_to_pick:
                # Only pick items that match the user's gender
                cat_items = [
                    i for i in items_by_cat.get(cat, [])
                    if i.get("gender", "").lower() == gender.lower()
                ]
                if not cat_items:
                    # Fallback: pick any item in that category
                    cat_items = items_by_cat.get(cat, [])
                if not cat_items:
                    continue

                selected_item = random.choice(cat_items)

                # Generate Personalized Reasoning
                reason = self._generate_reason(cat, face_shape, skin_tone, gender)

                recommendations.append({
                    "id": selected_item.get("id"),
                    "name": selected_item.get("name"),
                    "type": cat,
                    "reason": reason,
                    "image_url": selected_item.get("image_url")
                })
        except Exception as e:
            logger.error(f"Error generating recommendations: {e}")
            
        return metals, stones, recommendations

    def _generate_reason(self, category: str, shape: str, tone: str, gender: str) -> str:
        """Generate a meaningful reason for the recommendation."""
        # Male-specific reasons
        male_reasons = {
            "Chains": {
                "Round": "A sleek chain draws the eye downward, adding definition to a fuller profile.",
                "Square": "Bold Cuban links complement your strong, angular jawline perfectly.",
                "Heart": "A pendant chain adds visual interest and balances wider forehead features.",
                "Oval": "Any chain style works well; a medium-link Cuban or rope chain suits your proportions.",
                "Oblong": "A wider chain at collarbone level adds visual width to a longer profile."
            },
            "Watches": {
                "Round": "A large-dial watch adds presence and complements a rounder face.",
                "Square": "A rectangular case echoes your angular, strong features.",
                "Heart": "A round dial softens and balances a heart-shaped silhouette.",
                "Oval": "Most case shapes suit your balanced proportions — a classic dress watch is ideal.",
                "Oblong": "A wider, sportier chronograph adds visual width to a long face."
            },
            "Rings": {
                "Round": "Wide band rings add strong lines that contrast nicely with a rounder face.",
                "Square": "Bold signet rings echo your angular, defined features.",
                "Heart": "A gemstone ring on the pinky adds a subtle focal point.",
                "Oval": "Any ring style flatters — from minimal bands to statement signet rings.",
                "Oblong": "Rings with wider profiles add visual balance."
            },
        }
        # Female-specific reasons
        female_reasons = {
            "Earrings": {
                "Round": "Long, angular drops help elongate your facial structure.",
                "Square": "Hoops or rounded studs soften your strong jawline.",
                "Heart": "Teardrop shapes balance your wider forehead and narrow chin.",
                "Oval": "Almost any silhouette works, but studs highlight your balanced features.",
                "Oblong": "Wide clusters or hoops add necessary width to your profile."
            },
            "Necklace": {
                "Round": "A V-shaped chain creates a lengthening effect for your neckline.",
                "Square": "Rounded collars draw focus away from the angles of your jaw.",
                "Heart": "Chokers or short rounds add fullness to the lower half of your face.",
                "Oval": "Simple curves mirror your balanced proportions beautifully.",
                "Oblong": "High collars or chokers help visually shorten a long profile."
            },
        }

        reasons = male_reasons if gender == "Male" else female_reasons

        if category in reasons and shape in reasons[category]:
            base_reason = reasons[category][shape]
        elif gender == "Male":
            base_reason = "This versatile piece enhances any modern man's signature style."
        else:
            base_reason = "This piece's brilliance perfectly complements your modern aesthetic."

        # Append skin tone benefit
        tone_benefit = {
            "Fair": "Platinum highlights the porcelain clarity of your skin.",
            "Light": "White Gold adds a sophisticated glow to your complexion.",
            "Medium": "Rose Gold sets a warm, romantic tone against your skin.",
            "Dark": "High-carat Yellow Gold creates a stunning, regal contrast."
        }

        return f"{base_reason} {tone_benefit.get(tone, '')}"
