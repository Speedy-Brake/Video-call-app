import { useState } from 'react'
import { Routes,Route } from 'react-router-dom'
import LobbyScreen from './screens/Lobby'
import RoomScreen from './screens/Room'
import './App.css'


function App() {
 return(
  <Routes>
    <Route path="/" element={<LobbyScreen/>}/>
    <Route path="/room/:roomId" element={<RoomScreen/>}/>    
  </Routes>
 )
}

export default App
