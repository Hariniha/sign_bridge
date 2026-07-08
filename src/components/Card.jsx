import './card.css'

export function Card({ title, description, children }) {
  return (
    <article className="card">
      <header className="card__header">
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </header>
      <div className="card__body">{children}</div>
    </article>
  )
}