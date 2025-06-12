"use server"

/**
 * Create-Read-Update-Delete (CRUD) actions for todo tasks
 * @packageDocumentation
 */
import connection from "./db"
import { createReviewsTableIfNotExists } from "./reviews"

/**
 * Create a Tasks table if it doesn't exist
 */
export const createListingsTableIfNotExists = async () => {
  const sql = `CREATE TABLE IF NOT EXISTS listings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        host_id INT NOT NULL,
        street VARCHAR(255) NOT NULL,
        city VARCHAR(100) NOT NULL,
        postcode VARCHAR(20) NOT NULL,
        country VARCHAR(100) NOT NULL,
        latitude DECIMAL(9, 6) NOT NULL,
        longitude DECIMAL(9, 6) NOT NULL,
        description TEXT NOT NULL,
        size DECIMAL(10, 2) NOT NULL,
        price DECIMAL(10, 2) NOT NULL,
        start_date DATETIME NOT NULL,
        end_date DATETIME NOT NULL,
        photos TEXT NOT NULL,
        prohibited_items TEXT,
        seller_bio TEXT
    )`
  await connection.query(sql)
}

export const createBookingsTableIfNotExists = async () => {
  await createListingsTableIfNotExists()
  const sql = `
    CREATE TABLE IF NOT EXISTS bookings (
      id           INT AUTO_INCREMENT PRIMARY KEY,
      listing_id   INT      NOT NULL UNIQUE,
      renter_name  VARCHAR(100) NOT NULL,
      requested_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      start        DATETIME,
      end          DATETIME,
      items        TEXT,
      stored_items TEXT,
      host_notes   TEXT,
      status       ENUM('pending','accepted','rejected') NOT NULL DEFAULT 'pending',
      FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE
    )`
  await connection.query(sql)
}

/**
 * Update status of a todo task
 * @param checked Task completion status
 * @param id Task id
 */
// export const toggleCheckbox = async (checked: boolean, id: number) => {
//   const query = `UPDATE \`tasks\` SET \`completed\` = ${checked ? "TRUE" : "FALSE"} WHERE \`id\` = ? AND \`uid\` = ?;`
//   await connection.execute(query, [id, session.user.email])

//   // force a reload of the page since the data has only been changed on the server
//   revalidatePath("/")
// }

/**
 * Return the list of tasks associated with the authenticated user
 * @param session Current SSO session
 */
// export const getTasks = async (): Promise<Task[]> => {
//   createTableIfNotExists()
//   const [res] = await connection.query("SELECT * FROM `tasks` WHERE `uid` = ?;", [session.user.email])

//   return res as Task[]
// }
