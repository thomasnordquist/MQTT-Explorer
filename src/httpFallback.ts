import { Request, Response } from 'express'

/**
 * Fallback handler for requests that did not match a static file.
 *
 * The web UI has no client-side routes, so the entry page is only served
 * for `/` and `/index.html`. Everything else is a genuine 404: returning
 * the entry page with 200 for unknown paths masks missing assets and
 * broken links, and makes health checks and crawlers see success where
 * there is none.
 */
export function createAppFallbackHandler(indexHtmlPath: string) {
  return (req: Request, res: Response) => {
    const isEntryPath = req.path === '/' || req.path === '/index.html'
    if ((req.method === 'GET' || req.method === 'HEAD') && isEntryPath) {
      res.sendFile(indexHtmlPath)
      return
    }
    res.status(404).type('text/plain').send('Not Found')
  }
}
