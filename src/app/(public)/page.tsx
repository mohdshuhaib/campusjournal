import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import Image from 'next/image'
import { format } from 'date-fns'
import { Star, Eye, Calendar, User } from 'lucide-react'

export const revalidate = 60 // Revalidate page every 60 seconds

export default async function Home() {
  const supabase = await createClient()

  // Fetch Latest Article
  const { data: latestArticles } = await supabase
    .from('articles')
    .select('*, authors(name)')
    .order('published_at', { ascending: false })
    .limit(1)

  const latestArticle = latestArticles?.[0]

  // Fetch Most Viewed
  const { data: mostViewed } = await supabase
    .from('articles')
    .select('*, categories(name)')
    .order('views_count', { ascending: false })
    .limit(4)

  // Fetch Top Rated
  const { data: topRated } = await supabase
    .from('articles')
    .select('*, categories(name)')
    .order('average_rating', { ascending: false })
    .limit(4)

  // Fetch Categories and their latest posts
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .is('parent_id', null) // Only top-level categories

  // In a real app, you'd fetch the latest post per category in a single query via RPC or join laterally.
  // Here we'll do a simple loop for prototype, fetching 3 articles per category.
  const categoriesWithPosts = await Promise.all((categories || []).map(async (category) => {
    const { data: posts } = await supabase
      .from('articles')
      .select('*')
      .eq('category_id', category.id)
      .order('published_at', { ascending: false })
      .limit(3)
    return { ...category, posts }
  }))

  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      {latestArticle && (
        <section className="relative h-[80vh] w-full flex items-end pb-20">
          <div className="absolute inset-0 z-0">
            {latestArticle.cover_image_url ? (
              <Image 
                src={latestArticle.cover_image_url} 
                alt={latestArticle.title}
                fill
                className="object-cover"
                priority
              />
            ) : (
              <div className="w-full h-full bg-slate-900" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/60 to-transparent" />
          </div>
          
          <div className="relative z-10 container mx-auto px-6 lg:px-12">
            <div className="max-w-3xl">
              <span className="inline-block py-1 px-3 mb-4 text-xs font-semibold tracking-wider text-slate-100 uppercase bg-primary-900/50 backdrop-blur-sm border border-slate-700 rounded-full">
                Latest Issue
              </span>
              <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
                <Link href={`/article/${latestArticle.slug}`} className="hover:underline decoration-2 underline-offset-8">
                  {latestArticle.title}
                </Link>
              </h1>
              <div className="flex flex-wrap items-center gap-6 text-slate-300 text-sm">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  {/* @ts-ignore */}
                  <span>{latestArticle.authors?.name || 'Editorial'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>{latestArticle.published_at ? format(new Date(latestArticle.published_at), 'MMMM d, yyyy') : 'Unknown'}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="container mx-auto px-6 lg:px-12 py-16 space-y-24">
        
        {/* Bento Grid: Most Viewed & Top Rated */}
        <section>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            
            {/* Most Viewed */}
            <div>
              <div className="flex items-center gap-3 mb-8">
                <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-900 dark:text-white">
                  <Eye className="w-5 h-5" />
                </div>
                <h2 className="text-2xl font-bold tracking-tight">Trending Now</h2>
              </div>
              <div className="space-y-6">
                {mostViewed?.map((article, idx) => (
                  <Link key={article.id} href={`/article/${article.slug}`} className="group flex gap-6 items-start">
                    <span className="text-3xl font-bold text-slate-200 dark:text-slate-800 group-hover:text-primary-500 transition-colors">
                      0{idx + 1}
                    </span>
                    <div>
                      {/* @ts-ignore */}
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">{article.categories?.name || 'General'}</span>
                      <h3 className="text-lg font-semibold mt-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {article.title}
                      </h3>
                      <p className="text-sm text-slate-500 mt-2 flex items-center gap-2">
                        {article.views_count} views
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Top Rated */}
            <div>
              <div className="flex items-center gap-3 mb-8">
                <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-900 dark:text-white">
                  <Star className="w-5 h-5" />
                </div>
                <h2 className="text-2xl font-bold tracking-tight">Editor's Choice</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {topRated?.map((article) => (
                  <Link key={article.id} href={`/article/${article.slug}`} className="group block space-y-4">
                    <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800">
                      {article.cover_image_url && (
                        <Image 
                          src={article.cover_image_url} 
                          alt={article.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      )}
                      <div className="absolute top-2 right-2 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm px-2 py-1 rounded text-xs font-bold flex items-center gap-1 shadow-sm">
                        <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                        {Number(article.average_rating).toFixed(1)}
                      </div>
                    </div>
                    <div>
                      {/* @ts-ignore */}
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">{article.categories?.name || 'General'}</span>
                      <h3 className="text-md font-semibold mt-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                        {article.title}
                      </h3>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

          </div>
        </section>

        {/* Category Grids */}
        {categoriesWithPosts.map((cat) => {
          if (!cat.posts || cat.posts.length === 0) return null;
          
          return (
            <section key={cat.id} className="pt-8 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-bold tracking-tight">{cat.name}</h2>
                <Link href={`/category/${cat.slug}`} className="text-sm font-medium hover:underline">
                  View all
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {cat.posts.map((article: any, idx: number) => (
                  <Link key={article.id} href={`/article/${article.slug}`} className={`group block ${idx === 0 ? 'md:col-span-2' : ''}`}>
                    <div className={`relative w-full rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 mb-4 ${idx === 0 ? 'aspect-video' : 'aspect-[4/3]'}`}>
                      {article.cover_image_url && (
                        <Image 
                          src={article.cover_image_url} 
                          alt={article.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      )}
                    </div>
                    <h3 className={`font-semibold group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors ${idx === 0 ? 'text-2xl' : 'text-lg'}`}>
                      {article.title}
                    </h3>
                  </Link>
                ))}
              </div>
            </section>
          )
        })}

      </div>
    </main>
  )
}
