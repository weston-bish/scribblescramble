import './App.css'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Rooms from './pages/Rooms'
import Lobby from './pages/Lobby'
import Game from './pages/Game'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/rooms" element={<Rooms /> } />
        <Route path="/room/:roomCode" element={<Lobby /> } />
        <Route path="/room/:roomCode" element={<Game /> } />
      </Routes>
    </BrowserRouter>
  )
}

export default App