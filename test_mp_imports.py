import mediapipe as mp
print(f"MediaPipe version: {mp.__version__}")
try:
    from mediapipe.python.solutions import face_mesh
    print("Import 'from mediapipe.python.solutions import face_mesh' worked")
except ImportError as e:
    print(f"Import 'from mediapipe.python.solutions import face_mesh' failed: {e}")

try:
    import mediapipe.solutions.face_mesh
    print("Import 'import mediapipe.solutions.face_mesh' worked")
except ImportError as e:
    print(f"Import 'import mediapipe.solutions.face_mesh' failed: {e}")

try:
    from mediapipe.tasks import python
    from mediapipe.tasks.python import vision
    print("Import 'from mediapipe.tasks.python import vision' worked")
except ImportError as e:
    print(f"Import 'from mediapipe.tasks.python import vision' failed: {e}")

print(f"MediaPipe dir: {dir(mp)}")
