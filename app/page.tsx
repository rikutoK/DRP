import StartButtons from "./ui/StartButtons"
import Review from "./ui/reviews/Review"

import Image from "next/image"

export default function HomePage() {
  return (
    <main>
      {/* Hero section */}
      <section className="flex mx-24 mt-24">
        {/* Left: Text */}
        <div className="flex-1/2 max-w-3xl *:mb-8">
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
        <div className="mb-4 flex flex-1/2 items-center justify-center text-base">
          <Image className="rounded-2xl" src="/home.jpg" alt="A uStore user" width={600} height={360} />
        </div>
      </section>
      <div className="divider" />

      {/* Reviews */}
      <section className="mx-24 mb-8">
        <h2 className="text-5xl mb-8">Reviews</h2>
        <div className="flex flex-wrap flex-row w-full gap-6">
          {" "}
          {/* TODO: Get these names from the review DB table */}
          {["Gary", "Julia", "Rohan"].map((name, i) => (
            <Review
              id={i}
              author={name}
              title="Great service! Highly recommend."
              text="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Pellentesque quis elit odio. Proin imperdiet eget enim sed rhoncus. Suspendisse tincidunt faucibus lacus ultrices interdum. Nunc vitae consequat nibh. Etiam nisi lacus, cursus in leo nec, vehicula varius tellus. Etiam convallis arcu ut risus posuere, ullamcorper auctor arcu auctor. Nunc non placerat massa. Donec vitae maximus neque, quis laoreet neque. Cras convallis tellus et nisi blandit, dictum blandit quam aliquam. Vivamus cursus varius lacus, hendrerit sodales mi aliquam et. Fusce maximus consequat turpis. Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae; Aliquam fermentum gravida enim, consequat pellentesque velit aliquet eu. "
              rating={5 - i}
              date={new Date(Date.now() - (i + 1) * 24 * 60 * 60 * 1000).toLocaleDateString()}
              key={i}
              photos={[]}
              likes={0}
            />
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
    </main>
  )
}
