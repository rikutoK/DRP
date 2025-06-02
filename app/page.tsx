import Footer from "./ui/Footer"
import StartButtons from "./ui/StartButtons"

export default function HomePage() {
  return (
    <main>
      {/* Hero section */}
      <section className="flex mx-24 mt-24">
        {/* Left: Text */}
        <div className="flex-1 max-w-3xl *:mb-8">
          <h1 className="text-5xl">Student storage made simple.</h1>
          <p className="text-lg">
            Tired of dragging your stuff back home every term? Whether it’s textbooks, bikes, or suitcases,
            <span className="font-bold"> uStore </span>
            connects you with nearby students who’ve got the extra room.
          </p>
          <h2 className="text-3xl">Got space? Make money</h2>
          <StartButtons />
        </div>

        {/* Right: Image Placeholder */}
        <div className="flex flex-auto items-center justify-center text-base">Image placeholder</div>
      </section>
      <div className="divider" />

      {/* Reviews */}
      <section className="mx-24 mb-8">
        <h2 className="text-5xl mb-8">Reviews</h2>
        <div className="grid grid-cols-3 gap-10">
          {" "}
          {/* TODO: Get these names from the review DB table */}
          {["Gary", "Julia", "Rohan"].map((name, i) => (
            <div key={i} className="p-4 border rounded-lg">
              <span className="text-2xl">{name}</span>
            </div>
          ))}
        </div>
      </section>
      <div className="divider" />
      {/* Nationwide */}
      <section className="text-center *:mb-6">
        <h3>Used by uni students nationwide.</h3>
        <p> Map goes here </p>
        {/* Map here */}
        <StartButtons />
      </section>
      <Footer />
    </main>
  )
}
