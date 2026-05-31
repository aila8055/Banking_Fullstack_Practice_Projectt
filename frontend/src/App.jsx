import { useState, useEffect } from "react";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "dark");
  const [activeAccount, setActiveAccount] = useState(null);
  const [accountsRefreshTrigger, setAccountsRefreshTrigger] = useState(0);

  // Sync theme with HTML attribute
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken("");
    setActiveAccount(null);
  };

  const handleLoginSuccess = (newToken) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  };

  const triggerAccountsRefresh = () => {
    setAccountsRefreshTrigger(prev => prev + 1);
  };

  const toggleTheme = () => {
    setTheme(prev => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <div style={{ minHeight: "100vh" }}>
      {token ? (
        <Dashboard
          token={token}
          onLogout={handleLogout}
          theme={theme}
          onToggleTheme={toggleTheme}
          activeAccount={activeAccount}
          setActiveAccount={setActiveAccount}
          accountsRefreshTrigger={accountsRefreshTrigger}
          triggerAccountsRefresh={triggerAccountsRefresh}
        />
      ) : (
        <Login onLoginSuccess={handleLoginSuccess} />
      )}
    </div>
  );
}

export default App;