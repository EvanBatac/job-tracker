import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main className="not-found-page">
      <div className="not-found-orbit" aria-hidden="true" />
      <Link className="not-found-brand" to="/">
        <span>J</span>
        <strong>job<span>tracker</span></strong>
      </Link>
      <section className="not-found-content">
        <p className="eyebrow">A little off track</p>
        <div className="not-found-code">404</div>
        <h1>We couldn’t find that page.</h1>
        <p>The page may have moved, or the link might be out of date.</p>
        <Link className="not-found-button" to="/">Back to home <span aria-hidden="true">→</span></Link>
      </section>
    </main>
  );
}
