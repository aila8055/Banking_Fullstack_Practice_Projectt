import { useState } from "react";
import axios from "axios";

function Login({ onLoginSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const login = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const res = await axios.post("http://127.0.0.1:8000/api/token/", {
        username,
        password,
      });

      if (res.data && res.data.access) {
        onLoginSuccess(res.data.access);
      } else {
        setError("Invalid response from server.");
      }
    } catch (err) {
      console.error(err);
      if (err.response) {
        setError(err.response.data.detail || "Invalid credentials. Please try again.");
      } else {
        setError("Could not connect to Django server. Ensure it is running or try Demo Mode.");
      }
    } finally {
      setLoading(false);
    }
  };

  const startDemo = () => {
    // Save a mock token
    onLoginSuccess("demo-token-12345");
  };

  return (
    <div
      style={{
        position: "relative",
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        backgroundColor: "#080c14",
      }}
    >
      {/* Dynamic Ambient Blur Blobs */}
      <div
        className="pulse-bg-blob"
        style={{
          background: "radial-gradient(circle, rgba(99,102,241,0.3) 0%, transparent 70%)",
          top: "10%",
          left: "20%",
        }}
      ></div>
      <div
        className="pulse-bg-blob"
        style={{
          background: "radial-gradient(circle, rgba(168,85,247,0.2) 0%, transparent 70%)",
          bottom: "10%",
          right: "15%",
          animationDelay: "-4s",
        }}
      ></div>

      <div
        className="glass-card animate-fade-in"
        style={{
          width: "100%",
          maxWidth: "420px",
          padding: "40px",
          position: "relative",
          zIndex: 10,
          background: "rgba(17, 24, 39, 0.6)",
          borderColor: "rgba(255, 255, 255, 0.08)",
          color: "#f3f4f6",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          {/* Custom Banking Logo SVG */}
          <div
            style={{
              width: "60px",
              height: "60px",
              borderRadius: "16px",
              background: "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
              boxShadow: "0 10px 20px rgba(99, 102, 241, 0.3)",
            }}
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="3" y1="21" x2="21" y2="21"></line>
              <rect x="5" y="10" width="14" height="11"></rect>
              <path d="M12 2L5 10h14L12 2z"></path>
            </svg>
          </div>
          <h2 style={{ fontSize: "28px", fontWeight: "700", letterSpacing: "-0.5px", color: "white", marginBottom: "8px" }}>
            ApexTrust
          </h2>
          <p style={{ color: "#9ca3af", fontSize: "0.875rem" }}>
            Secure banking & wealth management statement
          </p>
        </div>

        {error && (
          <div
            style={{
              padding: "12px 16px",
              borderRadius: "8px",
              backgroundColor: "rgba(239, 68, 68, 0.15)",
              border: "1px solid rgba(239, 68, 68, 0.3)",
              color: "#f87171",
              fontSize: "0.85rem",
              marginBottom: "20px",
              lineHeight: "1.4",
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={login}>
          <div style={{ marginBottom: "20px" }}>
            <label style={{ display: "block", fontSize: "0.75rem", fontWeight: "600", textTransform: "uppercase", letterSpacing: "1px", color: "#9ca3af", marginBottom: "8px" }}>
              Username
            </label>
            <div style={{ position: "relative" }}>
              <input
                type="text"
                placeholder="Enter username"
                className="form-input"
                style={{ paddingLeft: "42px", borderColor: "rgba(255, 255, 255, 0.1)", background: "rgba(255,255,255,0.03)", color: "white" }}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              <span style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", opacity: 0.5 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
              </span>
            </div>
          </div>

          <div style={{ marginBottom: "24px" }}>
            <label style={{ display: "block", fontSize: "0.75rem", fontWeight: "600", textTransform: "uppercase", letterSpacing: "1px", color: "#9ca3af", marginBottom: "8px" }}>
              Password
            </label>
            <div style={{ position: "relative" }}>
              <input
                type="password"
                placeholder="Enter password"
                className="form-input"
                style={{ paddingLeft: "42px", borderColor: "rgba(255, 255, 255, 0.1)", background: "rgba(255,255,255,0.03)", color: "white" }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <span style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", opacity: 0.5 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
              </span>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: "100%", padding: "12px", fontSize: "0.95rem", justifyContent: "center", marginBottom: "16px" }}
          >
            {loading ? (
              <span style={{ display: "inline-block", width: "18px", height: "18px", border: "2.5px solid rgba(255,255,255,0.3)", borderRadius: "50%", borderTopColor: "white", animation: "spin 0.8s linear infinite" }} />
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        <div style={{ position: "relative", margin: "24px 0", textAlign: "center" }}>
          <hr style={{ border: "none", borderTop: "1px solid rgba(255,255,255,0.1)" }} />
          <span style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", padding: "0 10px", fontSize: "0.75rem", color: "#6b7280", backgroundColor: "#111827" }}>
            OR TEST OFFLINE
          </span>
        </div>

        <button
          onClick={startDemo}
          className="btn btn-secondary"
          style={{ width: "100%", borderColor: "rgba(255, 255, 255, 0.1)", color: "#c084fc", background: "rgba(168, 85, 247, 0.05)" }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: "4px" }}>
            <polygon points="5 3 19 12 5 21 5 3"></polygon>
          </svg>
          Quick Demo Mode
        </button>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default Login;