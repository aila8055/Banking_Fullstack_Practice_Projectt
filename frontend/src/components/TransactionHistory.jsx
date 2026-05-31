import { useState, useEffect } from "react";
import api from "../services/api";
import { 
  ArrowUpRight, 
  ArrowDownLeft, 
  PlusCircle, 
  TrendingUp, 
  TrendingDown, 
  Calendar,
  AlertCircle,
  CheckCircle2
} from "lucide-react";

function TransactionHistory({ activeAccount, onBalanceUpdated, token }) {
  const [transactions, setTransactions] = useState([]);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("deposit"); // deposit or withdrawal
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", isError: false });

  // Load / Seed transaction history for the active account
  useEffect(() => {
    if (!activeAccount) return;

    const storageKey = `txs_${activeAccount.id}`;
    let savedTxs = localStorage.getItem(storageKey);

    if (savedTxs) {
      setTransactions(JSON.parse(savedTxs));
    } else {
      // Seed default transactions based on opening balance
      const baseBalance = parseFloat(activeAccount.balance);
      const seed = [
        {
          id: `tx-seed-1-${activeAccount.id}`,
          date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          description: "Monthly Salary Credit",
          amount: 2850.00,
          type: "deposit",
        },
        {
          id: `tx-seed-2-${activeAccount.id}`,
          date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          description: "Supermarket Purchase",
          amount: 124.50,
          type: "withdrawal",
        },
        {
          id: `tx-seed-3-${activeAccount.id}`,
          date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          description: "Starbucks Coffee",
          amount: 14.75,
          type: "withdrawal",
        },
        {
          id: `tx-seed-4-${activeAccount.id}`,
          date: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
          description: "Online Subscription",
          amount: 15.99,
          type: "withdrawal",
        }
      ];

      // Store in local storage
      localStorage.setItem(storageKey, JSON.stringify(seed));
      setTransactions(seed);
    }
    setMessage({ text: "", isError: false });
  }, [activeAccount]);

  const isDemo = token === "demo-token-12345" || token.startsWith("demo");

  const handleSimulate = async (e) => {
    e.preventDefault();
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      setMessage({ text: "Please enter a valid amount greater than 0.", isError: true });
      return;
    }
    if (!description.trim()) {
      setMessage({ text: "Please enter a transaction description.", isError: true });
      return;
    }

    const txAmount = parseFloat(amount);
    const currentBalance = parseFloat(activeAccount.balance);

    if (type === "withdrawal" && txAmount > currentBalance) {
      setMessage({ text: "Insufficient funds for withdrawal.", isError: true });
      return;
    }

    setLoading(true);
    setMessage({ text: "", isError: false });

    // Calculate new balance
    const newBalance = type === "deposit" 
      ? currentBalance + txAmount 
      : currentBalance - txAmount;

    const newTx = {
      id: `tx-user-${Date.now()}`,
      date: new Date().toISOString(),
      description: description.trim(),
      amount: txAmount,
      type: type
    };

    if (isDemo) {
      setTimeout(() => {
        // Update mock accounts db in localStorage
        const mockAccounts = JSON.parse(localStorage.getItem("mock_accounts") || "[]");
        const updatedAccounts = mockAccounts.map(acc => 
          acc.id === activeAccount.id 
            ? { ...acc, balance: newBalance.toFixed(2) }
            : acc
        );
        localStorage.setItem("mock_accounts", JSON.stringify(updatedAccounts));

        // Save transaction
        const storageKey = `txs_${activeAccount.id}`;
        const updatedTxs = [newTx, ...transactions];
        localStorage.setItem(storageKey, JSON.stringify(updatedTxs));

        setTransactions(updatedTxs);
        setAmount("");
        setDescription("");
        setLoading(false);
        setMessage({ text: "Transaction simulated successfully!", isError: false });
        onBalanceUpdated(); // Notify dashboard to refresh
      }, 500);
      return;
    }

    try {
      // API call to update backend balance
      await api.patch(`/accounts/${activeAccount.id}/`, {
        balance: parseFloat(newBalance.toFixed(2))
      });

      // Save transaction locally
      const storageKey = `txs_${activeAccount.id}`;
      const updatedTxs = [newTx, ...transactions];
      localStorage.setItem(storageKey, JSON.stringify(updatedTxs));

      setTransactions(updatedTxs);
      setAmount("");
      setDescription("");
      setMessage({ text: "Transaction completed successfully!", isError: false });
      onBalanceUpdated(); // Notify dashboard to refresh
    } catch (err) {
      console.error(err);
      setMessage({ text: "Failed to update balance on Django server.", isError: true });
    } finally {
      setLoading(false);
    }
  };

  if (!activeAccount) {
    return (
      <div 
        className="glass-card" 
        style={{ 
          padding: "40px", 
          textAlign: "center", 
          color: "var(--text-muted)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "300px"
        }}
      >
        <AlertCircle size={40} style={{ marginBottom: "16px", opacity: 0.5 }} />
        <p style={{ fontWeight: "600", fontSize: "1rem" }}>No Account Selected</p>
        <p style={{ fontSize: "0.85rem", marginTop: "4px" }}>Select or create an account to view and simulate banking transactions.</p>
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }} className="tx-grid">
      
      {/* Left Column: Transaction List */}
      <div 
        className="glass-card" 
        style={{ 
          padding: "24px", 
          background: "var(--bg-sidebar)",
          border: "1px solid var(--border-color)",
          display: "flex",
          flexDirection: "column",
          gap: "16px"
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h3 style={{ fontSize: "1.1rem", fontWeight: "700", color: "var(--text-main)", margin: 0 }}>
              Transaction Statement
            </h3>
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
              Recent statement entries for {activeAccount.name}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px", overflowY: "auto", maxHeight: "350px", paddingRight: "4px" }}>
          {transactions.length === 0 ? (
            <p style={{ textAlign: "center", color: "var(--text-muted)", fontSize: "0.85rem", padding: "40px 0" }}>
              No transactions recorded yet.
            </p>
          ) : (
            transactions.map((tx) => {
              const isDeposit = tx.type === "deposit";
              return (
                <div 
                  key={tx.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "12px 14px",
                    borderRadius: "var(--radius-md)",
                    border: "1px solid var(--border-color)",
                    background: "rgba(100, 116, 139, 0.02)",
                    transition: "all 0.2s"
                  }}
                  className="tx-item"
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div
                      style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "50%",
                        background: isDeposit ? "var(--success-glow)" : "var(--danger-glow)",
                        color: isDeposit ? "var(--success)" : "var(--danger)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                      }}
                    >
                      {isDeposit ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                    </div>
                    <div>
                      <p style={{ fontSize: "0.875rem", fontWeight: "600", color: "var(--text-main)", margin: 0 }}>
                        {tx.description}
                      </p>
                      <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "4px", marginTop: "2px" }}>
                        <Calendar size={10} />
                        {new Date(tx.date).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                      </span>
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p 
                      style={{ 
                        fontSize: "0.95rem", 
                        fontWeight: "700", 
                        color: isDeposit ? "var(--success)" : "var(--danger)",
                        margin: 0
                      }}
                    >
                      {isDeposit ? "+" : "-"}${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </p>
                    <span style={{ fontSize: "0.65rem", textTransform: "uppercase", fontWeight: "700", color: "var(--text-muted)" }}>
                      {tx.type}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Column: Transaction Simulator Form */}
      <div 
        className="glass-card" 
        style={{ 
          padding: "24px", 
          background: "var(--bg-sidebar)",
          border: "1px solid var(--border-color)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between"
        }}
      >
        <div>
          <h3 style={{ fontSize: "1.1rem", fontWeight: "700", color: "var(--text-main)", margin: 0, marginBottom: "4px" }}>
            Transact / Simulate
          </h3>
          <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "20px" }}>
            Perform immediate deposits or withdrawals to alter the account balance.
          </p>

          {message.text && (
            <div
              style={{
                display: "flex",
                gap: "8px",
                alignItems: "center",
                padding: "12px 16px",
                borderRadius: "var(--radius-sm)",
                backgroundColor: message.isError ? "var(--danger-glow)" : "var(--success-glow)",
                border: message.isError ? "1px solid rgba(239, 68, 68, 0.2)" : "1px solid rgba(16, 185, 129, 0.2)",
                color: message.isError ? "var(--danger)" : "var(--success)",
                fontSize: "0.85rem",
                marginBottom: "16px"
              }}
            >
              {message.isError ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
              <span>{message.text}</span>
            </div>
          )}

          <form onSubmit={handleSimulate} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {/* Type selector */}
            <div>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: "600", color: "var(--text-muted)", marginBottom: "8px" }}>
                Transaction Type
              </label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <button
                  type="button"
                  onClick={() => setType("deposit")}
                  style={{
                    height: "40px",
                    borderRadius: "var(--radius-md)",
                    border: "1px solid",
                    borderColor: type === "deposit" ? "var(--success)" : "var(--border-color)",
                    backgroundColor: type === "deposit" ? "var(--success-glow)" : "transparent",
                    color: type === "deposit" ? "var(--success)" : "var(--text-muted)",
                    fontWeight: "600",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                    transition: "all 0.2s"
                  }}
                >
                  <TrendingUp size={16} />
                  Deposit
                </button>
                <button
                  type="button"
                  onClick={() => setType("withdrawal")}
                  style={{
                    height: "40px",
                    borderRadius: "var(--radius-md)",
                    border: "1px solid",
                    borderColor: type === "withdrawal" ? "var(--danger)" : "var(--border-color)",
                    backgroundColor: type === "withdrawal" ? "var(--danger-glow)" : "transparent",
                    color: type === "withdrawal" ? "var(--danger)" : "var(--text-muted)",
                    fontWeight: "600",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                    transition: "all 0.2s"
                  }}
                >
                  <TrendingDown size={16} />
                  Withdrawal
                </button>
              </div>
            </div>

            {/* Amount */}
            <div>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: "600", color: "var(--text-muted)", marginBottom: "8px" }}>
                Amount ($)
              </label>
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="form-input"
                style={{ background: "rgba(100, 116, 139, 0.03)" }}
              />
            </div>

            {/* Description */}
            <div>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: "600", color: "var(--text-muted)", marginBottom: "8px" }}>
                Description
              </label>
              <input
                type="text"
                placeholder="e.g. Salary, Rent, Grocery shopping"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="form-input"
                style={{ background: "rgba(100, 116, 139, 0.03)" }}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{
                width: "100%",
                height: "44px",
                justifyContent: "center",
                backgroundColor: type === "deposit" ? "var(--success)" : "var(--danger)",
                color: "white"
              }}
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
                  Execute {type === "deposit" ? "Deposit" : "Withdrawal"}
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .tx-grid {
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

export default TransactionHistory;
