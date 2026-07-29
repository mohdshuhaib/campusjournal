'use client'

import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'
import { createArticle, updateArticle } from '../actions'
import '@uiw/react-md-editor/markdown-editor.css'
import '@uiw/react-markdown-preview/markdown.css'

const MDEditor = dynamic(
  () => import('@uiw/react-md-editor').then((mod) => mod.default),
  { ssr: false }
)

export function ArticleForm({ categories, authors, article }: { categories: any[], authors: any[], article?: any }) {
  const router = useRouter()
  const [title, setTitle] = useState(article?.title || '')
  const [slug, setSlug] = useState(article?.slug || '')
  const [content, setContent] = useState<string | undefined>(article?.content || '')
  const [categoryId, setCategoryId] = useState(article?.category_id || '')
  const [authorId, setAuthorId] = useState(article?.author_id || '')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  const [slugModified, setSlugModified] = useState(!!article)
  const [publishedAt, setPublishedAt] = useState(() => {
    if (article?.published_at) {
      const d = new Date(article.published_at)
      d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
      return d.toISOString().slice(0, 16)
    }
    const now = new Date()
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
    return now.toISOString().slice(0, 16)
  })

  useEffect(() => {
    if (!slugModified && title) {
      setSlug(title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''))
    }
  }, [title, slugModified])

  const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSlug(e.target.value)
    setSlugModified(true)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    const formData = new FormData(e.currentTarget)
    formData.set('content', content || '')
    
    // Add timezone back to datetime-local
    const publishedAtStr = formData.get('published_at') as string
    if (publishedAtStr) {
      formData.set('published_at', new Date(publishedAtStr).toISOString())
    }
    
    const file = formData.get('cover_image') as File | null
    if (file && file.size > 1024 * 1024) {
      alert('Cover image size must be under 1MB')
      setIsSubmitting(false)
      return
    }

    try {
      let res;
      if (article) {
        res = await updateArticle(article.id, formData, article.cover_image_url)
      } else {
        res = await createArticle(formData)
      }
      
      if (res.success) {
        setIsSuccess(true)
      }
    } catch (err: any) {
      console.error(err)
      alert(err.message || 'Failed to save article')
      setIsSubmitting(false)
    }
  }

  if (isSuccess) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-xl p-12 border border-slate-200 dark:border-slate-800 shadow-sm text-center">
        <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold mb-2">Article {article ? 'Updated' : 'Published'} Successfully!</h2>
        <p className="text-slate-500 mb-8">Your article has been saved and is now live.</p>
        <button
          onClick={() => router.push('/admin/articles')}
          className="rounded-md bg-slate-900 dark:bg-white px-6 py-2 text-sm font-semibold text-white dark:text-slate-900 shadow-sm hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors"
        >
          Back to Articles
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white dark:bg-slate-900 rounded-xl p-8 border border-slate-200 dark:border-slate-800 shadow-sm" encType="multipart/form-data">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="md:col-span-2">
          <label htmlFor="title" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Article Title
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="mt-1 block w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm shadow-sm focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500 dark:text-white"
          />
        </div>

        <div>
          <label htmlFor="slug" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            URL Slug
          </label>
          <input
            type="text"
            id="slug"
            name="slug"
            value={slug}
            onChange={handleSlugChange}
            required
            className="mt-1 block w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm shadow-sm focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500 dark:text-white"
          />
        </div>

        <div>
          <label htmlFor="category_id" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Category
          </label>
          <select
            id="category_id"
            name="category_id"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            required
            className="mt-1 block w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm shadow-sm focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500 dark:text-white"
          >
            <option value="">Select a category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="author_id" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Author
          </label>
          <select
            id="author_id"
            name="author_id"
            value={authorId}
            onChange={(e) => setAuthorId(e.target.value)}
            required
            className="mt-1 block w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm shadow-sm focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500 dark:text-white"
          >
            <option value="">Select an author</option>
            {authors.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="published_at" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Publish Date
          </label>
          <input
            type="datetime-local"
            id="published_at"
            name="published_at"
            value={publishedAt}
            onChange={(e) => setPublishedAt(e.target.value)}
            required
            className="mt-1 block w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm shadow-sm focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500 dark:text-white"
          />
        </div>

        <div>
          <label htmlFor="cover_image" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Cover Image (Max 1MB)
          </label>
          <input
            type="file"
            id="cover_image"
            name="cover_image"
            accept="image/*"
            required={!article}
            className="mt-1 block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 dark:file:bg-slate-800 dark:file:text-slate-300"
          />
        </div>
      </div>

      <div className="pt-4">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Content
        </label>
        <div data-color-mode="light" className="dark:hidden rounded-md overflow-hidden border border-slate-300">
           <MDEditor value={content} onChange={setContent} height={500} />
        </div>
        <div data-color-mode="dark" className="hidden dark:block rounded-md overflow-hidden border border-slate-700">
           <MDEditor value={content} onChange={setContent} height={500} />
        </div>
      </div>

      <div className="pt-4 flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-md bg-slate-900 dark:bg-white px-6 py-2 text-sm font-semibold text-white dark:text-slate-900 shadow-sm hover:bg-slate-800 dark:hover:bg-slate-200 disabled:opacity-50 transition-colors"
        >
          {isSubmitting ? 'Publishing...' : 'Publish Article'}
        </button>
      </div>
    </form>
  )
}
