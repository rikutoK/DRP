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
  photos: string[]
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
      FOREIGN KEY (listing_id) REFERENCES listings(id)
    )`
  await connection.query(sql)
}

const REVIEWS_PER_PAGE = 12

export async function getReviewsForListing(listing: number, page: number): Promise<ReviewType[]> {
  await createReviewsTableIfNotExists()
  const sql = `
    SELECT * FROM reviews
    WHERE listing_id = ${listing}
    ORDER BY date DESC
    LIMIT 8
    OFFSET ${(page - 1) * REVIEWS_PER_PAGE}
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
  const { listing_id, author, title, text, rating, date, photos } = review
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
}
