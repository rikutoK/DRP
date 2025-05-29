import { type Listing, getListings } from "@/lib/data"
import Card from "../ui/Card"
import Link from "next/link"

export const dynamic = "force-dynamic"

export default async function Page() {
  const data: Listing[] = await getListings()

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* Left Navigation Bar */}
      <nav
        style={{
          width: "500px",
          background: "#eee",
          padding: "1rem",
          overflowY: "auto",
          height: "100vh",
        }}
      >
        {data.map((listing) => (
          <Link
            key={listing.id}
            href={`/browse/${listing.id}`}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <Card title={listing.title}>
              <p>{listing.description}</p>
              <p>
                <strong>Available:</strong> {listing.startDate} to{" "}
                {listing.endDate}
              </p>
              <p>
                <strong>Price:</strong> £{listing.price}
              </p>
              <p>
                <strong>Size:</strong> {listing.size} sqft
              </p>
            </Card>
          </Link>
        ))}
      </nav>

      {/* Main Content */}
      <main style={{ flex: 1, padding: "1rem" }}>
        <h1>Map of locations</h1>
        <p>goes here</p>
      </main>
    </div>
  )
}
