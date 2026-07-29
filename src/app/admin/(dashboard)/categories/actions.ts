'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

function generateSlug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
}

export async function createCategory(formData: FormData) {
  const supabase = await createClient()
  
  const name = formData.get('name') as string
  const parent_id = formData.get('parent_id') as string | null
  const slug = generateSlug(name)

  const { error } = await supabase
    .from('categories')
    .insert([{ 
      name, 
      slug, 
      parent_id: parent_id ? parent_id : null 
    }])

  if (error) {
    throw new Error('Failed to create category: ' + error.message)
  }

  revalidatePath('/admin/categories')
  revalidatePath('/')
}

export async function deleteCategory(id: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', id)

  if (error) {
    throw new Error('Failed to delete category: ' + error.message)
  }

  revalidatePath('/admin/categories')
  revalidatePath('/')
}
