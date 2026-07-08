export function AppShell({ header, footer, children }) {
  return (
    <div className="app-shell-frame">
      {header}
      <main className="app-shell-main">{children}</main>
      {footer}
    </div>
  )
}