import { useState, useEffect } from "react";
import api from "../services/api";
import { X, Save, AlertCircle } from "lucide-react";

function UpdateAccount({ account, onClose, onSuccess, token }) {
  const [name, setName] = useState("");
  const [balance, setBalance] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (account) {
      setName(account.name);
      setBalance(account.balance.toString());
      setError("");
    }
  }, [account]);

  const isDemo = token === "demo-token-12345" || token.startsWith("demo");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Account Name is required.");
      return;
    }
    if (isNaN(parseFloat(balance)) || parseFloat(balance) < 0) {
      setError("Please enter a valid positive balance amount.");
      return;
    }

    setError("");
    setLoading(true);

    if (isDemo) {
      // Simulate editing account in demo mode
      setTimeout(() => {
        const mockDb = JSON.parse(localStorage.getItem("mock_accounts") || "[]");
        const updatedDb = mockDb.map(acc => 
          acc.id === account.id 
            ? { ...acc, name: name, balance: parseFloat(balance).toFixed(2) }
            : acc
        );
        localStorage.setItem("mock_accounts", JSON.stringify(updatedDb));
        setLoading(false);
        onSuccess();
        onClose();
      }, 500);
      return;
    }

    try {
      await api.patch(`/accounts/${account.id}/`, {
        name: name,
        balance: parseFloat(balance)
      });
      setLoading(false);
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      setLoading(false);
      if (err.response) {
        setError(JSON.stringify(err.response.data));
      } else {
        setError("Could not communicate with Django. Verify backend connectivity.");
      }
    }
  };

  if (!account) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.5)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 100,
        padding: "16px"
      }}
    >
      <div
        className="glass-card animate-fade-in"
        style={{
          width: "100%",
          maxWidth: "480px",
          background: "var(--bg-sidebar)",
          border: "1px solid var(--border-color)",
          borderRadius: "var(--radius-lg)",
          overflow: "hidden"
        }}
      >
        {/* Modal Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "20px 24px",
            borderBottom: "1px solid var(--border-color)"
          }}
        >
          <div>
            <h3 style={{ fontSize: "1.15rem", fontWeight: "700", color: "var(--text-main)", margin: 0 }}>
              Edit Account
            </h3>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
              Account Number: {account.account_number}
            </span>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "transparent",
              border: "none",
              cursor: "pointer",
              color: "var(--text-muted)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "30px",
              height: "30px",
              borderRadius: "50%",
              transition: "all 0.2s"
            }}
            className="btn-secondary"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} style={{ padding: "24px" }}>
          {error && (
            <div
              style={{
                display: "flex",
                gap: "8px",
                alignItems: "flex-start",
                padding: "12px 16px",
                borderRadius: "var(--radius-sm)",
                backgroundColor: "var(--danger-glow)",
                border: "1px solid rgba(239, 68, 68, 0.2)",
                color: "var(--danger)",
                fontSize: "0.85rem",
                marginBottom: "20px"
              }}
            >
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: "2px" }} />
              <div>{error}</div>
            </div>
          )}

          <div style={{ marginBottom: "20px" }}>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: "600", color: "var(--text-muted)", marginBottom: "8px" }}>
              Account Holder Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="form-input"
              placeholder="e.g. John Doe"
              style={{ background: "rgba(100, 116, 139, 0.03)" }}
            />
          </div>

          <div style={{ marginBottom: "24px" }}>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: "600", color: "var(--text-muted)", marginBottom: "8px" }}>
              Account Balance ($)
            </label>
            <input
              type="number"
              step="0.01"
              value={balance}
              onChange={(e) => setBalance(e.target.value)}
              className="form-input"
              placeholder="e.g. 5000.00"
              style={{ background: "rgba(100, 116, 139, 0.03)" }}
            />
          </div>

          {/* Modal Footer Controls */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "12px",
              borderTop: "1px solid var(--border-color)",
              paddingTop: "20px"
            }}
          >
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
              style={{ height: "42px", padding: "0 20px" }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ height: "42px", padding: "0 20px" }}
            >
              {loading ? (
                <span
                  style={{
                    display: "inline-block",
                    width: "16px",
                    height: "16px",
                    border: "2px solid rgba(255,255,255,0.3)",
                    borderRadius: "50%",
                    borderTopColor: "white",
                    animation: "spin 0.8s linear infinite"
                  }}
                />
              ) : (
                <>
                  <Save size={16} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default UpdateAccount;
