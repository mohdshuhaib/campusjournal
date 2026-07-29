'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createAuthor(formData: FormData) {
  const supabase = await createClient()
  
  const name = formData.get('name') as string
  const bio = formData.get('bio') as string
  const avatarFile = formData.get('avatar_url') as File | null
  
  let avatar_url = null

  if (avatarFile && avatarFile.size > 0) {
    if (avatarFile.size > 1024 * 1024) {
      throw new Error('Image size must be under 1MB')
    }

    const fileExt = avatarFile.name.split('.').pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
    
    const { error: uploadError } = await supabase.storage
      .from('journal-images')
      .upload(`authors/${fileName}`, avatarFile)

    if (uploadError) {
      throw new Error('Failed to upload image: ' + uploadError.message)
    }

    const { data: publicUrlData } = supabase.storage
      .from('journal-images')
      .getPublicUrl(`authors/${fileName}`)
      
    avatar_url = publicUrlData.publicUrl
  }

  const { error } = await supabase
    .from('authors')
    .insert([{ 
      name, 
      bio, 
      avatar_url
    }])

  if (error) {
    throw new Error('Failed to create author: ' + error.message)
  }

  revalidatePath('/admin/authors')
  revalidatePath('/')
}

export async function deleteAuthor(id: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('authors')
    .delete()
    .eq('id', id)

  if (error) {
    throw new Error('Failed to delete author: ' + error.message)
  }

  revalidatePath('/admin/authors')
  revalidatePath('/')
}
