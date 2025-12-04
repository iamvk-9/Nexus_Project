import requests
import time
import random

API_URL = "http://localhost:8000/readings/"
DEVICE_ID = "SENSOR-01"
API_KEY = "NEXUS-SECURE-2025" 

# ... imports and setup stay the same ...

print(f"--- Starting Sensor {DEVICE_ID} ---")
print("Press 'Ctrl+C' to stop.")

while True:

    
    # 1. Normal operating temperature
    temperature = round(random.uniform(20.0, 35.0), 1)

    # 2. RANDOM EVENT: 10% chance to simulate a FIRE SPIKE!
    try:
        # ATTACH THE KEY TO THE REQUEST
        headers = {"x-api-key": API_KEY}
        
        resp = requests.post(
            API_URL, 
            params={"device_id": DEVICE_ID, "temperature": temperature},
            headers=headers  # <--- Send the key
        )
        
        if resp.status_code == 200:
            print(f"📡 Sent: {temperature}°C")
        else:
            print(f"❌ Error: {resp.status_code} - {resp.text}")
            
    except Exception as e:
        print(f"❌ Connection Failed")

    time.sleep(2)