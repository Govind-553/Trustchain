import os
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/trustchain")
client = MongoClient(MONGO_URI)
db = client.get_database()

def get_user_data(wallet_address):
    """Fetch user data from MongoDB by wallet address."""
    users_collection = db.users
    return users_collection.find_one({"walletAddress": wallet_address.lower()})
