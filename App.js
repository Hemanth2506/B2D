import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import WasteUpload from './pages/WasteUpload';
import PredictionResult from './pages/PredictionResult';
import RecyclerRecommendations from './pages/RecyclerRecommendations';

const NavBar = () => (
  <nav className="bg-gradient-to-r from-blue-900 to-blue-700 shadow-xl sticky top-0 z-50">
    <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-blue-400 flex items-center justify-center shadow-lg">
          <span className="text-white text-xl font-bold">♻</span>
        </div>
        <span className="text-white text-xl font-bold tracking-tight">WasteWise AI</span>
      </div>
      <div className="flex gap-2">
        {[
          { to: '/', label: 'Dashboard' },
          { to: '/upload', label: 'Upload Waste' },
          { to: '/recyclers', label: 'Recyclers' },
        ].map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-white text-blue-800 shadow'
                  : 'text-blue-100 hover:bg-blue-600'
              }`
            }
          >
            {label}
          </NavLink>
        ))}
      </div>
    </div>
  </nav>
);

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <NavBar />
        <main className="max-w-7xl mx-auto px-6 py-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/upload" element={<WasteUpload />} />
            <Route path="/result" element={<PredictionResult />} />
            <Route path="/recyclers" element={<RecyclerRecommendations />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
