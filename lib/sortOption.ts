export const sortOptions = [
  "price",
  "size",
  // "rating",
] as const

export type SortOption = (typeof sortOptions)[number]
