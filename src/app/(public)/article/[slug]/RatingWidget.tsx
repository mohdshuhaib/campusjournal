'use client'

import { useState } from 'react'
import { Star } from 'lucide-react'
import { submitRating } from './actions'

export function RatingWidget({ articleId, initialAverage, count }: { articleId: string, initialAverage: number, count: number }) {
  const [hoveredRating, setHoveredRating] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleRating = async (rating: number) => {
    if (submitted || isSubmitting) return
    setIsSubmitting(true)
    
    const result = await submitRating(articleId, rating)
    if (result.success) {
      setSubmitted(true)
    } else {
      alert('Failed to submit rating. You may have already rated this article.')
    }
    setIsSubmitting(false)
  }

  if (submitted) {
    return (
      <div className="inline-flex items-center gap-2 px-4 py-3 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-lg font-medium">
        Thank you for your feedback!
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            disabled={isSubmitting}
            onMouseEnter={() => setHoveredRating(star)}
            onMouseLeave={() => setHoveredRating(0)}
            onClick={() => handleRating(star)}
            className={`p-1 transition-transform hover:scale-110 disabled:opacity-50 disabled:hover:scale-100 ${isSubmitting ? 'cursor-not-allowed' : 'cursor-pointer'}`}
            aria-label={`Rate ${star} stars`}
          >
            <Star 
              className={`w-8 h-8 transition-colors ${
                star <= hoveredRating 
                  ? 'text-amber-400 fill-amber-400' 
                  : 'text-slate-300 dark:text-slate-700 hover:text-amber-200 dark:hover:text-amber-800'
              }`} 
            />
          </button>
        ))}
      </div>
      <div className="text-sm text-slate-500 font-medium">
        {Number(initialAverage).toFixed(1)} / 5 from {count} ratings
      </div>
    </div>
  )
}
