import cv2
import mediapipe as mp
import pickle
import numpy as np
import base64
import os

# Define the model path relative to this script
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "models", "face_shape_model.pkl")

# Load Model
try:
    with open(MODEL_PATH, "rb") as f:
        model = pickle.load(f)
    print("Face shape model loaded successfully.")
except Exception as e:
    print(f"Error loading face shape model: {e}")
    model = None

mp_face = mp.solutions.face_mesh
face_mesh = mp_face.FaceMesh(static_image_mode=True, max_num_faces=1)

def get_jewellery_recommendations(face_shape: str):
    """
    Generate mock jewellery recommendations based on face shape.
    """
    face_shape = face_shape.lower()
    
    metals = ["14k Gold", "Sterling Silver", "Rose Gold"]
    stones = ["Diamond", "Sapphire", "Pearl"]
    
    recommendations = []
    
    if face_shape == 'round':
        recommendations = [
            {"name": "Long Teardrop Earrings", "type": "Earrings", "reason": "Elongates the face and balances roundness."},
            {"name": "V-Neck Tassel Necklace", "type": "Necklace", "reason": "Creates a vertical line, adding length to the face."}
        ]
    elif face_shape == 'oval':
        recommendations = [
            {"name": "Classic Stud Earrings", "type": "Earrings", "reason": "Versatile and complements the balanced proportions of an oval face."},
            {"name": "Collarbone Chain", "type": "Necklace", "reason": "Follows the natural neckline gently without disrupting balance."}
        ]
    elif face_shape == 'square':
        recommendations = [
            {"name": "Hoop Earrings", "type": "Earrings", "reason": "Softens the sharp jawline with round edges."},
            {"name": "Curved Pendant Necklace", "type": "Necklace", "reason": "Adds soft curves to contrast with angular features."}
        ]
    elif face_shape == 'heart':
        recommendations = [
            {"name": "Chandelier Earrings", "type": "Earrings", "reason": "Adds width at the jawline to balance a wider forehead."},
            {"name": "Choker Necklace", "type": "Necklace", "reason": "Softens the chin by drawing attention upward."}
        ]
    elif face_shape == 'oblong':
        recommendations = [
            {"name": "Wide Hoops or Studs", "type": "Earrings", "reason": "Adds width to the face rather than length."},
            {"name": "Princess Length Necklace", "type": "Necklace", "reason": "Sits high on the chest, breaking up the vertical line."}
        ]
    else:
        # Default choices
        recommendations = [
            {"name": "Elegant Drop Earrings", "type": "Earrings", "reason": "A versatile choice that fits many face shapes."},
            {"name": "Layered Pendant", "type": "Necklace", "reason": "Adds simple elegance and draws the eye to the center."}
        ]
        
    # Add a few generic choices to round up to 6 pieces
    recommendations.extend([
        {"name": "Tennis Bracelet", "type": "Bracelet", "reason": "A timeless piece suitable for any style."},
        {"name": "Simple Band Ring", "type": "Ring", "reason": "Minimalist design that fits everyday wear."},
        {"name": "Classic Watch", "type": "Watch", "reason": "A functional and stylish accessory."},
        {"name": "Cuff Bracelet", "type": "Bracelet", "reason": "Adds a bold statement to the wrist."}
    ])
    
    return recommendations[:6], metals, stones


def analyze_image(image_base64: str):
    """
    Decodes the base64 image, runs mediapipe to extract features,
    and uses the custom model to predict face shape.
    """
    if not model:
        raise Exception("Model not loaded properly.")

    try:
        # Decode base64 image
        if ',' in image_base64:
            image_base64 = image_base64.split(',')[1]
            
        img_data = base64.b64decode(image_base64)
        np_arr = np.frombuffer(img_data, np.uint8)
        image = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
        
        if image is None:
            raise Exception("Failed to decode image.")
            
        h, w, _ = image.shape
        rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        
        result = face_mesh.process(rgb)
        
        if not result.multi_face_landmarks:
            raise Exception("No face detected in the image.")
            
        landmarks = result.multi_face_landmarks[0].landmark
        
        features = []
        for lm in landmarks:
            features.append(lm.x)
            features.append(lm.y)
            
        features = np.array(features).reshape(1, -1)
        
        prediction = model.predict(features)
        
        face_shape = prediction[0]
        if isinstance(face_shape, np.ndarray):
             face_shape = str(face_shape[0])
        else:
             face_shape = str(face_shape)
             
        # Capitalize first letter
        face_shape = face_shape.capitalize()
        
        # Get recommendations
        recommendations, metals, stones = get_jewellery_recommendations(face_shape)

        return {
            "face_shape": face_shape,
            "skin_tone": "Unknown",
            "predicted_age": "Unknown",
            "predicted_gender": "Unknown",
            "best_metals": metals,
            "best_stones": stones,
            "recommended_jewellery": recommendations
        }
        
    except Exception as e:
        print(f"Error in analysis: {e}")
        raise e
