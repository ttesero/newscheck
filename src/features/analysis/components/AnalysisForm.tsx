import { useState, type FormEvent } from 'react'
import { Button, FormField } from '@/shared/ui'
import { validateAnalysisRequest, type AnalysisFormValues as Fields } from '../lib/validation'
import type { AnalysisRequest } from '../types'

const EMPTY: Fields = { title: '', text: '', sourceUrl: '', imageUrl: '', videoUrl: '' }

const SAMPLE: Fields = {
  title: 'SHOCKING: miracle tea cures diabetes in 3 days!!!',
  text: 'Doctors are HIDING this secret! A simple herbal tea from the mountains cures diabetes in just 3 days, 100% guaranteed. Share before they delete it!!! Big pharma does not want you to know.',
  sourceUrl: 'https://health-truth-daily.example/miracle-tea',
  imageUrl: 'https://images.example/tea-before-after.jpg',
  videoUrl: '',
}

interface AnalysisFormProps {
  isSubmitting: boolean
  onSubmit: (request: AnalysisRequest) => void
}

export function AnalysisForm({ isSubmitting, onSubmit }: AnalysisFormProps) {
  const [values, setValues] = useState<Fields>(EMPTY)
  const [touched, setTouched] = useState(false)
  const errors = validateAnalysisRequest(values)
  const hasErrors = Object.keys(errors).length > 0
  const show = (key: keyof Fields) => (touched ? errors[key] : undefined)

  const update = (key: keyof Fields) => (e: { target: { value: string } }) =>
    setValues((prev) => ({ ...prev, [key]: e.target.value }))

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (hasErrors) return
    onSubmit({
      title: values.title.trim(),
      text: values.text.trim(),
      sourceUrl: values.sourceUrl || undefined,
      imageUrl: values.imageUrl || undefined,
      videoUrl: values.videoUrl || undefined,
    })
  }

  return (
    <form className="form-grid" onSubmit={handleSubmit} noValidate>
      <FormField id="title" label="Headline" error={show('title')}>
        <input id="title" className="input" value={values.title} onChange={update('title')} />
      </FormField>

      <FormField id="text" label="News text" error={show('text')} hint={`${values.text.trim().length} characters`}>
        <textarea id="text" className="input textarea" rows={6} value={values.text} onChange={update('text')} />
      </FormField>

      <FormField id="sourceUrl" label="Source URL (optional)" error={show('sourceUrl')}>
        <input id="sourceUrl" className="input" placeholder="https://" value={values.sourceUrl} onChange={update('sourceUrl')} />
      </FormField>

      <div className="form-row">
        <FormField id="imageUrl" label="Image URL (optional)" error={show('imageUrl')} hint="Enables image analysis">
          <input id="imageUrl" className="input" placeholder="https://" value={values.imageUrl} onChange={update('imageUrl')} />
        </FormField>
        <FormField id="videoUrl" label="Video URL (optional)" error={show('videoUrl')} hint="Enables video analysis">
          <input id="videoUrl" className="input" placeholder="https://" value={values.videoUrl} onChange={update('videoUrl')} />
        </FormField>
      </div>

      <div className="form-actions">
        <Button type="submit" isLoading={isSubmitting}>
          {isSubmitting ? 'Analyzing…' : 'Analyze credibility'}
        </Button>
        <Button variant="ghost" onClick={() => setValues(SAMPLE)} disabled={isSubmitting}>
          Fill sample
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            setValues(EMPTY)
            setTouched(false)
          }}
          disabled={isSubmitting}
        >
          Clear
        </Button>
      </div>
    </form>
  )
}
