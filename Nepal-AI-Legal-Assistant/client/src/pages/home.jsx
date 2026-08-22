import { Link } from "react-router-dom"

export default function Home() {
  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "3rem 2rem" }}>
      <h1 style={{ fontSize: "2.5rem", marginBottom: "1rem", color: "#1a1a1a" }}>
        Nepal AI Legal Assistant
      </h1>
      
      <p style={{ fontSize: "1.1rem", color: "#555", marginBottom: "2rem", lineHeight: "1.6" }}>
        Get instant answers to your legal questions about Nepalese law. Our AI assistant is trained on Nepal's legal system, including constitutional provisions, acts, and common legal practices.
      </p>

      <div style={{ background: "#f5f5f5", padding: "2rem", borderRadius: "8px", marginBottom: "2rem" }}>
        <h2 style={{ marginTop: 0, color: "#1a1a1a" }}>How it works:</h2>
        <ul style={{ lineHeight: "2", color: "#555" }}>
          <li>Ask any legal question related to Nepal</li>
          <li>Get detailed explanations from our AI</li>
          <li>Learn about relevant acts and constitutional provisions</li>
        </ul>
      </div>

      <Link 
        to="/chat" 
        style={{
          display: "inline-block",
          background: "#1a1a1a",
          color: "white",
          padding: "0.75rem 2rem",
          borderRadius: "4px",
          textDecoration: "none",
          fontSize: "1.1rem",
          fontWeight: "500"
        }}
      >
        Start Chatting
      </Link>
    </div>
  )
}