import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Projects from './pages/Projects.jsx';
import Permits from "./pages/Permits.jsx";
import Inspections from "./pages/Inspections.jsx";
import Search from "./pages/Search.jsx";
import Reports from './pages/Reports.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/login" element={<Login />} />
      <Route path='*' element={<Navigate to="/" replace />} />
      <Route path='/projects' element={<ProtectedRoute><Projects /></ProtectedRoute>}/>
      <Route path="/permits" element={<Permits />} />
      <Route path="/inspections" element={<Inspections />} />
      <Route path="/search" element={<Search />} />
      <Route path="/reports" element={<Reports />} />
    </Routes>
  )
}
