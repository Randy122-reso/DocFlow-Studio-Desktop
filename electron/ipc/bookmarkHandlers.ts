import { ipcMain } from 'electron'
import { z } from 'zod'
import type { Logger } from '../utils/logger'
import type { OutlineBookmarkService } from '../services/OutlineBookmarkService'

export interface BookmarkHandlerDeps {
  service: OutlineBookmarkService
  logger: Logger
}

const filePathSchema = z.object({
  filePath: z.string()
})

const toggleSchema = z.object({
  filePath: z.string(),
  headingSlug: z.string().min(1),
  headingText: z.string(),
  lineNumber: z.number().int().min(1),
  note: z.string().optional()
})

const setTagsSchema = z.object({
  filePath: z.string(),
  headingSlug: z.string().min(1),
  tagIds: z.array(z.string()).max(20)
})

const addOrUpdateTagSchema = z.object({
  filePath: z.string(),
  tag: z.object({
    id: z.string().min(1),
    label: z.string().min(1).max(40),
    color: z.string().min(1).max(32)
  })
})

const reResolveSchema = z.object({
  filePath: z.string(),
  headings: z.array(
    z.object({
      slug: z.string().min(1),
      text: z.string(),
      lineNumber: z.number().int().min(1)
    })
  )
})

export function registerBookmarkHandlers({ service, logger }: BookmarkHandlerDeps): void {
  ipcMain.handle('bookmarks:getFileRecord', async (_event, raw) => {
    const parsed = filePathSchema.safeParse(raw)
    if (!parsed.success) {
      logger.warn('bookmarks:getFileRecord invalid payload')
      return { ok: false, error: 'IPC_INVALID' }
    }
    const record = await service.getFileRecord(parsed.data.filePath)
    return { ok: true, record }
  })

  ipcMain.handle('bookmarks:toggle', async (_event, raw) => {
    const parsed = toggleSchema.safeParse(raw)
    if (!parsed.success) {
      logger.warn('bookmarks:toggle invalid payload')
      return { ok: false, error: 'IPC_INVALID' }
    }
    const result = await service.toggleBookmark(parsed.data)
    return { ok: true, ...result }
  })

  ipcMain.handle('bookmarks:setTags', async (_event, raw) => {
    const parsed = setTagsSchema.safeParse(raw)
    if (!parsed.success) {
      logger.warn('bookmarks:setTags invalid payload')
      return { ok: false, error: 'IPC_INVALID' }
    }
    const bookmark = await service.setTags(parsed.data)
    return { ok: true, bookmark }
  })

  ipcMain.handle('bookmarks:addOrUpdateTag', async (_event, raw) => {
    const parsed = addOrUpdateTagSchema.safeParse(raw)
    if (!parsed.success) {
      logger.warn('bookmarks:addOrUpdateTag invalid payload')
      return { ok: false, error: 'IPC_INVALID' }
    }
    const tag = await service.addOrUpdateTag(parsed.data)
    return { ok: true, tag }
  })

  ipcMain.handle('bookmarks:reResolve', async (_event, raw) => {
    const parsed = reResolveSchema.safeParse(raw)
    if (!parsed.success) {
      logger.warn('bookmarks:reResolve invalid payload')
      return { ok: false, error: 'IPC_INVALID' }
    }
    const bookmarks = await service.reResolve(parsed.data.filePath, parsed.data.headings)
    return { ok: true, bookmarks }
  })
}
