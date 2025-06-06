import { formatDate } from "@/lib/formatters"

import connection from "./db"

import { ResultSetHeader } from "mysql2"

export type ReviewType = {
  /** The id of the review */
  id: number
  /** The id of the listing being reviewed */
  listing_id: number
  /** The author of the review */
  author: string
  /** The actual text of the review */
  title: string
  /** The actual text of the review */
  text?: string
  /** The rating of the review, from 1 to 5 */
  rating: number
  /** The date of the review */
  date: string
  /** Photos of the review if applicable */
  photos: string[],
  /** The number of likes the review has received */
  likes: number
}

export type ReviewStatsType = {
  totalReviews: number
  averageRating: string
  ratingCounts: number[]
}

const createReviewsTableIfNotExists = async () => {
  const sql = `CREATE TABLE IF NOT EXISTS reviews (
      id INT AUTO_INCREMENT PRIMARY KEY,
      listing_id INT NOT NULL,
      author VARCHAR(64) NOT NULL,
      title VARCHAR(64) NOT NULL,
      text TEXT,
      rating INT CHECK (rating BETWEEN 1 AND 5) NOT NULL,
      date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      photos TEXT,
      likes INT DEFAULT 0,
      FOREIGN KEY (listing_id) REFERENCES listings(id)
    )`
  await connection.query(sql)
}

const REVIEWS_PER_PAGE = 12

// TODO: Implement pagination
export async function getReviewsForListing(listing: number, page: number): Promise<ReviewType[]> {
  await createReviewsTableIfNotExists()
  const sql = `
    SELECT * FROM reviews
    WHERE listing_id = ${listing}
    ORDER BY likes DESC, date DESC
    -- LIMIT ${REVIEWS_PER_PAGE}
    -- OFFSET ${(page - 1) * REVIEWS_PER_PAGE}
  `
  const [rows] = await connection.query(sql)
  return (rows as any[]).map(row => ({
    ...row,
    date: formatDate(row.date),
    photos: row.photos ? (JSON.parse(row.photos) as string[]) : [],
  }))
}

export async function insertReviewForListing(review: Omit<ReviewType, "id">): Promise<ReviewType> {
  console.log("Adding review:", review)
  const { listing_id, author, title, text, rating, date, photos, likes } = review
  await createReviewsTableIfNotExists()
  const [result] = await connection.query<ResultSetHeader>(
    "INSERT INTO reviews (listing_id, author, title, text, rating, date, photos) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [listing_id, author, title, text, rating, date, JSON.stringify(photos)],
  )
  const insertId = result.insertId
  return {
    id: insertId,
    listing_id,
    author,
    title,
    text,
    rating,
    date,
    photos,
    likes,
  }
}

export async function getReviewStatsForListing(listing: number): Promise<ReviewStatsType> {
  await createReviewsTableIfNotExists()
  const sql1 = `
    (SELECT 'count' AS rating, COUNT(id) as number FROM reviews WHERE listing_id = ${listing})
    UNION ALL
    (SELECT 'avg' AS rating, AVG(rating) as number FROM reviews WHERE listing_id = ${listing})
  `
  const sql2 = `
    SELECT rating, COUNT(id) AS number FROM reviews WHERE listing_id = ${listing} GROUP BY rating ORDER BY rating DESC
  `
  const [rows1] = await connection.query<any[]>(sql1)
  const [rows2] = await connection.query<any[]>(sql2)
  let ratingCounts: number[] = Array(5).fill(0)
  rows2.forEach(row => {
    const ratingIndex = row.rating - 1 // Convert 1-5 rating to 0-4 index
    if (ratingIndex >= 0 && ratingIndex < 5) {
      ratingCounts[5 - ratingIndex - 1] = row.number
    }
  })
  return {
    totalReviews: Math.floor(rows1[0].number),
    averageRating: Number(rows1[1].number).toFixed(1),
    ratingCounts: ratingCounts,
  }
}

export async function likeReview(reviewId: number, dislike = false): Promise<boolean> {
  const sql = `UPDATE reviews SET likes = likes ${dislike ? "-" : "+"} 1 WHERE id = ?`
  const [result] = await connection.query<ResultSetHeader>(sql, [reviewId])
  if (result.affectedRows > 0) {
    return true
  } else {
    console.error(`Failed to like review with id ${reviewId}`)
    return false
  }
}

export async function createReviewExamples() {
  await createReviewsTableIfNotExists()
  await connection.query(`
    INSERT INTO reviews (id, listing_id, author, title, text, rating, date, photos) VALUES (1, 1, 'Alice', 'Great Service', 'The staff were really helpful and the facility was spotless.', 5, '2025-05-01 14:30:00', '["/api/uploads/1749041897947-qtr_test_img.jpg", "/api/uploads/1749041897993-imp-130820-campus1-lib-008_136473_001 (1).jpg"]');
  `)
  await connection.query(`
    INSERT INTO reviews (id, listing_id, author, title, text, rating, date, photos) VALUES (2, 1, 'Bob', 'Decent Experience', 'Had no major issues. The location is a bit far though.', 4, '2025-05-03 10:15:00', '["/api/uploads/1749041897993-imp-130820-campus1-lib-008_136473_001 (1).jpg"]');
  `)
  await connection.query(`
    INSERT INTO reviews (id, listing_id, author, title, text, rating, date, photos) VALUES (3, 1, 'Clara', 'Could be better', 'The unit was clean, but accessing it after hours was inconvenient.', 3, '2025-05-04 09:50:00', '');
  `)
  await connection.query(`
    INSERT INTO reviews (id, listing_id, author, title, text, rating, date, photos) VALUES (4, 1, 'David', 'Very Satisfied', 'Easy to book and good security. Highly recommend.', 5, '2025-05-05 17:45:00', '');
  `)
  await connection.query(`
    INSERT INTO reviews (id, listing_id, author, title, text, rating, date, photos) VALUES (5, 1, 'Emma', 'Too Expensive', 'The service is okay, but I feel the price is too high for what you get.', 2, '2025-05-06 12:05:00', '');
  `)
  await connection.query(`
    INSERT INTO reviews (id, listing_id, author, title, text, rating, date, photos) VALUES (6, 2, 'Frank', 'Convenient and Clean', 'Storage was easy to access and very clean. Staff was friendly too.', 5, '2025-05-07 11:20:00', '');
  `)
  await connection.query(`
    INSERT INTO reviews (id, listing_id, author, title, text, rating, date, photos) VALUES (7, 2, 'Grace', 'Average Storage', 'Nothing special. It did the job but nothing stood out.', 3, '2025-05-08 16:40:00', '');
  `)
  await connection.query(`
    INSERT INTO reviews (id, listing_id, author, title, text, rating, date, photos) VALUES (8, 1, 'Hannah', 'Super Secure', 'Felt confident leaving my stuff here. Great security system.', 5, '2025-05-09 09:30:00', '');
  `)
  await connection.query(`
    INSERT INTO reviews (id, listing_id, author, title, text, rating, date, photos) VALUES (9, 1, 'Ian', 'Just Okay', 'Not bad, but the lighting inside could be better.', 3, '2025-05-09 15:10:00', '');
  `)
  await connection.query(`
    INSERT INTO reviews (id, listing_id, author, title, text, rating, date, photos) VALUES (10, 1, 'Julia', 'Helpful Staff', 'I wasn’t sure how much space I needed but they helped me figure it out.', 4, '2025-05-10 10:00:00', '');
  `)
  await connection.query(`
    INSERT INTO reviews (id, listing_id, author, title, text, rating, date, photos) VALUES (11, 1, 'Kyle', 'Bad Experience', 'There was a leak in my unit. Really disappointing.', 1, '2025-05-11 08:45:00', '');
  `)
  await connection.query(`
    INSERT INTO reviews (id, listing_id, author, title, text, rating, date, photos) VALUES (12, 1, 'Lara', 'Easy Access', '24/7 access made everything super convenient for me.', 5, '2025-05-11 18:25:00', '["/api/uploads/1749041897947-qtr_test_img.jpg", "/api/uploads/1749041897993-imp-130820-campus1-lib-008_136473_001 (1).jpg"]');
  `)
  await connection.query(`
    INSERT INTO reviews (id, listing_id, author, title, text, rating, date, photos) VALUES (13, 1, 'Mark', 'Clean but Noisy', 'Unit was clean, but I could hear a lot of noise from nearby traffic.', 3, '2025-05-12 13:35:00', '');
  `)
  await connection.query(`
    INSERT INTO reviews (id, listing_id, author, title, text, rating, date, photos) VALUES (14, 1, 'Nina', 'Great Value', 'Affordable and secure. Will use again if needed.', 5, '2025-05-12 19:50:00', '');
  `)
  await connection.query(`
    INSERT INTO reviews (id, listing_id, author, title, text, rating, date, photos) VALUES (15, 1, 'Oscar', 'Did the Job', 'Nothing fancy but got the job done. Good enough.', 4, '2025-05-13 11:05:00', '');
  `)
  await connection.query(`
    INSERT INTO reviews (id, listing_id, author, title, text, rating, date, photos) VALUES (16, 1, 'Paula', 'Too Small', 'The space looked bigger online. Wish I had gone to see it first.', 2, '2025-05-13 16:30:00', '');
  `)
  await connection.query(`
    INSERT INTO reviews (id, listing_id, author, title, text, rating, date, photos) VALUES (17, 1, 'Quinn', 'Perfect for My Needs', 'Exactly what I needed during my move. No complaints.', 5, '2025-05-14 10:45:00', '');
  `)
}
