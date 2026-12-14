import type { ReactNode } from 'react'

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth">
      <div className="auth__panel">
        <div className="brand brand--dark">
          <span className="brand__logo" aria-hidden="true">
            N
          </span>
          <span className="brand__name">NewsCheck</span>
        </div>
        <h1 className="auth__title">Sign in</h1>
        <p className="muted">Assess the credibility of news by text, image and video.</p>
        {children}
      </div>
      <p className="auth__footer">Master’s thesis prototype · Astana IT University</p>
    </div>
  )
}