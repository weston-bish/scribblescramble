from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from pydantic import BaseModel

import secrets
import string
import uuid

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



# Request models
class CreateRoomRequest(BaseModel):
    player_name: str

class JoinRoomRequest(BaseModel):
    room_code: str
    player_name: str



def generate_room_code():
    characters = string.ascii_uppercase + string.digits

    while True:
        code = ''.join(secrets.choice(characters) for _ in range(6))
        
        if code not in rooms:
            return code



@app.get("/")
async def home():
    return {"message": "Hello World"}

@app.post("/rooms")
async def createRoom(request: CreateRoomRequest):

    room_code = generate_room_code()

    player_id = str(uuid.uuid4())

    rooms[room_code] = {
            "room_code": room_code,
            "host_id": player_id,
            "players": [
                {
                    "player_id": player_id,
                    "player_name": request.player_name
                }
            ],
            "status": "waiting"
    }

    return {
            "room_code": room_code,
            "player_id": player_id
    }

# join room
@app.post("/rooms/{room_code}")
async def joinRoom(request: JoinRoomRequest):
    room_code = request.room_code.upper().strip()

    if room_code not in rooms:
        raise HTTPException(
                status_code=404,
                detail="Room not found"
        )

    room = rooms[room_code]

    if room["status"] != "waiting":
        raise HTTPException(
                status_code=400,
                detail="Game has already started"
                )

    if not request.player_name.strip():
        raise HTTPException(
                status_code=400,
                detail="Player name cannot be empty"
                )

    player_id = str(uuid.uuid4())

    new_player = {
        "player_id": player_id,
        "player_name": request.player_name.strip()
    }

    room["players"].append(new_player)

    return {
        "message": "Successfully joined room",
        "player_id": player_id
    }

# get room
@app.get("/rooms/{room_code}")
async def getRoom(room_code: str):
    room_code = room_code.upper().strip()

    if room_code not in rooms:
        raise HTTPException(
                status_code=404,
                detail="Room not found"
        )

    return rooms[room_code]


# @app.get("/rooms/{code}/start")
