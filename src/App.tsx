import Room from './components/Room.tsx';
import {BrowserRouter as Router, Routes, Route} from 'react-router-dom';
import Home from './pages/Home.tsx';
import Login from './pages/LoginPage.tsx';
import UserSearch from './components/UserSearch.tsx';
import Navbar from './components/Navbar.tsx';
import LeaderboardPage from './components/LeaderBoardPage.tsx';
import ProfilePage from './pages/ProfilePage.tsx';
import './App.css'

function App() {
 

  return (
    <>
      
        <Router>
          <Navbar />
      <Routes>
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/search" element={<UserSearch onSelect={() => {}} />} />
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/game/:roomId" element={<Room />} />
      </Routes>
    </Router>
    </>

  )
}

export default App
