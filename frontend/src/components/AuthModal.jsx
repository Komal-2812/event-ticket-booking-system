
function AuthModal({
  authMode,
  name,
  email,
  password,
  loading,
  message,
  onNameChange,
  onEmailChange,
  onPasswordChange,
  onSubmit,
  onOpenAuth,
  onClose,
}) {
  if (!authMode) return null;

  const isRegister = authMode === "register";

  return (
    <section className="auth-page">
      <div className="auth-decoration">
        <span className="decoration-circle circle-one"></span>
        <span className="decoration-circle circle-two"></span>

        <div className="auth-decoration-content">
          <span className="eyebrow light-eyebrow">MAKE IT MEMORABLE</span>
          <h2>Good things happen when we get together.</h2>
          <p>Discover experiences worth looking forward to.</p>
        </div>
      </div>

      <div className="auth-panel">
        <div className="auth-card">
          <span className="auth-kicker">
            {isRegister ? "JOIN EVENTLY" : "WELCOME BACK"}
          </span>

          <h1>
            {isRegister ? "Create your account" : "Good to see you."}
          </h1>

          <p className="auth-description">
            {isRegister
              ? "Your next favourite experience is just around the corner."
              : "Log in to discover events and manage your tickets."}
          </p>

          {message && <div className="notice">{message}</div>}

          <form onSubmit={onSubmit}>
            {isRegister && (
              <label>
                Full name
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => onNameChange(e.target.value)}
                  minLength="2"
                  maxLength="100"
                  required
                />
              </label>
            )}

            <label>
              Email address
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => onEmailChange(e.target.value)}
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => onPasswordChange(e.target.value)}
                minLength="8"
                maxLength="128"
                required
              />
            </label>

            <button
              className="button button-primary auth-submit"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : isRegister
                  ? "Create account"
                  : "Log in"}
              <span>↗</span>
            </button>
          </form>

          <p className="auth-switch">
            {isRegister
              ? "Already have an account?"
              : "New to Evently?"}
            <button
              className="inline-link"
              onClick={() => onOpenAuth(isRegister ? "login" : "register")}
            >
              {isRegister ? "Log in" : "Create account"}
            </button>
          </p>

          <button className="back-link" onClick={onClose}>
            ← Back to discover
          </button>
        </div>
      </div>
    </section>
  );
}

export default AuthModal;
