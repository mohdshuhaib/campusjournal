'use client'

import { useState } from 'react'
import { createAuthor } from './actions'

export function AuthorForm() {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    const formData = new FormData(e.currentTarget)
    const file = formData.get('avatar_url') as File | null
    
    if (file && file.size > 1024 * 1024) {
      alert('Image size must be under 1MB')
      setIsSubmitting(false)
      return
    }

    try {
      await createAuthor(formData)
      // Reset form on success
      ;(e.target as HTMLFormElement).reset()
    } catch (err: any) {
      console.error(err)
      alert(err.message || 'Failed to create author')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" encType="multipart/form-data">
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          Name
        </label>
        <input
          type="text"
          name="name"
          id="name"
          required
          className="mt-1 block w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm shadow-sm focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500 dark:text-white"
        />
      </div>

      <div>
        <label htmlFor="bio" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          Bio (Optional)
        </label>
        <textarea
          name="bio"
          id="bio"
          rows={3}
          className="mt-1 block w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm shadow-sm focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500 dark:text-white"
        />
      </div>

      <div>
        <label htmlFor="avatar_url" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          Avatar Image (Max 1MB)
        </label>
        <input
          type="file"
          id="avatar_url"
          name="avatar_url"
          accept="image/*"
          className="mt-1 block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 dark:file:bg-slate-800 dark:file:text-slate-300"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-md bg-slate-900 dark:bg-white px-3 py-2 text-sm font-semibold text-white dark:text-slate-900 shadow-sm hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors disabled:opacity-50"
      >
        {isSubmitting ? 'Creating...' : 'Create Author'}
      </button>
    </form>
  )
}
