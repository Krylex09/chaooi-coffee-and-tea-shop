import '../styles/pages/not-found.css';

export default function NotFoundPage({ onGoHome }) {
  return (
    <main className="not-found-page" aria-labelledby="not-found-title">
      <div className="not-found-inner">
        <div className="not-found-code" aria-hidden="true">404</div>
        <h1 id="not-found-title" className="not-found-heading">
          THIS PAGE IS MISSING
        </h1>
        <p className="not-found-desc">
          Looks like the page you&apos;re looking for has wandered off.
          <br />
          Let&apos;s get you back to something better.
        </p>
        <a
          href="/"
          className="not-found-cta"
          onClick={(e) => {
            if (onGoHome) {
              e.preventDefault();
              onGoHome();
            }
          }}
        >
          BACK TO HOMEPAGE
        </a>
      </div>
    </main>
  );
}