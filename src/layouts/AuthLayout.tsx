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
      <div className="auth__aside" aria-hidden="true">
        <div className="auth__quote">
          <p>Text · Image · Video</p>
          <h2>One score for news credibility</h2>
          <span>Master’s thesis prototype — AITU</span>
        </div>
      </div>
    </div>
  )
}
