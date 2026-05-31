import { useEffect, useState } from "react";
import api from "../services/api";
import { CreditCard, Trash2, Edit3, CheckCircle, Wallet, ArrowRight, ServerCrash } from "lucide-react";

function AccountList({ 
  activeAccount, 
  setActiveAccount, 
  token, 
  accountsRefreshTrigger, 
  triggerAccountsRefresh,
  searchQuery,
  onEditClick
}) {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isDemo = token === "demo-token-12345" || token.startsWith("demo");

  // Fetch accounts from API or localStorage
  useEffect(() => {
    fetchAccounts();
  }, [token, accountsRefreshTrigger]);

  const fetchAccounts = async () => {
    setLoading(true);
    setError("");

    if (isDemo) {
      setTimeout(() => {
        let savedAccounts = localStorage.getItem("mock_accounts");
        if (!savedAccounts) {
          // Seed standard accounts
          const seed = [
            {
              id: "demo-acc-1",
              name: "Checking Wealth Account",
              account_number: "4532-7104-9821-3310",
              balance: "5420.50",
              created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
              id: "demo-acc-2",
              name: "Vault Savings Reserve",
              account_number: "5221-8091-1102-4045",
              balance: "24800.75",
              created_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString()
            }
          ];
          localStorage.setItem("mock_accounts", JSON.stringify(seed));
          setAccounts(seed);
          if (!activeAccount) setActiveAccount(seed[0]);
        } else {
          const parsed = JSON.parse(savedAccounts);
          setAccounts(parsed);
          // Sync active account details
          if (activeAccount) {
            const fresh = parsed.find(acc => acc.id === activeAccount.id);
            if (fresh) setActiveAccount(fresh);
          } else if (parsed.length > 0) {
            setActiveAccount(parsed[0]);
          }
        }
        setLoading(false);
      }, 500);
      return;
    }

    try {
      const res = await api.get("/accounts/");
      setAccounts(res.data);
      if (res.data.length > 0) {
        if (activeAccount) {
          const fresh = res.data.find(acc => acc.id === activeAccount.id);
          if (fresh) setActiveAccount(fresh);
        } else {
          setActiveAccount(res.data[0]);
        }
      }
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError("Cannot retrieve accounts. Ensure Django backend server is running on port 8000.");
      setLoading(false);
    }
  };

  // Delete account handler
  const handleDelete = async (id, e) => {
    e.stopPropagation(); // Avoid selecting the card
    if (!window.confirm("Are you sure you want to permanently delete this banking account?")) {
      return;
    }

    if (isDemo) {
      const mockAccounts = JSON.parse(localStorage.getItem("mock_accounts") || "[]");
      const updated = mockAccounts.filter(acc => acc.id !== id);
      localStorage.setItem("mock_accounts", JSON.stringify(updated));
      localStorage.removeItem(`txs_${id}`); // Wipe transactions history too
      
      if (activeAccount && activeAccount.id === id) {
        setActiveAccount(updated[0] || null);
      }
      triggerAccountsRefresh();
      return;
    }

    try {
      await api.delete(`/accounts/${id}/`);
      if (activeAccount && activeAccount.id === id) {
        setActiveAccount(null);
      }
      triggerAccountsRefresh();
    } catch (err) {
      console.error(err);
      alert("Failed to delete account from backend.");
    }
  };

  // Filter accounts by search query
  const filteredAccounts = accounts.filter(acc => 
    acc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    acc.account_number.includes(searchQuery)
  );

  if (loading && accounts.length === 0) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}>
        <div className="spinner" style={{ width: "40px", height: "40px", border: "4px solid var(--border-color)", borderTopColor: "var(--primary)", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
      </div>
    );
  }

  if (error) {
    return (
      <div 
        className="glass-card" 
        style={{ 
          padding: "32px", 
          textAlign: "center", 
          color: "var(--danger)",
          border: "1px solid rgba(239, 68, 68, 0.2)",
          backgroundColor: "var(--danger-glow)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "12px"
        }}
      >
        <ServerCrash size={32} />
        <h4 style={{ fontWeight: "700", margin: 0 }}>API Server Connection Failed</h4>
        <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", maxWidth: "400px" }}>
          {error}
        </p>
        <button 
          onClick={fetchAccounts}
          className="btn btn-secondary" 
          style={{ borderColor: "var(--danger)", color: "var(--danger)", marginTop: "8px" }}
        >
          Retry Connection
        </button>
      </div>
    );
  }

  if (filteredAccounts.length === 0) {
    return (
      <div className="glass-card" style={{ padding: "40px", textAlign: "center", color: "var(--text-muted)" }}>
        <Wallet size={36} style={{ opacity: 0.5, marginBottom: "12px" }} />
        <p style={{ fontWeight: "600" }}>No bank accounts found</p>
        <p style={{ fontSize: "0.8rem", marginTop: "4px" }}>
          {searchQuery ? "Try refining your search query." : "Click 'New Account' in the top bar to set up your first bank account."}
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "20px" }}>
        {filteredAccounts.map((acc) => {
          const isActive = activeAccount && activeAccount.id === acc.id;
          return (
            <div
              key={acc.id}
              onClick={() => setActiveAccount(acc)}
              className="glass-card animate-fade-in"
              style={{
                padding: "24px",
                cursor: "pointer",
                position: "relative",
                background: isActive ? "var(--bg-card-hover)" : "var(--bg-card)",
                borderColor: isActive ? "var(--primary)" : "var(--border-color)",
                boxShadow: isActive ? "var(--card-shadow-hover)" : "var(--card-shadow)",
                display: "flex",
                flexDirection: "column",
                gap: "14px",
                transform: isActive ? "scale(1.01) translateY(-2px)" : "none"
              }}
            >
              {/* Card Header details */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                  <div
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "8px",
                      backgroundColor: isActive ? "var(--primary)" : "rgba(100, 116, 139, 0.1)",
                      color: isActive ? "white" : "var(--text-muted)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center"
                    }}
                  >
                    <CreditCard size={18} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: "0.95rem", fontWeight: "700", color: "var(--text-main)", margin: 0 }}>
                      {acc.name}
                    </h4>
                    <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
                      {acc.account_number}
                    </span>
                  </div>
                </div>

                {isActive && (
                  <span style={{ color: "var(--primary)", display: "flex", alignItems: "center" }} title="Selected Active Card">
                    <CheckCircle size={16} fill="currentColor" stroke="var(--bg-sidebar)" strokeWidth={2.5} />
                  </span>
                )}
              </div>

              {/* Card Balance Details */}
              <div style={{ margin: "4px 0" }}>
                <span style={{ fontSize: "0.68rem", textTransform: "uppercase", color: "var(--text-muted)", fontWeight: "600" }}>
                  Current Balance
                </span>
                <h3 style={{ fontSize: "1.5rem", fontWeight: "800", color: "var(--text-main)", marginTop: "2px" }}>
                  ${parseFloat(acc.balance).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </h3>
              </div>

              {/* Action Buttons */}
              <div 
                style={{ 
                  display: "flex", 
                  justifyContent: "space-between", 
                  alignItems: "center", 
                  borderTop: "1px solid var(--border-color)", 
                  paddingTop: "14px",
                  marginTop: "auto"
                }}
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditClick(acc);
                  }}
                  style={{
                    border: "none",
                    background: "transparent",
                    color: "var(--text-muted)",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    fontSize: "0.78rem",
                    fontWeight: "600",
                    cursor: "pointer",
                    padding: "4px"
                  }}
                  className="list-action-btn"
                >
                  <Edit3 size={14} />
                  Edit Card
                </button>

                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <button
                    onClick={(e) => handleDelete(acc.id, e)}
                    style={{
                      border: "none",
                      background: "transparent",
                      color: "var(--danger)",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      fontSize: "0.78rem",
                      fontWeight: "600",
                      cursor: "pointer",
                      padding: "4px"
                    }}
                    className="list-action-btn-danger"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>

                  <ArrowRight size={14} style={{ opacity: isActive ? 1 : 0, transition: "opacity 0.2s", color: "var(--primary)" }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <style>{`
        .list-action-btn:hover {
          color: var(--primary) !important;
        }
        .list-action-btn-danger:hover {
          opacity: 0.8;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default AccountList;