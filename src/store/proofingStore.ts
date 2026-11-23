import { create } from 'zustand'
import type { ProofingIssue } from '../utils/grammarRules'

export interface ProofingStore {
  enabled: boolean
  language: 'auto' | 'id' | 'en'
  issuesByTabId: Record<string, ProofingIssue[]>
  isChecking: boolean
  toggleEnabled: () => void
  setEnabled: (val: boolean) => void
  setLanguage: (lang: 'auto' | 'id' | 'en') => void
  setIssues: (tabId: string, issues: ProofingIssue[]) => void
  clearIssues: (tabId: string) => void
}

export const useProofingStore = create<ProofingStore>((set) => ({
  enabled: true,
  language: 'auto',
  issuesByTabId: {},
  isChecking: false,
  toggleEnabled: () =>
    set((s) => {
      const next = !s.enabled
      return {
        enabled: next,
        issuesByTabId: next ? s.issuesByTabId : {}
      }
    }),
  setEnabled: (val) =>
    set((s) => ({
      enabled: val,
      issuesByTabId: val ? s.issuesByTabId : {}
    })),
  setLanguage: (lang) => set({ language: lang }),
  setIssues: (tabId, issues) =>
    set((s) => ({
      issuesByTabId: {
        ...s.issuesByTabId,
        [tabId]: issues
      }
    })),
  clearIssues: (tabId) =>
    set((s) => {
      const copy = { ...s.issuesByTabId }
      delete copy[tabId]
      return { issuesByTabId: copy }
    })
}))
