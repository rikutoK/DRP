import styles from "./page.module.css"

const Home = async () => {
  return (
    <main className={styles.main}>
      <h1> Hello World! FINALLY CI/CD WORKS </h1>
    </main>
  )
}

export const dynamic = "force-dynamic"
export default Home
