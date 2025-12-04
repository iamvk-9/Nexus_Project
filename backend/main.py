from fastapi import FastAPI,Body,Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pymongo import MongoClient
import datetime
import os

MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")

client = MongoClient(MONGO_URL)
db = client.nexus_db
users_collection = db.users
readings_collection = db.readings

SECRET_API_KEY = "NEXUS-SECURE-2025"

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



# UPDATE THIS FUNCTION
def reading_helper(reading) -> dict:
    return {
        "id": str(reading["_id"]),
        "device_id": reading["device_id"],
        "temperature": reading["temperature"],
        "status": reading.get("status", "NORMAL"), # <--- ADD THIS LINE!
        "timestamp": reading["timestamp"]
    }


@app.get("/")
def read_root():
    return{"message":"System Status: ONLINE (MongoDB Active)"}

@app.get("/users/")
def read_users():
    users = []
    for user in users_collection.find():
        users.append({"name": user["name"], "role": user["role"]})
    return users

@app.post("/users/")
def create_user(name: str, role: str):
    users_collection.insert_one({"name": name, "role": role})
    return {"message": "User Added"}


# FIND THIS FUNCTION AND REPLACE IT
@app.post("/readings/")
def add_reading(device_id: str, temperature: float,x_api_key: str = Header(None)):
    
    if x_api_key != SECRET_API_KEY:
        raise HTTPException(status_code=401, detail="Invalid API Key: Access Denied")
    

    # --- INTELLIGENCE LAYER ---
    # Analyze the data before storing it
    status = "NORMAL"
    if temperature > 50.0:
        status = "CRITICAL_FIRE"
    elif temperature > 35.0:
        status = "WARNING"
    
    # Create the data packet with the new Analysis
    reading = {
        "device_id": device_id,
        "temperature": temperature,
        "status": status,  # <--- Storing the insight, not just the number
        "timestamp": datetime.datetime.now().isoformat()
    }
    
    readings_collection.insert_one(reading)
    return {"message": "Reading processed", "alert_level": status}

@app.get("/readings/")
def get_readings():
    # Get the last 10 readings, sorted by newest first
    readings = readings_collection.find().sort("_id", -1).limit(10)
    output = []
    for r in readings:
        output.append(reading_helper(r))
    return output