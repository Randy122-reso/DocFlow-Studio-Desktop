import { create } from 'zustand'
import type { ProofingIssue } from '../utils/grammarRules'

export interface ProofingStore {
  enabled: boolean
  grammarEnabled: boolean
  spellcheckEnabled: boolean
  language: 'auto' | 'id' | 'en'
  panelVisible: boolean
  panelHeight: number
  issuesByTabId: Record<string, ProofingIssue[]>
  isChecking: boolean
  toggleEnabled: () => void
  setEnabled: (val: boolean) => void
  toggleGrammarEnabled: () => void
  setGrammarEnabled: (val: boolean) => void
  toggleSpellcheckEnabled: () => void
  setSpellcheckEnabled: (val: boolean) => void
  setLanguage: (lang: 'auto' | 'id' | 'en') => void
  setPanelVisible: (val: boolean) => void
  setPanelHeight: (height: number) => void
  setIssues: (tabId: string, issues: ProofingIssue[]) => void
  clearIssues: (tabId: string) => void
}

export const useProofingStore = create<ProofingStore>((set) => ({
  enabled: false,
  grammarEnabled: true,
  spellcheckEnabled: true,
  language: 'auto',
  panelVisible: false,
  panelHeight: 200,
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
  toggleGrammarEnabled: () =>
    set((s) => ({
      grammarEnabled: !s.grammarEnabled
    })),
  setGrammarEnabled: (val) => set({ grammarEnabled: val }),
  toggleSpellcheckEnabled: () =>
    set((s) => ({
      spellcheckEnabled: !s.spellcheckEnabled
    })),
  setSpellcheckEnabled: (val) => set({ spellcheckEnabled: val }),
  setLanguage: (lang) => set({ language: lang }),
  setPanelVisible: (val) => set({ panelVisible: val }),
  setPanelHeight: (height) => set({ panelHeight: Math.max(120, Math.min(400, height)) }),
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
