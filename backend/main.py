from enum import Enum
import secrets
import string
import uuid

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from pydantic import BaseModel



app = FastAPI()

origins = [
        "http://localhost:5173",
]

# middleware allows frontend and backend to communicate
app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
)

# temporary room storage to be replaced with a database
rooms = {}
games = {}

# game phases: prompt, drawing, guessing, results
class GameState(Enum):
    PROMPT = 1
    DRAWING = 2
    GUESSING = 3
    RESULTS = 4



# Request models
class CreateRoomRequest(BaseModel):
    player_name: str

class JoinRoomRequest(BaseModel):
    room_code: str
    player_name: str

class StartGameRequest(BaseModel):
    room_code: str
    player_id: str


# generates a random 6 character code for rooms
def generate_room_code():
    characters = string.ascii_uppercase + string.digits

    while True:
        code = ''.join(secrets.choice(characters) for _ in range(6))
        
        if code not in rooms:
            return code

# generates a random 6 character code for games
def generate_game_code():
    characters = string.ascii_uppercase + string.digits

    while True:
        code = ''.join(secrets.choice(characters) for _ in range(6))
        
        if code not in games:
            return code


# test function
@app.get("/")
async def home():
    return {"message": "Hello World"}

# creates a new room when requested by a user
# takes a player's username as a parameter
# if successful, returns a new room code and playerid
@app.post("/rooms")
async def createRoom(request: CreateRoomRequest):

    room_code = generate_room_code()

    # generates a uuid for the player
    player_id = str(uuid.uuid4())

    # room schema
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

# join room via room code
# parameters are room code and username
# if successful, returns playerid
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

# gets information from a room via code
# parameter is room code
# returns room data
@app.get("/rooms/{room_code}")
async def getRoom(room_code: str):
    room_code = room_code.upper().strip()

    if room_code not in rooms:
        raise HTTPException(
                status_code=404,
                detail="Room not found"
        )

    return rooms[room_code]

# initiates the game
# paramters are playerid (to determine if player is host)
# and room code
# work in progress
@app.get("/rooms/{room_code}/start")
async def startGame(request: StartGameRequest):
    room_code = request.room_code.upper().strip()
    player_id = request.player_id.strip()

    # check if room exists
    if room_code not in rooms:
        raise HTTPException(
                status_code=404,
                detail="Room not found"
        )

    room = rooms[room_code]

    # check if room has status: waiting
    if room["status"] != "waiting":
        raise HTTPException(
                status_code=400,
                detail="Game has already started"
                )

    # check if requester is host
    if player_id != room.host_id:
        raise HTTPExcepton(
                status_Code=403,
                detail="You need to be host to start the game"
                )

    # check if room has enough players to start the game
    if len(room.players) < 3:
        raise HTTPException(
            status_code=400,
            detail="Game needs at least 3 players."
        )
    
    # initialize the game
    game_code = generate_game_code()

    rooms[room_code] = {
            "game_id": game_code,
            "room_code": room_code,
            "phase": "prompt",
            "round_number": 1,
            "players": room.players,
    }

    '''
    drawing submission
    {
    "submission_id": "s123",
    "game_id": "game123",
    "player_id": "p1",
    "chain_id": "chain1",
    "type": "drawing",
    "content": "base64-image-data",
    "round_number": 1
    }

    guess submission
    {
    "submission_id": "s124",
    "game_id": "game123",
    "player_id": "p2",
    "chain_id": "chain1",
    "type": "guess",
    "content": "elephant",
    "round_number": 2
    }
    '''

    return {
            "room_code": room_code,
            "player_id": player_id
    }
