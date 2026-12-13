export interface UsageCount {
  noun: string
  /** Defaults to noun + "s" */
  plural?: string
  count: number
}

/** [{ noun: 'student', count: 4699 }, { noun: 'cash entry', plural: 'cash entries', count: 1 }] → ['4,699 students', '1 cash entry'] */
export function describeCounts(counts: UsageCount[]) {
  return counts.map(
    ({ noun, plural, count }) => `${count.toLocaleString('en-IN')} ${count === 1 ? noun : (plural ?? `${noun}s`)}`,
  )
}
