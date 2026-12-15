'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AlertCircle, CheckCircle2, FileText, Rocket, ShieldCheck, Wrench } from 'lucide-react'
import { Header } from '@/components/header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getConfig, getReady, startIndexing, uploadFiles } from '@/lib/api'
import type { PublicConfig, ReadyResponse } from '@/lib/types'

const SAMPLE_FILES = [
  { name: 'getting-started.md', content: '# Getting started\n\nTiny Search Engine indexes your documents locally. Upload text, Markdown, HTML or CSV files, then search them from your browser.\n' },
  { name: 'search-tips.txt', content: 'Try exact phrases in quotes, adjust the relevance threshold, and use facets to narrow results by source or file type.\n' },
  { name: 'local-first.txt', content: 'Your documents stay on your machine. Indexing and ranking run locally; no hosted search API is required.\n' },
]

function createSampleFiles(): File[] {
  return SAMPLE_FILES.map((sample) => new File([sample.content], sample.name, {
    type: sample.name.endsWith('.md') ? 'text/markdown' : 'text/plain',
  }))
}

export default function SetupPage() {
  const router = useRouter()
  const [ready, setReady] = useState<ReadyResponse | null>(null)
  const [config, setConfig] = useState<PublicConfig | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const refresh = useCallback(async () => {
    try {
      const [readyData, configData] = await Promise.all([getReady(), getConfig()])
      setReady(readyData)
      setConfig(configData)
      setError(null)
    } catch (err) {
      setReady(null)
      setError(err instanceof Error ? err.message : 'Could not reach the backend. Is the stack running?')
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const indexSamples = useCallback(async () => {
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      const upload = await uploadFiles(createSampleFiles())
      const job = await startIndexing(upload.upload_id, 'tfidf')
      router.push(`/progress?jobId=${encodeURIComponent(job.job_id)}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not index sample documents.')
      setBusy(false)
    }
  }, [router])

  const limits = config
    ? `${config.allowed_extensions.join(', ')} · max ${Math.round(config.max_file_size / 1024 / 1024)} MB per file · up to ${config.max_files} files`
    : 'Loading configuration…'

  return (
    <div className="min-h-screen bg-background">
      <Header showBackButton />
      <main className="mx-auto max-w-[900px] px-4 py-10 md:px-6">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-foreground">Setup checklist</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Confirm the local stack is healthy, review limits, then index the bundled samples.
          </p>
        </div>

        {error ? (
          <div role="alert" className="mb-6 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900/50 dark:bg-red-900/10">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <div>
              <p className="text-sm font-medium text-red-900 dark:text-red-300">{error}</p>
              <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => void refresh()}>
                Retry health check
              </Button>
            </div>
          </div>
        ) : null}

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="h-4 w-4" /> Backend readiness
              </CardTitle>
            </CardHeader>
            <CardContent>
              {ready ? (
                <div className="space-y-2 text-sm">
                  <p className="flex items-center gap-2 text-foreground">
                    <CheckCircle2 className="h-4 w-4 text-green-600" /> Status: {ready.status}
                  </p>
                  <p className="text-muted-foreground">Generation {ready.generation} · {ready.document_count} documents indexed</p>
                  {ready.reason ? <p className="text-muted-foreground">Reason: {ready.reason}</p> : null}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Checking backend…</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Wrench className="h-4 w-4" /> Upload limits
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{limits}</p>
              <p className="mt-3 text-sm text-muted-foreground">
                Ranking modes: {config?.ranking_modes.join(', ') ?? '…'} · Retrieval: {config?.retrieval_modes.join(', ') ?? '…'}
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="h-4 w-4" /> Try the bundled samples
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Indexes three short documents about getting started, search tips, and local-first privacy. Your own files are never uploaded anywhere else.
            </p>
            {notice ? <p role="status" className="mt-3 text-sm text-foreground">{notice}</p> : null}
            <div className="mt-4 flex flex-wrap gap-3">
              <Button type="button" onClick={() => void indexSamples()} disabled={busy || !ready}>
                <Rocket className="mr-2 h-4 w-4" /> {busy ? 'Starting…' : 'Index sample documents'}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.push('/')}>Upload my own files</Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
