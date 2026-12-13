import { Link } from "@/i18n/routing";

export default function NotFound() {
  return (
    <section className="container" style={{ paddingBlock: "180px 120px", textAlign: "center" }}>
      <h1 style={{ color: "var(--c-ink)" }}>404</h1>
      <p>
        <Link href="/">WAPTCO</Link>
      </p>
    </section>
  );
}
