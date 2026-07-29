import { createClient } from '@/utils/supabase/server'
import { AuthorForm } from './AuthorForm'
import { deleteAuthor } from './actions'
import { Trash2 } from 'lucide-react'
import Image from 'next/image'

export default async function AuthorsPage() {
  const supabase = await createClient()
  
  const { data: authors } = await supabase
    .from('authors')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Authors</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
            <h2 className="text-lg font-semibold mb-4">Add Author</h2>
            <AuthorForm />
          </div>
        </div>

        <div className="md:col-span-2">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
              <thead className="bg-slate-50 dark:bg-slate-950">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Author
                  </th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
                {authors?.map((author) => (
                  <tr key={author.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-4">
                        {author.avatar_url ? (
                          <div className="relative w-10 h-10 rounded-full overflow-hidden bg-slate-100 flex-shrink-0">
                            <Image src={author.avatar_url} alt={author.name} fill sizes="40px" className="object-cover" />
                          </div>
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800" />
                        )}
                        <div>
                          <div className="text-sm font-medium text-slate-900 dark:text-slate-100">{author.name}</div>
                          <div className="text-sm text-slate-500 dark:text-slate-400 truncate max-w-[200px]">{author.bio}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <form action={deleteAuthor.bind(null, author.id)}>
                        <button type="submit" className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300">
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
                {(!authors || authors.length === 0) && (
                  <tr>
                    <td colSpan={2} className="px-6 py-4 text-center text-sm text-slate-500">
                      No authors found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
