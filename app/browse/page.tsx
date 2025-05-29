import Card from '../ui/Card';
import { type Listing, getListings } from '@/lib/data'

export const dynamic = 'force-dynamic'

export default async function Page() {
    const data: Listing[] = await getListings();
    console.log(data); // Log the fetched data for debugging

    return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Left Navigation Bar */}
      <nav style={{ width: '500px', background: '#eee', padding: '1rem', overflowY: 'auto', height: '100vh' }}>
        {data.map(listing => (
          <Card key={listing.id} title={listing.title}>
            <p>Status: {listing.description}</p>
          </Card>
        ))}
      </nav>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '1rem' }}>
        <h1>Welcome to the Browse Page</h1>
        <p>This is a simple layout with a left navigation bar and main content area.</p>
      </main>
    </div>
  );
}
