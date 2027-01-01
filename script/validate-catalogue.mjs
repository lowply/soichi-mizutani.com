#!/usr/bin/env node
// Validates src/data.ts without the photo library: every category's
// defaultWork must exist and photo counts must be positive integers.
// The full build (npm run build) runs the same checks plus image verification.
const { catalogueProblems, referencedImages } = await import('../src/data.ts')

const problems = catalogueProblems()
if (problems.length) {
  console.error(`Invalid catalogue in src/data.ts:\n${problems.map((p) => `  - ${p}`).join('\n')}`)
  process.exit(1)
}
console.log(`Catalogue OK: ${referencedImages().length} referenced images`)
