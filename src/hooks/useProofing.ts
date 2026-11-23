import { useEffect, useRef, useCallback } from 'react'
import { useProofingStore } from '../store/proofingStore'
import { checkGrammar, type ProofingIssue } from '../utils/grammarRules'

export function useProofing(activeTabId?: string | null, content?: string) {
  // All hooks must be called at top-level (Rules of Hooks — §4.1)
  const enabled = useProofingStore((s) => s.enabled)
  const language = useProofingStore((s) => s.language)
  const toggleEnabled = useProofingStore((s) => s.toggleEnabled)
  const setIssues = useProofingStore((s) => s.setIssues)
  const clearIssues = useProofingStore((s) => s.clearIssues)
  const issuesByTabId = useProofingStore((s) => s.issuesByTabId)
  // Derive current issues AFTER the unconditional store subscription
  const currentIssues: ProofingIssue[] = activeTabId ? (issuesByTabId[activeTabId] ?? []) : []

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!enabled || !activeTabId || !content) {
      if (activeTabId && !enabled) {
        clearIssues(activeTabId)
      }
      return
    }

    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      const issues = checkGrammar(content, { language, maxIssues: 200, timeoutMs: 1000 })
      setIssues(activeTabId, issues)
    }, 500)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [activeTabId, content, enabled, language, setIssues, clearIssues])

  const jumpToIssue = useCallback((issue: ProofingIssue, editorEl: HTMLTextAreaElement | null) => {
    if (!editorEl) return
    const lines = editorEl.value.split('\n')
    let pos = 0
    for (let i = 0; i < Math.min(issue.lineNumber - 1, lines.length); i++) {
      pos += lines[i].length + 1
    }
    const start = pos + issue.columnStart
    const end = pos + issue.columnEnd

    editorEl.setSelectionRange(start, end)
    editorEl.focus()
  }, [])

  return {
    enabled,
    toggleEnabled,
    issues: currentIssues,
    jumpToIssue
  }
}
