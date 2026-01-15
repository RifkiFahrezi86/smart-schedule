// app/login/page.tsx
import { loginUser } from "@/app/lib/actions";

export default function LoginPage() {
  return (
    <div className="login-container">
      <div className="login-box">
        <div className="login-header">
          <span className="login-icon">📚</span>
          <h1>Smart Schedule</h1>
          <p>Manage your study time efficiently</p>
        </div>

        <form action={loginUser} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="admin@test.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="btn-login">
            Login
          </button>
        </form>

        <div className="login-footer">
          <p>Default credentials:</p>
          <p><strong>admin@test.com</strong> / <strong>admin123</strong></p>
        </div>
      </div>
    </div>
  );
}