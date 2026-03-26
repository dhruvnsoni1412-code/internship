from db.supabase_client import get_supabase_client

client = get_supabase_client()
res = client.table('categories').select('*').limit(1).execute()
cat_id = res.data[0]['id']

payload = {
    'name': 'Test Item', 
    'description': 'Test', 
    'category_id': cat_id, 
    'price': 100, 
    'image_url': 'http', 
    'gender': 'Female', 
    'metal': 'Gold', 
    'stone': 'None', 
    'face_shape_match': 'All', 
    'skin_tone_match': 'All'
}

try: 
    client.table('jewellery_items').insert(payload).execute()
    print('Success')
except Exception as e: 
    print(f"Error: {e}")
