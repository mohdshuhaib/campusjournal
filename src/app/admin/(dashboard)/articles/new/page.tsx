import { createClient } from '@/utils/supabase/server'
import { ArticleForm } from './ArticleForm'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default async function NewArticlePage() {
  const supabase = await createClient()

  const { data: categories } = await supabase
    .from('categories')
    .select('id, name')
    .order('name')

  const { data: authors } = await supabase
    .from('authors')
    .select('id, name')
    .order('name')

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <Link href="/admin/articles" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Articles
        </Link>
      </div>
      
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Write a New Article</h1>
      </div>

      <ArticleForm categories={categories || []} authors={authors || []} />
    </div>
  )
}
