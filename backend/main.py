from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import string
import secrets


app = FastAPI()

origins = [
        "http://localhost:5173",
]

app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
)

# temporary room storage to be replaced with a database
rooms = {}

def generate_room_code():
    characters = string.ascii_uppercase + string.digits

    while True:
        code = ''.join(secrets.choice(characters) for _ in range(6))
        
        if code not in rooms:
            return code

@app.post("/rooms")
async def createRoom():
    room_code = generate_room_code()

    rooms[room_code] = {
            "room_code": room_code,
            "players": [],
            "status": "waiting"
    }

    return rooms[room_code]
