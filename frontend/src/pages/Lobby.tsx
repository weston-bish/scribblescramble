import { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import { Pencil, Users } from "lucide-react";
import { Link } from "react-router-dom";


export default function Lobby() {
	const { roomCode } = useParams();
	const location = useLocation();

	const playerId = location.state?.playerId;

	const [room, setRoom] = useState(null);
	const [isHost, setIsHost] = useState(false);



	async function getRoom() {
	    try {
		    const response = await fetch(`http://localhost:8000/rooms/${roomCode}`);

		    if (!response.ok) {
			    throw new Error(`Response status: ${response.status}`);
		    }

		    const result = await response.json();

		    console.log(result);

		    setRoom(result);

		    // determine if current player is host
		    setIsHost(result.host_id === playerId);

	    } catch (error) {
		    console.error(error.message);
	    }

   	}


        async function startGame() {
	    try {
		    const response = await fetch("http://localhost:8000/rooms/{room_code/start}", {
			    method: "POST",
			    headers: {
				    "Content-Type": "application/json"
			    },
			    body: JSON.stringify({
				    payer_id: playerId
			    })
		    });

		    if (!response.ok) {
			    throw new Error(`Response status: ${response.status}`);
		    }

		    const result = await response.json();
		    console.log(result);

		    console.log(`Starting game`);

		    navigate(`/room/${result.room_code}`, {
			    state: {
				    playerId: result.player_id,
			    }
		    });
	    } catch (error) {
		    console.error(error.message);
	    }

        }


	useEffect(() => {
		getRoom();

		// Polling. May switch to WebSockets later.
		const interval = setInterval(() => {
			getRoom();
		}, 2000);

		// Cleanup when component unmounts
		return () => clearInterval(interval);

	}, [roomCode]);

  	console.log(`room code: ${roomCode}, player id: ${playerId}, isHost: ${isHost}`);



        return (
		<main className="lobby">
			<nav className="navbar">
			    <div className="logo">
				<Pencil size={24} />
				<span>Scribble Scramble</span>
			    </div>

			    <Link to="/" className="nav-link">
				Leave Room
			    </Link>
			</nav>

			<section className="lobby-content">
			    <div className="lobby-header">
				<div className="hero-badge">
				    <Users size={16} />
				    Multiplayer Lobby
				</div>

				<h1>Waiting for players...</h1>

				<p>
				    Share your room code with friends
				    and get ready to play!
				</p>

				<div className="room-code">
				    <span>ROOM CODE</span>
				    <h2>{roomCode}</h2>
				</div>
			    </div>

			    <div className="player-container">
				<h2>
				    Players ({room?.players.length ?? 0})
				</h2>

				<div className="player-list">
				    {room?.players
					.slice()
					.sort((a, b) =>
					    a.player_id === room.host_id ? -1 :
					    b.player_id === room.host_id ? 1 : 0
					)
					.map((player) => (
					    <div
						className="player-card"
						key={player.player_id}
					    >
						<div className="player-info">
						    <Users size={18} />
						    <span>{player.player_name}</span>
						</div>

						{player.player_id === room.host_id && (
						    <span className="host-badge">
							HOST
						    </span>
						)}
					    </div>
					))}
				</div>

				{isHost ? (
				    <div className="start-container">
					<button
					    className="primary-button"
					    onClick={startGame}
					    disabled={!room || room.players.length < 3}
					>
					    <Pencil size={18} />
					    Start Game
					</button>

					{room && room.players.length < 3 && (
					    <p>
						Waiting for at least 2 more players...
					    </p>
					)}
				    </div>
				) : (
				    <p className="waiting-message">
					Waiting for the host to start the game...
				    </p>
				)}
			    </div>
			</section>
		    </main>
	);
}
