import { describe, it, expect } from 'vitest'
import { checkGrammar } from '../../src/utils/grammarRules'

describe('grammarRules (S2: Offline Proofing & Grammar Rules)', () => {
  it('detects repeated words in consecutive sequence', () => {
    const text = 'Dokumen ini adalah adalah draft pertama.'
    const issues = checkGrammar(text, { language: 'id' })

    const repetition = issues.find((i) => i.ruleId === 'repetition-word')
    expect(repetition).toBeDefined()
    expect(repetition?.message).toContain('adalah')
  })

  it('detects double spaces in text', () => {
    const text = 'Ada  dua spasi di sini.'
    const issues = checkGrammar(text, { language: 'id' })

    const spaceIssue = issues.find((i) => i.ruleId === 'whitespace-double')
    expect(spaceIssue).toBeDefined()
    expect(spaceIssue?.suggestion).toBe(' ')
  })

  it('detects uncapitalized sentence start', () => {
    const text = 'ini adalah kalimat pertama.'
    const issues = checkGrammar(text, { language: 'id' })

    const capIssue = issues.find((i) => i.ruleId === 'capitalization-sentence-start')
    expect(capIssue).toBeDefined()
    expect(capIssue?.suggestion).toBe('I')
  })

  it('detects spaces before punctuation marks', () => {
    const text = 'Teks ini salah , ada spasi sebelum koma .'
    const issues = checkGrammar(text, { language: 'id' })

    const punctIssue = issues.find((i) => i.ruleId === 'punctuation-space-before')
    expect(punctIssue).toBeDefined()
  })

  it('respects timeout and maxIssues cap', () => {
    // Generate large text with thousands of violations
    const text = Array(1000).fill('ini  spasi ganda dan kata kata berulang .').join('\n')
    const issues = checkGrammar(text, { language: 'id', maxIssues: 50, timeoutMs: 500 })

    expect(issues.length).toBeLessThanOrEqual(50)
  })
})
