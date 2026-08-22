import { useState } from "react"
import axios from "axios"

export default function Chat() {
  const [message, setMessage] = useState("")
  const [response, setResponse] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const sendMessage = async () => {
    if (!message.trim()) {
      setError("Please enter a question")
      return
    }

    setLoading(true)
    setError("")
    setResponse("")

    try {
      console.log("Sending message:", message)
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000"
      const res = await axios.post(`${apiUrl}/api/chat`, {
        message: message.trim(),
      })

      console.log("Response received:", res.data)
      if (res.data && res.data.response) {
        setResponse(res.data.response)
        setMessage("")
      } else {
        setError("No response received from the server")
      }
    } catch (err) {
      console.error("Full error:", err)
      setError(err.response?.data?.error || err.message || "Failed to connect to server")
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      if (e.shiftKey) {
        return
      }
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "2rem" }}>
      <h1 style={{ marginBottom: "1.5rem", color: "#1a1a1a" }}>Nepal Legal Assistant</h1>
      
      <div style={{ marginBottom: "1rem" }}>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask a legal question about Nepalese law... (Press Enter to send, Shift+Enter for new line)"
          style={{
            width: "100%",
            padding: "0.75rem",
            border: "1px solid #ddd",
            borderRadius: "4px",
            fontSize: "1rem",
            fontFamily: "system-ui, -apple-system, sans-serif",
            minHeight: "80px",
            resize: "vertical",
            fontFamily: "inherit"
          }}
          disabled={loading}
        />
      </div>

      <button
        onClick={sendMessage}
        disabled={loading}
        style={{
          background: loading ? "#999" : "#1a1a1a",
          color: "white",
          padding: "0.75rem 1.5rem",
          border: "none",
          borderRadius: "4px",
          cursor: loading ? "not-allowed" : "pointer",
          fontSize: "1rem",
          fontWeight: "500"
        }}
      >
        {loading ? "Getting response..." : "Send"}
      </button>

      {error && (
        <div style={{ marginTop: "1rem", padding: "1rem", background: "#fee", color: "#c33", borderRadius: "4px" }}>
          {error}
        </div>
      )}

      {response && (
        <div style={{ marginTop: "2rem", padding: "1rem", background: "#f5f5f5", borderRadius: "4px", lineHeight: "1.6" }}>
          <h3 style={{ marginTop: 0, color: "#1a1a1a" }}>Response:</h3>
          <p style={{ whiteSpace: "pre-wrap" }}>{response}</p>
        </div>
      )}
    </div>
  )
}