from dao.jewellery_dao import JewelleryDAO

def check_jewellery():
    dao = JewelleryDAO()
    items = dao.get_all()
    print(f"Total items: {len(items)}")
    for item in items[:5]:
        print(f"ID: {item.get('id')}")
        print(f"Name: {item.get('name')}")
        print(f"Image URL: {item.get('image_url')}")
        print(f"Reason: {item.get('reason')}")
        print("-" * 20)

if __name__ == "__main__":
    check_jewellery()
