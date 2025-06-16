export const sortOptions = [
  { key: "price", label: "Lowest Price" },
  { key: "size", label: "Lowest Size" },
  { key: "avg_rating", label: "Highest Rating" },
] as const

export type SortOption = (typeof sortOptions)[number]["key"]
