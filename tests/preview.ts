import type { FullConfig } from '@playwright/test'
import { preview } from 'vite'

// Запускаем сборку в процессе тестов, чтобы закрывать сервер и на Windows.
export default async function startPreview(config: FullConfig) {
  const url = new URL(config.projects[0]!.use.baseURL!)
  const server = await preview({
    preview: { host: url.hostname, port: Number(url.port), strictPort: true, open: false },
  })
  return () => server.close()
}
