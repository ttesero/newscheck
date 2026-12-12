import { useCallback, useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import {
  fetchAnalyses,
  fetchAnalysisById,
  selectAllAnalyses,
  selectAnalysisById,
  selectDetailsRequest,
  selectLastResult,
  selectListRequest,
  selectSubmitRequest,
  submitAnalysis,
  submitReset,
} from '../model/analysisSlice'
import type { AnalysisQuery, AnalysisRequest } from '../types'

/**
 * Loads the list of analyses for the given filters.
 * The previous request is aborted when filters change or the component unmounts.
 */
export function useAnalysesList(query: AnalysisQuery) {
  const dispatch = useAppDispatch()
  const items = useAppSelector(selectAllAnalyses)
  const { status, error } = useAppSelector(selectListRequest)
  const { verdict, search } = query

  const load = useCallback(() => dispatch(fetchAnalyses({ verdict, search })), [dispatch, verdict, search])

  useEffect(() => {
    const request = load()
    return () => request.abort()
  }, [load])

  return { items, status, error, reload: load }
}

/** Loads a single analysis (uses the cache when possible). */
export function useAnalysis(id: string) {
  const dispatch = useAppDispatch()
  const analysis = useAppSelector((state) => selectAnalysisById(state, id))
  const { status, error } = useAppSelector(selectDetailsRequest)

  const load = useCallback(() => dispatch(fetchAnalysisById(id)), [dispatch, id])

  useEffect(() => {
    load()
  }, [load])

  return { analysis, status, error, reload: load }
}

/** Submits news for analysis and exposes the latest result. */
export function useAnalysisSubmit() {
  const dispatch = useAppDispatch()
  const { status, error } = useAppSelector(selectSubmitRequest)
  const result = useAppSelector(selectLastResult)

  const submit = useCallback((request: AnalysisRequest) => dispatch(submitAnalysis(request)), [dispatch])
  const reset = useCallback(() => dispatch(submitReset()), [dispatch])

  return { submit, reset, status, error, result }
}
