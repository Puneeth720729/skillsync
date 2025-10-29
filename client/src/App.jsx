import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import Profile from './pages/Profile';
import StartInterview from './pages/StartInterview';
import Login from './pages/Login';
import Register from './pages/Register';
import Interview from './pages/Interview';
import SubmitInterview from './pages/SubmitInterview';
import Result from './pages/Result';
import ClearData from './pages/ClearData';
import Leaderboard from './pages/Leaderboard';

const App = () => {
  return (
    <Router>
      <Routes>
        {/* The new default page is now Register */}
        <Route path="/" element={<Register />} />
        
        {/* The rest of the routes are arranged according to your flow */}
        <Route path="/login" element={<Login />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/start-interview" element={<StartInterview />} />
        <Route path="/interview" element={<Interview />} />
        <Route path="/submit-interview" element={<SubmitInterview />} />
        <Route path="/result/:id" element={<Result />} />
        <Route path="/clear-data" element={<ClearData />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        
        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
};

export default App;