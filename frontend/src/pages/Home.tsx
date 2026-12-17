import { useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, Users, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Home() {
    const [roomCode, setRoomCode] = useState("");
    const [playerName, setPlayerName] = useState("");
    const [playerId, setPlayerId] = useState("");
    const navigate = useNavigate();

    async function createRoom() {
	    try {
		    const response = await fetch("http://localhost:8000/rooms", {
			    method: "POST",
			    headers: {
				    "Content-Type": "application/json"
			    },
			    body: JSON.stringify({
				    player_name: playerName
			    })
		    });

		    if (!response.ok) {
			    throw new Error(`Response status: ${response.status}`);
		    }

		    const result = await response.json();
		    console.log(result);

		    console.log(`Created room with code: ${result.room_code}`);

		    navigate(`/room/${result.room_code}`, {
			    state: {
				    playerId: result.player_id,
			    }
		    });
	    } catch (error) {
		    console.error(error.message);
	    }

    }

    async function joinRoom() {
        if (!roomCode.trim()) return;

        // Logic to join the room using the roomCode
	try {
		const response = await fetch(`http://localhost:8000/rooms/${roomCode}`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json"
			},
			body: JSON.stringify({
				room_code: roomCode,
				player_name: playerName
			})
		});

		if (!response.ok) {
			throw new Error(`Response status: ${response.status}`);
		}

		const result = await response.json();
		console.log(result);

		console.log(`Joining room with code: ${roomCode}`);

		navigate(`/room/${roomCode}`, {
			state: {
				playerId: result.player_id,
			}
		});
	} catch (error) {
		console.error(error.message);
	}
    }

    return (
        <main className="home">
            <nav className="navbar">
                <div className="logo">
                    <Pencil size={24} />
                    <span>Scribble Scramble</span>
                </div>

                <Link to="/rooms" className="nav-link">
                    Browse Rooms
                </Link>
            </nav>

            <section className="hero">
                <div className="hero-badge">
                    <Users size={16} />
                    Multiplayer drawing chaos
                </div>

                <h1>
                Draw it.
                <br />
                Guess it.
                <br />
                <span>Watch it go wrong.</span>
                </h1>

                <p>
                A game of drawing, guessing, and hilarious
                misunderstandings. Grab some friends and
                see how badly things can get lost in translation.
                </p>

                <div className="actions">
	            <input
		    type="text"
		    placeholder="Username"
		    value={playerName}
		    onChange={(e) => setPlayerName(e.target.value)}
		    maxLength={15}
		    />

                    <button className="primary-button"
		    onClick={createRoom}>
                        <Pencil size={18} />
                        Create a room
                    </button>

                    <div className="join-container">
                        <input
                        type="text"
                        placeholder="Enter room code"
                        value={roomCode}
                        onChange={(e) => setRoomCode(e.target.value)}
                        maxLength={8}
                        />

                        <button
                        className="join-button"
                        onClick={joinRoom}
                        >
                        <ArrowRight size={20} />
                        </button>
                    </div>
                </div>
            </section>
        </main>
    );
}
