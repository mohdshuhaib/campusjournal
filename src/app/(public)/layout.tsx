import { createClient } from '@/utils/supabase/server'
import { Navbar } from '@/components/Navbar'

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .is('parent_id', null)
    .order('name')

  return (
    <>
      <Navbar categories={categories || []} />
      {children}
    </>
  )
}
