import cv2
import mediapipe as mp
import pickle
import numpy as np

# Load Model
with open("models/face_shape_model.pkl", "rb") as f:
    model = pickle.load(f)

mp_face = mp.solutions.face_mesh
face_mesh = mp_face.FaceMesh(static_image_mode=True, max_num_faces=1)

def predict_face_shape(image_path):

    image = cv2.imread(image_path)

    if image is None:
        print("Image not found")
        return

    h, w, _ = image.shape

    rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)

    result = face_mesh.process(rgb)

    if not result.multi_face_landmarks:
        print("No face detected")
        return

    landmarks = result.multi_face_landmarks[0].landmark

    features = []

    for lm in landmarks:
        features.append(lm.x)
        features.append(lm.y)

    features = np.array(features).reshape(1, -1)

    prediction = model.predict(features)

    print("Predicted Face Shape:", prediction[0])

    cv2.imshow("Image", image)
    cv2.waitKey(0)
    cv2.destroyAllWindows()


predict_face_shape("test.jpg")