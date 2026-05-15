import { BrowserRouter, Routes, Route, NavLink, Navigate } from "react-router-dom";
import ApplyPolicy from "./ApplyPolicy";
import ClaimRequest from "./ClaimRequest";
import Dashboard from "./Dashboard";

export default function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <header className="header">
          <h1>Insurance Policy System</h1>
          <p>Apply policy, request claims, and track records from one place.</p>
        </header>

        <nav className="tabs">
          <NavLink 
            to="/apply" 
            className={({ isActive }) => (isActive ? "tab active" : "tab")}
          >
            Apply Policy
          </NavLink>
          <NavLink 
            to="/claim" 
            className={({ isActive }) => (isActive ? "tab active" : "tab")}
          >
            Claim Request
          </NavLink>
          <NavLink 
            to="/dashboard" 
            className={({ isActive }) => (isActive ? "tab active" : "tab")}
          >
            Dashboard
          </NavLink>
        </nav>

        <main className="card">
          <Routes>
            <Route path="/" element={<Navigate to="/apply" replace />} />
            <Route path="/apply" element={<ApplyPolicy />} />
            <Route path="/claim" element={<ClaimRequest />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
