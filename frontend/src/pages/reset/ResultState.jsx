// Icon, heading and message shown instead of a form (link sent, link expired, password changed).
export default function ResultState({ icon: Icon, tone, title, children }) {
  return (
    <div className="reset-state">
      <span className={`reset-state-icon tone-${tone}`} aria-hidden><Icon size={26} /></span>
      <h1 className="signin-title">{title}</h1>
      {children}
    </div>
  )
}
