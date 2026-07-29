import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import { format } from 'date-fns'
import Markdown from 'react-markdown'
import { Metadata } from 'next'
import { ViewTracker } from './ViewTracker'
import { RatingWidget } from './RatingWidget'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createClient()
  
  const { data: article } = await supabase
    .from('articles')
    .select('title, content, cover_image_url')
    .eq('slug', slug)
    .single()

  if (!article) return {}

  const description = article.content.substring(0, 160).replace(/[#*]/g, '') + '...'

  return {
    title: `${article.title} - Campus Journal`,
    description,
    openGraph: {
      title: article.title,
      description,
      images: article.cover_image_url ? [article.cover_image_url] : [],
    },
  }
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: article } = await supabase
    .from('articles')
    .select('*, authors(name, bio, avatar_url), categories(name)')
    .eq('slug', slug)
    .single()

  if (!article) {
    notFound()
  }

  // Generate JSON-LD
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.title,
    image: article.cover_image_url ? [article.cover_image_url] : [],
    datePublished: article.published_at,
    author: [{
        '@type': 'Person',
        // @ts-ignore
        name: article.authors?.name || 'Editorial',
      }]
  }

  return (
    <main className="min-h-screen bg-white dark:bg-slate-950 pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      <ViewTracker articleId={article.id} />

      <article className="max-w-3xl mx-auto px-6 py-12 lg:py-20">
        {/* Header */}
        <header className="mb-12 text-center space-y-6">
          <div className="flex items-center justify-center gap-2 text-sm font-medium text-slate-500 uppercase tracking-widest">
            {/* @ts-ignore */}
            <span>{article.categories?.name || 'General'}</span>
            <span>•</span>
            <time dateTime={article.published_at || ''}>
              {article.published_at ? format(new Date(article.published_at), 'MMM d, yyyy') : ''}
            </time>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
            {article.title}
          </h1>
          <div className="flex items-center justify-center gap-4 pt-4">
            {/* @ts-ignore */}
            {article.authors?.avatar_url ? (
              <div className="w-12 h-12 rounded-full overflow-hidden relative bg-slate-100">
                {/* @ts-ignore */}
                <Image src={article.authors.avatar_url} alt={article.authors.name} fill sizes="48px" className="object-cover" />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-800" />
            )}
            <div className="text-left">
              {/* @ts-ignore */}
              <div className="font-semibold text-slate-900 dark:text-white">{article.authors?.name || 'Editorial'}</div>
              <div className="text-sm text-slate-500">Author</div>
            </div>
          </div>
        </header>

        {/* Cover Image */}
        {article.cover_image_url && (
          <div className="relative w-full aspect-video rounded-2xl overflow-hidden mb-16 shadow-lg bg-slate-100 dark:bg-slate-900">
            <Image src={article.cover_image_url} alt={article.title} fill sizes="(max-width: 768px) 100vw, 768px" className="object-cover" priority />
          </div>
        )}

        {/* Content */}
        <div className="prose prose-lg dark:prose-invert prose-slate max-w-none mb-16 font-sans">
          <Markdown>{article.content}</Markdown>
        </div>

        {/* Rating Section */}
        <hr className="border-slate-200 dark:border-slate-800 mb-12" />
        <section className="text-center">
          <h3 className="text-xl font-semibold mb-2">Enjoyed this article?</h3>
          <p className="text-slate-500 mb-6">Let us know how you feel by leaving a rating.</p>
          <RatingWidget articleId={article.id} initialAverage={article.average_rating} count={article.ratings_count} />
        </section>

      </article>
    </main>
  )
}
