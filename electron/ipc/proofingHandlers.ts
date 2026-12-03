import { ipcMain } from 'electron'
import { z } from 'zod'
import type { Logger } from '../utils/logger'
import type { SettingsService } from '../services/SettingsService'

export interface ProofingHandlerDeps {
  settings: SettingsService
  logger: Logger
}

const checkSchema = z.object({
  tabId: z.string().min(1),
  content: z.string(),
  language: z.enum(['auto', 'id', 'en']).optional()
})

const boolSchema = z.object({
  enabled: z.boolean()
})

const panelVisibleSchema = z.object({
  visible: z.boolean()
})

const languageSchema = z.object({
  language: z.enum(['auto', 'id', 'en'])
})

export function registerProofingHandlers({ settings, logger }: ProofingHandlerDeps): void {
  ipcMain.handle('proofing:check', async (_event, raw) => {
    const parsed = checkSchema.safeParse(raw)
    if (!parsed.success) {
      logger.warn('proofing:check invalid payload')
      return { ok: false, error: 'IPC_INVALID', issues: [] }
    }
    return { ok: true, tabId: parsed.data.tabId, issues: [] }
  })

  ipcMain.handle('proofing:setEnabled', async (_event, raw) => {
    const parsed = boolSchema.safeParse(raw)
    if (!parsed.success) return { ok: false, error: 'IPC_INVALID' }
    const current = await settings.all()
    await settings.set({
      proofing: {
        ...((current as unknown as { proofing?: Record<string, unknown> }).proofing ?? {}),
        enabled: parsed.data.enabled
      }
    } as never)
    return { ok: true, enabled: parsed.data.enabled }
  })

  ipcMain.handle('proofing:setGrammarEnabled', async (_event, raw) => {
    const parsed = boolSchema.safeParse(raw)
    if (!parsed.success) return { ok: false, error: 'IPC_INVALID' }
    const current = await settings.all()
    await settings.set({
      proofing: {
        ...((current as unknown as { proofing?: Record<string, unknown> }).proofing ?? {}),
        grammarEnabled: parsed.data.enabled
      }
    } as never)
    return { ok: true, grammarEnabled: parsed.data.enabled }
  })

  ipcMain.handle('proofing:setSpellEnabled', async (_event, raw) => {
    const parsed = boolSchema.safeParse(raw)
    if (!parsed.success) return { ok: false, error: 'IPC_INVALID' }
    const current = await settings.all()
    await settings.set({
      proofing: {
        ...((current as unknown as { proofing?: Record<string, unknown> }).proofing ?? {}),
        spellcheckEnabled: parsed.data.enabled
      }
    } as never)
    return { ok: true, spellcheckEnabled: parsed.data.enabled }
  })

  ipcMain.handle('proofing:setLanguage', async (_event, raw) => {
    const parsed = languageSchema.safeParse(raw)
    if (!parsed.success) return { ok: false, error: 'IPC_INVALID' }
    const current = await settings.all()
    await settings.set({
      proofing: {
        ...((current as unknown as { proofing?: Record<string, unknown> }).proofing ?? {}),
        language: parsed.data.language
      }
    } as never)
    return { ok: true, language: parsed.data.language }
  })

  ipcMain.handle('proofing:setPanelVisible', async (_event, raw) => {
    const parsed = panelVisibleSchema.safeParse(raw)
    if (!parsed.success) return { ok: false, error: 'IPC_INVALID' }
    const current = await settings.all()
    await settings.set({
      proofing: {
        ...((current as unknown as { proofing?: Record<string, unknown> }).proofing ?? {}),
        panelVisible: parsed.data.visible
      }
    } as never)
    return { ok: true, panelVisible: parsed.data.visible }
  })
}
