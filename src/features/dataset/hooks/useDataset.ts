import { useCallback, useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { fetchDataset, selectDataset } from '../model/datasetSlice'

/** Loads the dataset once and returns it together with its loading state. */
export function useDataset() {
  const dispatch = useAppDispatch()
  const { records, status, error, loadedAt } = useAppSelector(selectDataset)

  const reload = useCallback(() => dispatch(fetchDataset()), [dispatch])

  useEffect(() => {
    reload()
  }, [reload])

  return { records, status, error, loadedAt, reload }
}
