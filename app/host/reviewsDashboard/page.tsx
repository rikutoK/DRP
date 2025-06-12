import Review from "@/app/ui/reviews/Review"

export const dynamic = "force-dynamic"

export default async function myReviews() {
  return (
    // Wrap everything in a flex column that fills the parent height
    <div className="flex flex-col min-h-full">
      {/* 
        main will grow to take available space, and
        pb-40 gives extra room so content never scrolls under the footer 
      */}
      <main className="flex-grow pb-40">
        <section className="flex mx-24 mt-24">
          <div className="flex-1 max-w-3xl *:mb-8">
            <h1 className="text-5xl">My Reviews</h1>
          </div>
        </section>

        {/* Reviews */}
        <section className="mx-24 mb-8">
          <div className="flex flex-wrap flex-row w-full gap-6">
            {["Gary", "Julia", "Rohan", "Steve", "John"].map((name, i) => (
              <Review
                id={i}
                author={name}
                title="Great service! Highly recommend."
                text="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Pellentesque quis elit odio. Proin imperdiet eget enim sed rhoncus. Suspendisse tincidunt faucibus lacus ultrices interdum. Nunc vitae consequat nibh. Etiam nisi lacus, cursus in leo nec, vehicula varius tellus. Etiam convallis arcu ut risus posuere, ullamcorper auctor arcu auctor. Nunc non placerat massa. Donec vitae maximus neque, quis laoreet neque. Cras convallis tellus et nisi blandit, dictum blandit quam aliquam. Vivamus cursus varius lacus, hendrerit sodales mi aliquam et. Fusce maximus consequat turpis. Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae; Aliquam fermentum gravida enim, consequat pellentesque velit aliquet eu."
                rating={5 - i}
                date={new Date(Date.now() - (i + 1) * 24 * 60 * 60 * 1000).toLocaleDateString()}
                key={i}
                photos={[]}
                likes={0}
              />
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
