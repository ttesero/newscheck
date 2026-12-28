import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DatasetVersionSwitch, DatasetView, type DatasetVersion } from '@/features/dataset'
import { useDocumentTitle, useRememberSearch } from '@/shared/hooks'
import { perfSamples } from '@/shared/lib/perf'
import { PageHeader, PerfHud, PerfProfiler } from '@/shared/ui'

export default function DatasetPage() {
  useDocumentTitle('Dataset')
  useRememberSearch()
  const [params, setParams] = useSearchParams()
  const version: DatasetVersion = params.get('version') === 'baseline' ? 'baseline' : 'optimized'

  // start measurements from scratch when switching versions
  useEffect(() => {
    perfSamples.clear()
  }, [version])

  return (
    <>
      <PageHeader
        title="Dataset"
        description="5,000 synthetic news records with per-modality credibility scores"
        actions={<DatasetVersionSwitch value={version} onChange={(v) => setParams({ version: v }, { replace: true })} />}
      />
      <PerfHud targetId="dataset-grid" />
      <PerfProfiler id={`dataset-${version}`} key={version}>
        <DatasetView version={version} />
      </PerfProfiler>
    </>
  )
}
