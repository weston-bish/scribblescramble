import { useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, Users, ArrowRight } from "lucide-react";

export default function Home() {
    const [roomCode, setRoomCode] = useState("");

    function handleCreateRoom() {
	    // Logic to create the room
	    console.log(`Creating room with code: roomCode`);
    }

    function handleJoinRoom() {
        if (!roomCode.trim()) return;
        // Logic to join the room using the roomCode
        console.log(`Joining room with code: ${roomCode}`);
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
                    <button className="primary-button"
		    onClick={handleCreateRoom}>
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
                        onClick={handleJoinRoom}
                        >
                        <ArrowRight size={20} />
                        </button>
                    </div>
                </div>
            </section>
        </main>
    );
}
