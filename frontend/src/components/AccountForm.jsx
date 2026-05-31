import { useState } from "react";
import api from "../services/api";
import { PlusCircle, Wallet, User, Hash, AlertCircle, HelpCircle } from "lucide-react";

function AccountForm({ onSuccess, onClose, token }) {
  const [name, setName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [balance, setBalance] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isDemo = token === "demo-token-12345" || token.startsWith("demo");

  // Format account number input as xxxx-xxxx-xxxx-xxxx
  const handleAccountNumberChange = (e) => {
    const value = e.target.value.replace(/\D/g, "");
    const formatted = value.match(/.{1,4}/g)?.join("-") || value;
    setAccountNumber(formatted.slice(0, 19)); // Cap at 16 digits + 3 dashes
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter the account holder name.");
      return;
    }
    if (!accountNumber.trim() || accountNumber.replace(/-/g, "").length < 8) {
      setError("Please enter a valid account number (minimum 8 digits).");
      return;
    }
    if (!balance || isNaN(parseFloat(balance)) || parseFloat(balance) < 0) {
      setError("Please enter a valid initial balance (minimum 0).");
      return;
    }

    setError("");
    setLoading(true);

    const accountPayload = {
      name: name.trim(),
      account_number: accountNumber.trim(),
      balance: parseFloat(balance).toFixed(2),
    };

    if (isDemo) {
      setTimeout(() => {
        // Save mock account in localStorage
        const mockAccounts = JSON.parse(localStorage.getItem("mock_accounts") || "[]");
        const newAccount = {
          id: Date.now(),
          ...accountPayload,
          created_at: new Date().toISOString()
        };
        mockAccounts.push(newAccount);
        localStorage.setItem("mock_accounts", JSON.stringify(mockAccounts));
        
        // Reset states
        setName("");
        setAccountNumber("");
        setBalance("");
        setLoading(false);
        onSuccess();
        if (onClose) onClose();
      }, 600);
      return;
    }

    try {
      await api.post("/accounts/", accountPayload);
      setName("");
      setAccountNumber("");
      setBalance("");
      onSuccess();
      if (onClose) onClose();
    } catch (err) {
      console.error("Creation error:", err);
      if (err.response) {
        setError(JSON.stringify(err.response.data));
      } else {
        setError("Django server is offline. Consider launching in Demo Mode.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: "32px", alignItems: "start" }} className="form-grid">
      
      {/* Left Column: Live Card Preview! */}
      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <h3 style={{ fontSize: "1rem", fontWeight: "700", color: "var(--text-main)" }}>Card Preview</h3>
        
        {/* Visa / Master Premium Card Mockup */}
        <div className="premium-debit-card">
          <div className="card-pattern-overlay"></div>
          
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", zIndex: 1 }}>
            <div>
              <p style={{ fontSize: "0.68rem", fontWeight: "700", opacity: 0.8, textTransform: "uppercase", letterSpacing: "1px" }}>
                ApexTrust Platinum
              </p>
              <h4 style={{ fontSize: "1.35rem", fontWeight: "800", marginTop: "2px" }}>
                ${parseFloat(balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h4>
            </div>
            
            {/* Custom Visa chip logo */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
              <div 
                style={{ 
                  width: "40px", 
                  height: "26px", 
                  background: "radial-gradient(circle, #fcd34d 0%, #d97706 100%)", 
                  borderRadius: "6px",
                  marginBottom: "4px"
                }} 
              />
              <span style={{ fontSize: "0.65rem", fontWeight: "800", fontStyle: "italic", opacity: 0.9 }}>VISA</span>
            </div>
          </div>

          <div style={{ zIndex: 1 }}>
            {/* Masked Card Number */}
            <p style={{ fontSize: "1.1rem", fontWeight: "600", letterSpacing: "2.5px", fontFamily: "var(--font-mono)", marginBottom: "12px" }}>
              {accountNumber || "•••• •••• •••• ••••"}
            </p>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
              <div>
                <span style={{ fontSize: "0.6rem", textTransform: "uppercase", opacity: 0.7, display: "block" }}>Cardholder</span>
                <p style={{ fontSize: "0.85rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                  {name || "Your Name"}
                </p>
              </div>
              <div>
                <span style={{ fontSize: "0.6rem", textTransform: "uppercase", opacity: 0.7, display: "block" }}>Expiry</span>
                <p style={{ fontSize: "0.85rem", fontWeight: "700" }}>12 / 31</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Form Inputs */}
      <div 
        className="glass-card" 
        style={{ 
          padding: "24px", 
          background: "var(--bg-sidebar)",
          border: "1px solid var(--border-color)",
        }}
      >
        <h3 style={{ fontSize: "1.1rem", fontWeight: "700", color: "var(--text-main)", marginBottom: "4px" }}>
          New Account Details
        </h3>
        <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "20px" }}>
          Configure parameters to issue a new secure account.
        </p>

        {error && (
          <div
            style={{
              display: "flex",
              gap: "8px",
              alignItems: "center",
              padding: "12px 16px",
              borderRadius: "var(--radius-sm)",
              backgroundColor: "var(--danger-glow)",
              border: "1px solid rgba(239, 68, 68, 0.2)",
              color: "var(--danger)",
              fontSize: "0.85rem",
              marginBottom: "16px"
            }}
          >
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          
          {/* Name Field */}
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: "600", color: "var(--text-muted)", marginBottom: "8px" }}>
              Account Holder Name
            </label>
            <div style={{ position: "relative" }}>
              <input
                type="text"
                placeholder="e.g. John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="form-input"
                style={{ paddingLeft: "40px" }}
              />
              <User size={16} style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
            </div>
          </div>

          {/* Account Number Field */}
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: "600", color: "var(--text-muted)", marginBottom: "8px" }}>
              Card Number (16 Digits)
            </label>
            <div style={{ position: "relative" }}>
              <input
                type="text"
                placeholder="e.g. 4000-1234-5678-9010"
                value={accountNumber}
                onChange={handleAccountNumberChange}
                className="form-input"
                style={{ paddingLeft: "40px" }}
              />
              <Hash size={16} style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
            </div>
          </div>

          {/* Balance Field */}
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: "600", color: "var(--text-muted)", marginBottom: "8px" }}>
              Opening Balance ($)
            </label>
            <div style={{ position: "relative" }}>
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={balance}
                onChange={(e) => setBalance(e.target.value)}
                className="form-input"
                style={{ paddingLeft: "40px" }}
              />
              <Wallet size={16} style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: "100%", height: "44px", justifyContent: "center", marginTop: "8px" }}
          >
            {loading ? (
              <span
                style={{
                  display: "inline-block",
                  width: "18px",
                  height: "18px",
                  border: "2px solid rgba(255,255,255,0.3)",
                  borderRadius: "50%",
                  borderTopColor: "white",
                  animation: "spin 0.8s linear infinite"
                }}
              />
            ) : (
              <>
                <PlusCircle size={16} />
                Create Account
              </>
            )}
          </button>
        </form>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .form-grid {
            grid-template-columns: 1fr !important;
          }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default AccountForm;