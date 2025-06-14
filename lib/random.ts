/**
 * Shuffles an array in place using the Fisher-Yates algorithm.
 * This is a helper function. If you only need randomSubset,
 * you can inline this or use a library function.
 * @param array The array to shuffle.
 * @returns The same array, shuffled.
 */
function shuffleArray<T>(array: T[]): T[] {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[array[i], array[j]] = [array[j], array[i]] // Swap elements
  }
  return array
}

/**
 * Creates a random subset from an array.
 *
 * @param array The original array. Must not be empty if subsetSize > 0.
 * @param subsetSize The desired number of elements in the subset.
 *                   If undefined, a random size between 0 and array.length will be chosen.
 *                   If > array.length, a copy of the entire array is returned.
 *                   If <= 0, an empty array is returned.
 * @returns A new array containing the random subset of elements.
 *          Returns an empty array if the input array is empty and subsetSize is not 0.
 */
export function getRandomSubset<T>(sourceArray: ReadonlyArray<T>, subsetSize?: number, min?: number): T[] {
  if (!sourceArray || sourceArray.length === 0) {
    return []
  }

  let actualSubsetSize: number

  if (subsetSize === undefined) {
    // Random size between 0 and sourceArray.length (inclusive)
    actualSubsetSize = Math.floor(Math.random() * (sourceArray.length + 1))
  } else {
    actualSubsetSize = Math.max(0, Math.min(subsetSize, sourceArray.length))
  }

  if (min !== undefined) {
    actualSubsetSize = Math.max(actualSubsetSize, min)
  }

  if (actualSubsetSize === 0) {
    return []
  }
  if (actualSubsetSize === sourceArray.length) {
    return [...sourceArray] // Return a copy of the whole array
  }

  // Create a copy to shuffle, as shuffleArray mutates
  const shuffledArray = shuffleArray([...sourceArray])

  // Take the first 'actualSubsetSize' elements from the shuffled array
  return shuffledArray.slice(0, actualSubsetSize)
}
