import { Menu, Sun, Moon, Search, Plus, Bell } from "lucide-react";

function Navbar({ 
  theme, 
  onToggleTheme, 
  isMobileOpen, 
  setIsMobileOpen, 
  searchQuery, 
  setSearchQuery, 
  onCreateAccountClick,
  accountsCount,
  totalBalance
}) {
  return (
    <header
      className="glass-card"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "16px 24px",
        borderRadius: "var(--radius-md)",
        background: "var(--bg-sidebar)",
        border: "1px solid var(--border-color)",
        marginBottom: "24px",
        height: "70px",
        position: "sticky",
        top: "16px",
        zIndex: 30,
        boxShadow: "0 4px 20px -10px rgba(0,0,0,0.05)"
      }}
    >
      {/* Left side: Hamburger (mobile) + Search Bar */}
      <div style={{ display: "flex", alignItems: "center", gap: "16px", flexGrow: 1 }}>
        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          style={{
            display: "none",
            alignItems: "center",
            justifyContent: "center",
            width: "38px",
            height: "38px",
            borderRadius: "var(--radius-md)",
            border: "1px solid var(--border-color)",
            backgroundColor: "transparent",
            color: "var(--text-main)",
            cursor: "pointer",
          }}
          className="mobile-menu-toggle"
        >
          <Menu size={20} />
        </button>

        {/* Global Search box */}
        <div style={{ position: "relative", width: "100%", maxWidth: "320px" }}>
          <input
            type="text"
            placeholder="Search accounts or transactions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="form-input"
            style={{
              paddingLeft: "40px",
              paddingRight: "16px",
              height: "38px",
              fontSize: "0.85rem",
              background: "rgba(100, 116, 139, 0.05)",
            }}
          />
          <Search
            size={16}
            style={{
              position: "absolute",
              left: "14px",
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--text-muted)",
              pointerEvents: "none",
            }}
          />
        </div>
      </div>

      {/* Right side: Stats indicators & Actions */}
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        
        {/* Simple Balance Summary Badge - Hidden on small screen */}
        <div 
          className="nav-stats-badge"
          style={{ 
            display: "flex", 
            flexDirection: "column", 
            alignItems: "flex-end", 
            borderRight: "1px solid var(--border-color)",
            paddingRight: "16px" 
          }}
        >
          <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: "600", textTransform: "uppercase" }}>
            Aggregate Balance
          </span>
          <span style={{ fontSize: "0.95rem", fontWeight: "700", color: "var(--success)" }}>
            ${totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>

        {/* Dark Mode Toggle */}
        <button
          onClick={onToggleTheme}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "38px",
            height: "38px",
            borderRadius: "50%",
            border: "1px solid var(--border-color)",
            backgroundColor: "transparent",
            color: "var(--text-main)",
            cursor: "pointer",
            transition: "all 0.2s ease",
          }}
          title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notifications Icon (Sleek Dummy Action) */}
        <button
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "38px",
            height: "38px",
            borderRadius: "50%",
            border: "1px solid var(--border-color)",
            backgroundColor: "transparent",
            color: "var(--text-main)",
            cursor: "pointer",
            position: "relative"
          }}
        >
          <Bell size={18} />
          {accountsCount > 0 && (
            <span
              style={{
                position: "absolute",
                top: "2px",
                right: "2px",
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                backgroundColor: "var(--primary)",
              }}
            />
          )}
        </button>

        {/* Create Account Action Trigger */}
        <button
          onClick={onCreateAccountClick}
          className="btn btn-primary"
          style={{
            height: "38px",
            padding: "0 16px",
            fontSize: "0.85rem",
            borderRadius: "var(--radius-md)",
          }}
        >
          <Plus size={16} />
          <span className="nav-btn-text">New Account</span>
        </button>
      </div>

      <style>{`
        @media (max-width: 992px) {
          .mobile-menu-toggle {
            display: flex !important;
          }
        }
        @media (max-width: 768px) {
          .nav-stats-badge {
            display: none !important;
          }
          .nav-btn-text {
            display: none !important;
          }
          .btn-primary {
            padding: 10px !important;
            border-radius: 50% !important;
            width: 38px !important;
            height: 38px !important;
          }
        }
      `}</style>
    </header>
  );
}

export default Navbar;
