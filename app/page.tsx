import Link from "next/link"

export default function HomePage() {
  return (
    <main style={{ fontFamily: "sans-serif", lineHeight: 1.5 }}>
      {/* Hero section */}
      <section
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "4rem 2rem",
        }}
      >
        {/* Left: Text */}
        <div style={{ flex: 1, maxWidth: "55%" }}>
          <h1 style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>Student storage made simple.</h1>
          <p style={{ color: "#555", marginBottom: "2rem" }}>
            Tired of dragging your stuff back home every term? Whether it’s textbooks, bikes, or suitcases, StorageCo
            connects you with nearby students who’ve got the extra room.
          </p>
          <h1 style={{ marginBottom: "2rem" }}>Got space? Make money</h1>
          <div style={{ display: "inline-flex", gap: "1rem" }}>
            <Link href="/browse">
              <button style={{ padding: "0.75rem 1.5rem" }}>I need storage</button>
            </Link>
            <Link href="/host">
              <button style={{ padding: "0.75rem 1.5rem" }}>I’ve got space</button>
            </Link>
          </div>
        </div>

        {/* Right: Image Placeholder */}
        <div
          style={{
            flex: 1,
            maxWidth: "35%",
            height: 300,
            background: "#ddd",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#666",
            fontSize: "1rem",
          }}
        >
          Image placeholder
        </div>
      </section>

      {/* Reviews */}
      <section style={{ padding: "2rem", background: "#f9f9f9" }}>
        <h2 style={{ textAlign: "center", marginBottom: "2rem" }}>Reviews</h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "1.5rem",
          }}
        >
          {" "}
          {/* TODO: Get these names from the review DB table */}
          {["name1", "name2", "name3", "name4"].map((name, i) => (
            <div
              key={i}
              style={{
                border: "1px solid #ddd",
                borderRadius: 8,
                padding: "1rem",
                background: "#fff",
              }}
            >
              review
            </div>
          ))}
        </div>
      </section>

      {/* Nationwide */}
      <section style={{ padding: "2rem", textAlign: "center" }}>
        <h3>Used by uni students nationwide.</h3>
        <p style={{ maxWidth: 600, margin: "1rem auto", color: "#555" }}>map here</p>
        <div style={{ display: "inline-flex", gap: "1rem", marginTop: "1rem" }}>
          <Link href="/browse">
            <button style={{ padding: "0.75rem 1.5rem" }}>I need storage</button>
          </Link>
          <Link href="/hosts">
            <button style={{ padding: "0.75rem 1.5rem" }}>I’ve got space</button>
          </Link>
        </div>
      </section>

      {/* Footer TODO: Get links to work */}
      <footer
        style={{
          padding: "2rem",
          textAlign: "center",
          fontSize: "0.8rem",
          color: "#777",
        }}
      >
        <div style={{ display: "flex", justifyContent: "center", gap: "2rem" }}>
          <Link href="/about">About</Link>
          <Link href="/reviews">Reviews</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/privacy">Privacy policy</Link>
        </div>
      </footer>
    </main>
  )
}
