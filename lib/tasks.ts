"use server"

/**
 * Create-Read-Update-Delete (CRUD) actions for todo tasks
 * @packageDocumentation
 */
import connection from "./db"

/**
 * Create a Tasks table if it doesn't exist
 */
const createTableIfNotExists = async () => {
  const sql =
    "CREATE TABLE IF NOT EXISTS `tasks` (`id` INT(11) AUTO_INCREMENT, `task` TEXT, `file` TEXT, `completed` BOOLEAN DEFAULT FALSE, `uid` TEXT, PRIMARY KEY (`id`))"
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
