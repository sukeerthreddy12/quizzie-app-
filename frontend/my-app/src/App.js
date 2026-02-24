import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Loginregister from './pages/login.jsx';
import Dashboard from './pages/dashboard.jsx';


function App() {
  return (
    <div>
      <Router>
        <Routes>
          <Route exact path="/" element={<Loginregister />} />
          <Route exact path="/dashboard" element={<Dashboard />} />
         
        </Routes>
      </Router>
    </div>
  );
}

export default App;
