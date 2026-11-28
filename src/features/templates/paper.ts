/** A neutral white base with a faint, achromatic paper grain for every template. */
const whitePaper = { color: '#FFFFFF', image: '/images/paper/white-cotton.jpg' } as const

export const templatePapers = {
  // Retain the old key for template metadata compatibility; both use white paper.
  ivory: whitePaper,
  white: whitePaper,
} as const

export type TemplatePaper = keyof typeof templatePapers
