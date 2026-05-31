import { useState, useEffect } from "react";
import api from "../services/api";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import AccountList from "../components/AccountList";
import AccountForm from "../components/AccountForm";
import UpdateAccount from "../components/UpdateAccount";
import TransactionHistory from "../components/TransactionHistory";
import BalanceChart from "../components/BalanceChart";
import { 
  DollarSign, 
  Users, 
  Scale, 
  HelpCircle,
  TrendingUp, 
  CreditCard as CardIcon, 
  AlertCircle,
  Plus,
  RefreshCw
} from "lucide-react";

function Dashboard({ 
  token, 
  onLogout, 
  theme, 
  onToggleTheme, 
  activeAccount, 
  setActiveAccount,
  accountsRefreshTrigger,
  triggerAccountsRefresh 
}) {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);

  // Accounts state for aggregations
  const [accounts, setAccounts] = useState([]);
  const isDemo = token === "demo-token-12345" || token.startsWith("demo");

  // Keep a copy of accounts locally for dashboard cards aggregations
  useEffect(() => {
    fetchAggregations();
  }, [token, accountsRefreshTrigger]);

  const fetchAggregations = async () => {
    if (isDemo) {
      const saved = localStorage.getItem("mock_accounts");
      if (saved) {
        setAccounts(JSON.parse(saved));
      }
    } else {
      try {
        const res = await api.get("/accounts/");
        setAccounts(res.data);
      } catch (err) {
        console.error("Aggregation fetch failed:", err);
      }
    }
  };

  // Aggregated values
  const totalBalance = accounts.reduce((sum, acc) => sum + parseFloat(acc.balance || 0), 0);
  const averageBalance = accounts.length > 0 ? totalBalance / accounts.length : 0;
  const accountsCount = accounts.length;

  // Format active card numbers nicely
  const formatCardNum = (num) => {
    if (!num) return "";
    return num.replace(/\d{4}(?=.)/g, "$& ");
  };

  const handleResetDemoData = () => {
    if (window.confirm("This will wipe all custom demo accounts and transactions. Proceed?")) {
      localStorage.removeItem("mock_accounts");
      // Wipe transactions too
      accounts.forEach(acc => localStorage.removeItem(`txs_${acc.id}`));
      triggerAccountsRefresh();
      alert("Demo data reset successfully.");
    }
  };

  return (
    <div className="dashboard-grid">
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onLogout={onLogout} 
        isMobileOpen={isMobileSidebarOpen}
        setIsMobileOpen={setIsMobileSidebarOpen}
      />

      {/* Main Panel Viewport */}
      <div 
        style={{ 
          padding: "24px", 
          minHeight: "100vh", 
          display: "flex", 
          flexDirection: "column",
          marginLeft: "260px",
          width: "calc(100% - 260px)"
        }}
        className="main-panel"
      >
        {/* Top Header Navbar */}
        <Navbar 
          theme={theme} 
          onToggleTheme={onToggleTheme} 
          isMobileOpen={isMobileSidebarOpen}
          setIsMobileOpen={setIsMobileSidebarOpen}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onCreateAccountClick={() => setIsCreateModalOpen(true)}
          accountsCount={accountsCount}
          totalBalance={totalBalance}
        />

        {/* Dashboard Pages Content */}
        <main style={{ flexGrow: 1 }} className="animate-fade-in">
          
          {/* TAB 1: CORE DASHBOARD */}
          {activeTab === "dashboard" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              
              {/* Row 1: Metrics Aggregation widgets */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "20px" }}>
                
                {/* Metric Card 1 */}
                <div className="glass-card" style={{ padding: "20px", display: "flex", alignItems: "center", gap: "16px", background: "var(--bg-sidebar)", border: "1px solid var(--border-color)" }}>
                  <div style={{ width: "46px", height: "46px", borderRadius: "12px", background: "var(--success-glow)", color: "var(--success)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <DollarSign size={22} />
                  </div>
                  <div>
                    <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: "600", textTransform: "uppercase" }}>Total Holdings</span>
                    <h3 style={{ fontSize: "1.3rem", fontWeight: "800", color: "var(--text-main)", marginTop: "2px" }}>
                      ${totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </h3>
                  </div>
                </div>

                {/* Metric Card 2 */}
                <div className="glass-card" style={{ padding: "20px", display: "flex", alignItems: "center", gap: "16px", background: "var(--bg-sidebar)", border: "1px solid var(--border-color)" }}>
                  <div style={{ width: "46px", height: "46px", borderRadius: "12px", background: "var(--primary-glow)", color: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Users size={22} />
                  </div>
                  <div>
                    <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: "600", textTransform: "uppercase" }}>Active Accounts</span>
                    <h3 style={{ fontSize: "1.3rem", fontWeight: "800", color: "var(--text-main)", marginTop: "2px" }}>
                      {accountsCount} <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: "500" }}>Issued</span>
                    </h3>
                  </div>
                </div>

                {/* Metric Card 3 */}
                <div className="glass-card" style={{ padding: "20px", display: "flex", alignItems: "center", gap: "16px", background: "var(--bg-sidebar)", border: "1px solid var(--border-color)" }}>
                  <div style={{ width: "46px", height: "46px", borderRadius: "12px", background: "rgba(245, 158, 11, 0.1)", color: "var(--warning)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Scale size={22} />
                  </div>
                  <div>
                    <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: "600", textTransform: "uppercase" }}>Average Net Worth</span>
                    <h3 style={{ fontSize: "1.3rem", fontWeight: "800", color: "var(--text-main)", marginTop: "2px" }}>
                      ${averageBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </h3>
                  </div>
                </div>

              </div>

              {/* Row 2: Graph Analytics & Visual Card Side Column */}
              <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: "24px" }} className="chart-card-row">
                
                {/* SVG Bezier Balance Progression Chart */}
                <BalanceChart activeAccount={activeAccount} />

                {/* Credit Card Detail Display Column */}
                <div 
                  className="glass-card" 
                  style={{ 
                    padding: "24px", 
                    background: "var(--bg-sidebar)", 
                    border: "1px solid var(--border-color)",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    height: "244px"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <h4 style={{ fontSize: "0.95rem", fontWeight: "700", color: "var(--text-main)" }}>Active Visa Card</h4>
                    <span style={{ fontSize: "0.7rem", color: "var(--primary)", fontWeight: "700", textTransform: "uppercase" }}>Secured</span>
                  </div>

                  {activeAccount ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      <p style={{ fontSize: "1.15rem", fontWeight: "700", letterSpacing: "1.5px", fontFamily: "var(--font-mono)", color: "var(--text-main)" }}>
                        {formatCardNum(activeAccount.account_number)}
                      </p>
                      <div>
                        <span style={{ fontSize: "0.65rem", textTransform: "uppercase", color: "var(--text-muted)", display: "block" }}>Cardholder Name</span>
                        <p style={{ fontSize: "0.9rem", fontWeight: "700", color: "var(--text-main)" }}>{activeAccount.name}</p>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                        <div>
                          <span style={{ fontSize: "0.65rem", textTransform: "uppercase", color: "var(--text-muted)", display: "block" }}>Available Balance</span>
                          <span style={{ fontSize: "1.2rem", fontWeight: "800", color: "var(--success)" }}>
                            ${parseFloat(activeAccount.balance).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                        <div style={{ width: "32px", height: "20px", background: "linear-gradient(90deg, #ff5f00, #eb001b)", borderRadius: "4px" }} />
                      </div>
                    </div>
                  ) : (
                    <div style={{ textAlign: "center", padding: "20px 0" }}>
                      <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>No accounts selected. Highlight card in Accounts list.</p>
                    </div>
                  )}
                </div>

              </div>

              {/* Row 3: Interactive transactions simulations and history logs */}
              <div>
                <TransactionHistory 
                  activeAccount={activeAccount} 
                  onBalanceUpdated={triggerAccountsRefresh}
                  token={token}
                />
              </div>

            </div>
          )}

          {/* TAB 2: ACCOUNTS CRUD MANAGEMENT */}
          {activeTab === "accounts" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <h2 style={{ fontSize: "1.5rem", fontWeight: "800", color: "var(--text-main)", margin: 0 }}>
                    My Accounts
                  </h2>
                  <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "4px" }}>
                    Select an active wealth account or modify existing details.
                  </p>
                </div>
                <button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="btn btn-primary"
                  style={{ height: "42px" }}
                >
                  <Plus size={16} />
                  New Account Card
                </button>
              </div>

              <AccountList 
                activeAccount={activeAccount} 
                setActiveAccount={setActiveAccount} 
                token={token}
                accountsRefreshTrigger={accountsRefreshTrigger}
                triggerAccountsRefresh={triggerAccountsRefresh}
                searchQuery={searchQuery}
                onEditClick={(acc) => setEditingAccount(acc)}
              />
            </div>
          )}

          {/* TAB 3: CUSTOM DEBIT CARDS PORTFOLIO */}
          {activeTab === "cards" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              <div>
                <h2 style={{ fontSize: "1.5rem", fontWeight: "800", color: "var(--text-main)", margin: 0 }}>
                  Credit Card Portfolio
                </h2>
                <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "4px" }}>
                  Interactive 3D-styled visa platinum mockup preview of your active cards.
                </p>
              </div>

              {accounts.length === 0 ? (
                <div className="glass-card" style={{ padding: "60px", textAlign: "center" }}>
                  <CardIcon size={36} style={{ color: "var(--text-muted)", marginBottom: "12px" }} />
                  <p style={{ color: "var(--text-muted)", fontWeight: "600" }}>No Credit Cards Available</p>
                  <p style={{ color: "var(--text-muted)", fontSize: "0.8rem", marginTop: "4px" }}>Create a card first.</p>
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "24px" }}>
                  {accounts.map((acc, idx) => (
                    <div 
                      key={acc.id} 
                      onClick={() => setActiveAccount(acc)}
                      style={{ cursor: "pointer", position: "relative" }}
                    >
                      <div 
                        className="premium-debit-card"
                        style={{
                          // Dynamic gradient style depending on indexing for aesthetics!
                          background: idx % 3 === 0 
                            ? "linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #c084fc 100%)"
                            : idx % 3 === 1
                            ? "linear-gradient(135deg, #0d9488 0%, #0f766e 60%, #115e59 100%)"
                            : "linear-gradient(135deg, #1e293b 0%, #0f172a 70%, #020617 100%)",
                          boxShadow: activeAccount && activeAccount.id === acc.id
                            ? "0 25px 45px -10px rgba(99, 102, 241, 0.6), 0 0 0 3px var(--primary)"
                            : "0 15px 30px -10px rgba(0, 0, 0, 0.3)"
                        }}
                      >
                        <div className="card-pattern-overlay"></div>
                        
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", zIndex: 1 }}>
                          <div>
                            <span style={{ fontSize: "0.62rem", fontWeight: "700", opacity: 0.8, textTransform: "uppercase", letterSpacing: "1px" }}>
                              Platinum Reserve
                            </span>
                            <h4 style={{ fontSize: "1.3rem", fontWeight: "800", marginTop: "2px" }}>
                              ${parseFloat(acc.balance).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </h4>
                          </div>
                          
                          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                            <div style={{ width: "36px", height: "24px", background: "radial-gradient(circle, #fcd34d 0%, #d97706 100%)", borderRadius: "5px", marginBottom: "4px" }} />
                            <span style={{ fontSize: "0.62rem", fontWeight: "800", opacity: 0.9 }}>VISA</span>
                          </div>
                        </div>

                        <div style={{ zIndex: 1 }}>
                          <p style={{ fontSize: "1.05rem", fontWeight: "600", letterSpacing: "2px", fontFamily: "var(--font-mono)", marginBottom: "12px" }}>
                            {formatCardNum(acc.account_number)}
                          </p>

                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                            <div>
                              <span style={{ fontSize: "0.55rem", textTransform: "uppercase", opacity: 0.7, display: "block" }}>Cardholder</span>
                              <span style={{ fontSize: "0.8rem", fontWeight: "700", textTransform: "uppercase" }}>{acc.name}</span>
                            </div>
                            <div>
                              <span style={{ fontSize: "0.55rem", textTransform: "uppercase", opacity: 0.7, display: "block" }}>Secured</span>
                              <span style={{ fontSize: "0.8rem", fontWeight: "700" }}>ACTIVE</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {activeAccount && activeAccount.id === acc.id && (
                        <div 
                          style={{
                            position: "absolute",
                            top: "12px",
                            right: "12px",
                            padding: "4px 8px",
                            borderRadius: "10px",
                            backgroundColor: "rgba(255,255,255,0.2)",
                            backdropFilter: "blur(4px)",
                            color: "white",
                            fontSize: "0.65rem",
                            fontWeight: "700",
                            zIndex: 10
                          }}
                        >
                          SELECTED
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: SVG ANALYTICS DETAILS */}
          {activeTab === "analytics" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              <div>
                <h2 style={{ fontSize: "1.5rem", fontWeight: "800", color: "var(--text-main)", margin: 0 }}>
                  Financial Analytics
                </h2>
                <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "4px" }}>
                  Wealth growth metrics and transaction tracking trajectory vectors.
                </p>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: "24px" }} className="analytics-grid">
                
                {/* Primary Chart */}
                <BalanceChart activeAccount={activeAccount} />

                {/* Analytical breakdown */}
                <div className="glass-card" style={{ padding: "24px", background: "var(--bg-sidebar)", border: "1px solid var(--border-color)", display: "flex", flexDirection: "column", gap: "16px" }}>
                  <h4 style={{ fontSize: "0.95rem", fontWeight: "700", color: "var(--text-main)", margin: 0 }}>
                    Holdings Portfolio
                  </h4>
                  
                  {accounts.length === 0 ? (
                    <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>No statistics to compile.</p>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                      {accounts.map(acc => {
                        const ratio = totalBalance > 0 ? (parseFloat(acc.balance) / totalBalance) * 100 : 0;
                        return (
                          <div key={acc.id}>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", fontWeight: "600", marginBottom: "6px" }}>
                              <span style={{ color: "var(--text-main)" }}>{acc.name}</span>
                              <span style={{ color: "var(--text-muted)" }}>{ratio.toFixed(1)}%</span>
                            </div>
                            <div style={{ width: "100%", height: "6px", backgroundColor: "var(--border-color)", borderRadius: "10px", overflow: "hidden" }}>
                              <div style={{ width: `${ratio}%`, height: "100%", backgroundColor: "var(--primary)", borderRadius: "10px" }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* TAB 5: PLATFORM SETTINGS */}
          {activeTab === "settings" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              <div>
                <h2 style={{ fontSize: "1.5rem", fontWeight: "800", color: "var(--text-main)", margin: 0 }}>
                  Settings & Configurations
                </h2>
                <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "4px" }}>
                  Manage testing environments, databases, backend connections, and security profiles.
                </p>
              </div>

              <div 
                className="glass-card" 
                style={{ 
                  padding: "24px", 
                  background: "var(--bg-sidebar)", 
                  border: "1px solid var(--border-color)",
                  maxWidth: "600px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "24px"
                }}
              >
                <div>
                  <h4 style={{ fontSize: "1rem", fontWeight: "700", color: "var(--text-main)", marginBottom: "4px" }}>
                    Demo Mode Environment Settings
                  </h4>
                  <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: "16px" }}>
                    Wipe cached records or trigger database triggers instantly.
                  </p>
                  
                  <div style={{ display: "flex", gap: "12px" }}>
                    <button
                      onClick={handleResetDemoData}
                      className="btn btn-secondary"
                      style={{ borderColor: "var(--danger)", color: "var(--danger)" }}
                      disabled={!isDemo}
                    >
                      Reset Local Cache
                    </button>
                    
                    <button
                      onClick={triggerAccountsRefresh}
                      className="btn btn-secondary"
                      style={{ display: "flex", gap: "6px", alignItems: "center" }}
                    >
                      <RefreshCw size={14} />
                      Sync Database
                    </button>
                  </div>
                </div>

                <hr style={{ border: "none", borderTop: "1px solid var(--border-color)" }} />

                <div>
                  <h4 style={{ fontSize: "1rem", fontWeight: "700", color: "var(--text-main)", marginBottom: "4px" }}>
                    System Information
                  </h4>
                  <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: "12px" }}>
                    Current compilation variables and connection status.
                  </p>
                  
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8rem", color: "var(--text-muted)" }}>
                    <tbody>
                      <tr style={{ borderBottom: "1px solid var(--border-color)" }}>
                        <td style={{ padding: "8px 0", fontWeight: "600", color: "var(--text-main)" }}>Mode</td>
                        <td style={{ padding: "8px 0", textAlign: "right" }}>{isDemo ? "OFFLINE DEMO" : "CONNECTED DJANGO API"}</td>
                      </tr>
                      <tr style={{ borderBottom: "1px solid var(--border-color)" }}>
                        <td style={{ padding: "8px 0", fontWeight: "600", color: "var(--text-main)" }}>Backend URL</td>
                        <td style={{ padding: "8px 0", textAlign: "right" }}>http://127.0.0.1:8000/api</td>
                      </tr>
                      <tr>
                        <td style={{ padding: "8px 0", fontWeight: "600", color: "var(--text-main)" }}>Client Version</td>
                        <td style={{ padding: "8px 0", textAlign: "right" }}>1.0.0-Premium</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* CREATE MODAL DRAWER OVERLAY */}
      {isCreateModalOpen && (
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
              maxWidth: "800px",
              background: "var(--bg-sidebar)",
              border: "1px solid var(--border-color)",
              borderRadius: "var(--radius-lg)",
              overflow: "hidden"
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "20px 24px",
                borderBottom: "1px solid var(--border-color)"
              }}
            >
              <h3 style={{ fontSize: "1.15rem", fontWeight: "700", color: "var(--text-main)", margin: 0 }}>
                Issue Premium Account Card
              </h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="btn-secondary"
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  width: "30px",
                  height: "30px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--text-muted)"
                }}
              >
                ✕
              </button>
            </div>
            <div style={{ padding: "24px" }}>
              <AccountForm 
                token={token}
                onSuccess={() => {
                  triggerAccountsRefresh();
                  setIsCreateModalOpen(false);
                }} 
                onClose={() => setIsCreateModalOpen(false)}
              />
            </div>
          </div>
        </div>
      )}

      {/* UPDATE MODAL DRAWER */}
      {editingAccount && (
        <UpdateAccount 
          account={editingAccount}
          token={token}
          onClose={() => setEditingAccount(null)}
          onSuccess={triggerAccountsRefresh}
        />
      )}

      {/* Global CSS adjustments */}
      <style>{`
        .main-panel {
          transition: margin-left 0.3s ease, width 0.3s ease;
        }
        @media (max-width: 992px) {
          .main-panel {
            margin-left: 0 !important;
            width: 100% !important;
          }
          .chart-card-row {
            grid-template-columns: 1fr !important;
          }
          .analytics-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}

export default Dashboard;