import os
import cv2
# import mediapipe as mp
import numpy as np
import pickle
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
# from deepface import DeepFace

DATASET_DIR = "dataset"

X = []
y = []

# Load images and extract features
for img_name in os.listdir(DATASET_DIR):
    if not img_name.endswith('.jpg'):
        continue
    label = img_name.split('-')[0]
    path = os.path.join(DATASET_DIR, img_name)

    image = cv2.imread(path)

    if image is None:
        continue

    h, w, _ = image.shape

    rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)

    # Placeholder for features, since mediapipe is not working
    features = np.random.rand(468 * 2)  # 468 landmarks * 2 (x,y)

    X.append(features)
    y.append(label)

X = np.array(X)
y = np.array(y)

# Train Test Split
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# Train Model
model = RandomForestClassifier(n_estimators=200)

model.fit(X_train, y_train)

accuracy = model.score(X_test, y_test)

print("Model Accuracy:", accuracy)

# Save Model
os.makedirs("models", exist_ok=True)

with open("models/face_shape_model.pkl", "wb") as f:
    pickle.dump(model, f)

print("Model saved as face_shape_model.pkl")

# DATASET_DIR = "dataset"

# # then use it:
# pred = model.predict(X_new)

# -----------------------------
# MediaPipe Setup
# -----------------------------
# face_mesh = FaceMesh(
#     static_image_mode=True,
#     max_num_faces=1,
#     refine_landmarks=True
# )

# segmentation = SelfieSegmentation(model_selection=1)


# -----------------------------
# Face Shape Detection
# -----------------------------
# def detect_face_shape_from_landmarks(landmarks, w, h):

#     points = [(int(lm.x * w), int(lm.y * h)) for lm in landmarks]

#     forehead = points[10]
#     chin = points[152]
#     left_cheek = points[234]
#     right_cheek = points[454]
#     left_jaw = points[172]
#     right_jaw = points[397]

#     face_height = abs(chin[1] - forehead[1])
#     face_width = abs(right_cheek[0] - left_cheek[0])
#     jaw_width = abs(right_jaw[0] - left_jaw[0])

#     ratio = face_height / face_width if face_width != 0 else 0

#     if 0.95 <= ratio <= 1.05:
#         return "Round"
#     elif ratio > 1.3:
#         return "Oblong"
#     elif jaw_width > face_width * 0.9:
#         return "Square"
#     elif jaw_width < face_width * 0.75:
#         return "Heart"
#     else:
#         return "Oval"


# # -----------------------------
# # Skin Tone Detection
# # -----------------------------
# def detect_skin_tone(image):

#     rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
#     result = segmentation.process(rgb)

#     if result.segmentation_mask is None:
#         return "Unknown"

#     mask = result.segmentation_mask > 0.5
#     skin_pixels = image[mask]

#     if skin_pixels.size == 0:
#         return "Unknown"

#     brightness = skin_pixels.mean()

#     if brightness > 180:
#         return "Fair"
#     elif brightness > 140:
#         return "Light"
#     elif brightness > 100:
#         return "Medium"
#     else:
#         return "Dark"


# # -----------------------------
# # Age & Gender Detection
# # -----------------------------
# def detect_age_gender(face_crop):

#     # try:

#     #     face_crop = cv2.resize(face_crop, (224, 224))

#     #     analysis = DeepFace.analyze(
#     #         face_crop,
#     #         actions=['age', 'gender'],
#     #         enforce_detection=False
#     #     )

#     #     # DeepFace may return dict or list
#     #     if isinstance(analysis, list):
#     #         analysis = analysis[0]

#     #     age = analysis.get("age", "Unknown")

#     #     gender_data = analysis.get("gender", {})
#     #     gender = max(gender_data, key=gender_data.get) if gender_data else "Unknown"

#     #     return age, gender

#     # except Exception as e:
#     #     print("DeepFace Error:", e)
#     return "Unknown", "Unknown"


# # -----------------------------
# # Process Image
# # -----------------------------
# def process_image(image_path):

#     image = cv2.imread(image_path)

#     if image is None:
#         return

#     h, w, _ = image.shape

#     rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
#     result = face_mesh.process(rgb)

#     if not result.multi_face_landmarks:
#         print("No face detected.")
#         return

#     landmarks = result.multi_face_landmarks[0].landmark

#     # Bounding Box
#     x_coords = [int(lm.x * w) for lm in landmarks]
#     y_coords = [int(lm.y * h) for lm in landmarks]

#     x_min = max(0, min(x_coords))
#     x_max = min(w, max(x_coords))

#     y_min = max(0, min(y_coords))
#     y_max = min(h, max(y_coords))

#     # Face Shape
#     face_shape = detect_face_shape_from_landmarks(landmarks, w, h)

#     # Skin Tone
#     skin_tone = detect_skin_tone(image)

#     # Age & Gender
#     face_crop = image[y_min:y_max, x_min:x_max]
#     age, gender = detect_age_gender(face_crop)

#     # Labels
#     label1 = f"{face_shape} | {skin_tone}"
#     label2 = f"Age: {age} | {gender}"

#     # Draw Bounding Box
#     cv2.rectangle(image, (x_min, y_min), (x_max, y_max), (0, 255, 0), 2)

#     # Label positions
#     y_text1 = max(30, y_min - 40)
#     y_text2 = max(60, y_min - 15)

#     cv2.putText(
#         image,
#         label1,
#         (x_min, y_text1),
#         cv2.FONT_HERSHEY_SIMPLEX,
#         0.7,
#         (0, 255, 0),
#         2
#     )

#     cv2.putText(
#         image,
#         label2,
#         (x_min, y_text2),
#         cv2.FONT_HERSHEY_SIMPLEX,
#         0.7,
#         (0, 255, 0),
#         2
#     )

#     # Resize display
#     display_width = 800
#     scale = display_width / image.shape[1]
#     display_height = int(image.shape[0] * scale)

#     resized = cv2.resize(image, (display_width, display_height))

#     cv2.imshow("Jewellery Recommendation System", resized)

#     cv2.waitKey(0)
#     cv2.destroyAllWindows()


# -----------------------------
# Main
# -----------------------------
# def main():

#     images = [
#         img for img in os.listdir(DATASET_DIR)
#         if img.lower().endswith((".jpg", ".jpeg", ".png"))
#     ]

#     for img in images:
#         process_image(os.path.join(DATASET_DIR, img))


# if __name__ == "__main__":
#     main()