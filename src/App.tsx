import Room from './components/Room.tsx';
import {BrowserRouter as Router, Routes, Route} from 'react-router-dom';
import Home from './pages/Home.tsx';
import Login from './pages/LoginPage.tsx';
import UserSearch from './components/UserSearch.tsx';
import './App.css'

function App() {
 

  return (
        <Router>
      <Routes>
        <Route path="/search" element={<UserSearch onSelect={() => {}} />} />
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/game/:roomId" element={<Room />} />
      </Routes>
    </Router>

  )
}

export default App
