'use client'

import { useEffect, useRef } from 'react'
import { incrementViewCount } from './actions'

export function ViewTracker({ articleId }: { articleId: string }) {
  const tracked = useRef(false)

  useEffect(() => {
    if (!tracked.current) {
      tracked.current = true
      incrementViewCount(articleId).catch(console.error)
    }
  }, [articleId])

  return null
}
