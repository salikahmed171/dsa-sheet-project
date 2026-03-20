import { Link } from "react-router-dom";

function AuthLayout({ title, subtitle, children, footerText, footerLink, footerLinkLabel }) {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">{title}</h1>
        <p className="auth-subtitle">{subtitle}</p>

        {children}

        <p className="auth-footer">
          {footerText} <Link to={footerLink}>{footerLinkLabel}</Link>
        </p>
      </div>
    </div>
  );
}

export default AuthLayout;
