export interface ProofingIssue {
  id: string
  tabId?: string
  lineNumber: number
  columnStart: number
  columnEnd: number
  message: string
  severity: 'info' | 'warning' | 'error'
  suggestion?: string
  ruleId: string
}

export interface ProofingCheckOptions {
  language: 'auto' | 'id' | 'en'
  maxIssues?: number
  timeoutMs?: number
}

export function detectLanguage(text: string): 'id' | 'en' {
  const lower = text.toLowerCase()
  const idWords = (lower.match(/\b(yang|dan|di|ke|dari|untuk|dengan|ini|itu|adalah|tidak|pada|atau|juga|dalam)\b/g) || []).length
  const enWords = (lower.match(/\b(the|and|is|are|of|to|in|that|for|with|on|this|not|from|by)\b/g) || []).length
  return enWords > idWords ? 'en' : 'id'
}

export function checkGrammar(
  text: string,
  options: ProofingCheckOptions = { language: 'auto', maxIssues: 200, timeoutMs: 1000 }
): ProofingIssue[] {
  const startTime = Date.now()
  const issues: ProofingIssue[] = []
  const maxIssues = options.maxIssues || 200
  const timeoutMs = options.timeoutMs || 1000

  const lines = text.split('\n')
  const lang = options.language === 'auto' ? detectLanguage(text) : options.language

  for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
    if (Date.now() - startTime > timeoutMs || issues.length >= maxIssues) {
      break
    }

    const line = lines[lineIdx]
    const lineNum = lineIdx + 1

    // Skip code block or empty lines
    if (line.trim().startsWith('```') || line.trim().length === 0) {
      continue
    }

    // 1. Double spaces rule (both ID and EN)
    const doubleSpaceMatch = line.match(/\b\s{2,}\b/)
    if (doubleSpaceMatch && doubleSpaceMatch.index !== undefined) {
      issues.push({
        id: `issue-${lineNum}-${doubleSpaceMatch.index}-double-space`,
        lineNumber: lineNum,
        columnStart: doubleSpaceMatch.index,
        columnEnd: doubleSpaceMatch.index + doubleSpaceMatch[0].length,
        message: lang === 'id' ? 'Terdapat spasi ganda yang tidak perlu.' : 'Unnecessary consecutive spaces.',
        severity: 'info',
        suggestion: ' ',
        ruleId: 'whitespace-double'
      })
    }

    // 2. Repeated words (e.g. "yang yang", "the the")
    const words = line.split(/\s+/)
    let col = 0
    for (let w = 0; w < words.length - 1; w++) {
      const w1 = words[w].replace(/[^\w]/g, '').toLowerCase()
      const w2 = words[w + 1].replace(/[^\w]/g, '').toLowerCase()
      if (w1.length > 1 && w1 === w2) {
        issues.push({
          id: `issue-${lineNum}-${col}-repeated-word`,
          lineNumber: lineNum,
          columnStart: col,
          columnEnd: col + words[w].length + 1 + words[w + 1].length,
          message:
            lang === 'id'
              ? `Pengulangan kata berurutan: "${words[w]}".`
              : `Consecutive duplicate word: "${words[w]}".`,
          severity: 'warning',
          suggestion: words[w],
          ruleId: 'repetition-word'
        })
      }
      col += words[w].length + 1
    }

    // 3. Sentence capitalization check (first word of sentence should be capitalized)
    const sentences = line.split(/(?<=[.!?])\s+/)
    let sCol = 0
    for (const sentence of sentences) {
      const trimmed = sentence.trim()
      if (trimmed.length > 0 && !trimmed.startsWith('#') && !trimmed.startsWith('-') && !trimmed.startsWith('*')) {
        const firstChar = trimmed[0]
        if (/[a-z]/.test(firstChar)) {
          issues.push({
            id: `issue-${lineNum}-${sCol}-capitalization`,
            lineNumber: lineNum,
            columnStart: sCol,
            columnEnd: sCol + 1,
            message:
              lang === 'id'
                ? 'Awal kalimat sebaiknya menggunakan huruf kapital.'
                : 'The start of a sentence should begin with a capital letter.',
            severity: 'info',
            suggestion: firstChar.toUpperCase(),
            ruleId: 'capitalization-sentence-start'
          })
        }
      }
      sCol += sentence.length + 1
    }

    // 4. Space before punctuation (e.g. "kata , tanda" / "word .")
    const spaceBeforePunct = line.match(/\s+([,.:;?!])/)
    if (spaceBeforePunct && spaceBeforePunct.index !== undefined) {
      issues.push({
        id: `issue-${lineNum}-${spaceBeforePunct.index}-space-punct`,
        lineNumber: lineNum,
        columnStart: spaceBeforePunct.index,
        columnEnd: spaceBeforePunct.index + spaceBeforePunct[0].length,
        message:
          lang === 'id'
            ? 'Tidak boleh ada spasi sebelum tanda baca.'
            : 'No whitespace should appear before punctuation marks.',
        severity: 'warning',
        suggestion: spaceBeforePunct[1],
        ruleId: 'punctuation-space-before'
      })
    }
  }

  return issues.slice(0, maxIssues)
}
