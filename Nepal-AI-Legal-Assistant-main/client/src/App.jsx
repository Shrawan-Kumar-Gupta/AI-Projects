import { BrowserRouter, Routes, Route, Link } from "react-router-dom"
import Home from "./pages/home"
import Chat from "./pages/chat"
import "./App.css"

export default function App() {
  return (
    <BrowserRouter>
      <nav style={{ background: "#1a1a1a", color: "white", padding: "1rem", display: "flex", gap: "2rem", borderBottom: "1px solid #333" }}>
        <Link to="/" style={{ color: "white", textDecoration: "none", fontSize: "1.1rem" }}>Home</Link>
        <Link to="/chat" style={{ color: "white", textDecoration: "none", fontSize: "1.1rem" }}>Chat</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/chat" element={<Chat />} />
      </Routes>
    </BrowserRouter>
  )
}