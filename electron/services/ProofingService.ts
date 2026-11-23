import type { Logger } from '../utils/logger'

export interface ProofingServiceCheckOptions {
  language: 'auto' | 'id' | 'en'
}

export class ProofingService {
  private readonly logger: Logger
  private enabled = true

  constructor(options: { logger: Logger }) {
    this.logger = options.logger
  }

  isEnabled(): boolean {
    return this.enabled
  }

  setEnabled(val: boolean): void {
    this.enabled = val
    this.logger.info(`Proofing service set to ${val}`)
  }
}
