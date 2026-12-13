
function Navbar({
  navigation,
  activeTab,
  token,
  onNavigate,
  onLogout,
  onOpenAuth,
}) {
  return (
    <header className="navbar">
      <button className="brand" onClick={() => onNavigate("events")}>
        <span className="brand-symbol">e.</span>
        <span>evently</span>
      </button>

      <nav className="nav-links">
        {navigation.map((item) => (
          <button
            key={item.id}
            className={
              activeTab === item.id ? "nav-link active" : "nav-link"
            }
            onClick={() => onNavigate(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="nav-actions">
        {token ? (
          <>
            <span className="user-status">
              <span className="status-dot"></span>
              Signed in
            </span>
            <button className="button button-outline" onClick={onLogout}>
              Log out
            </button>
          </>
        ) : (
          <>
            <button
              className="button button-text"
              onClick={() => onOpenAuth("login")}
            >
              Log in
            </button>
            <button
              className="button button-primary nav-signup"
              onClick={() => onOpenAuth("register")}
            >
              Get started <span>↗</span>
            </button>
          </>
        )}
      </div>
    </header>
  );
}

export default Navbar;
