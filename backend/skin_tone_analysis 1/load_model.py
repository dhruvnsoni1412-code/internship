import pickle

with open('models/face_shape_model.pkl', 'rb') as f:
    model = pickle.load(f)

print('Model loaded successfully')
print('Model type:', type(model))
print('Model parameters:', model.get_params())