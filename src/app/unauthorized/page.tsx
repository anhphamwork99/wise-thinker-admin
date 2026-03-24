import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <main className="sign-page">
      <section className="sign-card">
        <p className="eyebrow">Control Plane Access</p>
        <h1 className="page-title">Unauthorized</h1>
        <p className="page-subtitle">
          Your account is signed in, but it does not have a platform role for the
          admin control plane.
        </p>
        <div className="button-row">
          <Link className="button secondary" href="/sign-in">
            Switch Account
          </Link>
          <Link className="button" href="/overview">
            Retry
          </Link>
        </div>
      </section>
    </main>
  );
}
