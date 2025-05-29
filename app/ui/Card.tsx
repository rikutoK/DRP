import React from "react"

interface CardProps {
  title?: string
  children: React.ReactNode
}

const Card: React.FC<CardProps> = ({ title, children }) => {
  return (
    <div
      style={{
        border: "1px solid #ccc",
        borderRadius: "4px",
        padding: "2rem",
        marginBottom: "1rem",
        background: "#fff",
        color: "#333",
      }}
    >
      {title && <h3 style={{ marginBottom: "0.5rem" }}>{title}</h3>}
      {children}
    </div>
  )
}

export default Card
