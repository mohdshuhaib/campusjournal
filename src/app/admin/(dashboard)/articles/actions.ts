'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createArticle(formData: FormData) {
  const supabase = await createClient()
  
  const title = formData.get('title') as string
  const slug = formData.get('slug') as string
  const category_id = formData.get('category_id') as string
  const author_id = formData.get('author_id') as string
  const content = formData.get('content') as string
  const published_at = formData.get('published_at') as string
  const coverImageFile = formData.get('cover_image') as File | null
  
  let cover_image_url = null

  if (coverImageFile && coverImageFile.size > 0) {
    if (coverImageFile.size > 1024 * 1024) {
      throw new Error('Image size must be under 1MB')
    }

    const fileExt = coverImageFile.name.split('.').pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
    
    const { error: uploadError, data } = await supabase.storage
      .from('journal-images')
      .upload(`articles/${fileName}`, coverImageFile)

    if (uploadError) {
      throw new Error('Failed to upload image: ' + uploadError.message)
    }

    const { data: publicUrlData } = supabase.storage
      .from('journal-images')
      .getPublicUrl(`articles/${fileName}`)
      
    cover_image_url = publicUrlData.publicUrl
  }

  const { error } = await supabase
    .from('articles')
    .insert([{ 
      title, 
      slug, 
      category_id: category_id || null, 
      content,
      cover_image_url,
      author_id,
      published_at: published_at || new Date().toISOString()
    }])

  if (error) {
    throw new Error('Failed to create article: ' + error.message)
  }

  revalidatePath('/admin/articles')
  revalidatePath('/')
  return { success: true }
}

export async function updateArticle(id: string, formData: FormData, existingImageUrl: string | null) {
  const supabase = await createClient()
  
  const title = formData.get('title') as string
  const slug = formData.get('slug') as string
  const category_id = formData.get('category_id') as string
  const author_id = formData.get('author_id') as string
  const content = formData.get('content') as string
  const published_at = formData.get('published_at') as string
  const coverImageFile = formData.get('cover_image') as File | null
  
  let cover_image_url = existingImageUrl

  if (coverImageFile && coverImageFile.size > 0) {
    if (coverImageFile.size > 1024 * 1024) {
      throw new Error('Image size must be under 1MB')
    }

    const fileExt = coverImageFile.name.split('.').pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
    
    const { error: uploadError } = await supabase.storage
      .from('journal-images')
      .upload(`articles/${fileName}`, coverImageFile)

    if (uploadError) {
      throw new Error('Failed to upload image: ' + uploadError.message)
    }

    const { data: publicUrlData } = supabase.storage
      .from('journal-images')
      .getPublicUrl(`articles/${fileName}`)
      
    cover_image_url = publicUrlData.publicUrl

    // If there was an existing image, delete it to save space
    if (existingImageUrl) {
      try {
        const urlParts = existingImageUrl.split('/articles/')
        if (urlParts.length > 1) {
          const oldFileName = urlParts.pop()
          if (oldFileName) {
            await supabase.storage.from('journal-images').remove([`articles/${oldFileName}`])
          }
        }
      } catch (err) {
        console.error('Failed to delete old image:', err)
      }
    }
  }

  const { error } = await supabase
    .from('articles')
    .update({ 
      title, 
      slug, 
      category_id: category_id || null, 
      content,
      cover_image_url,
      author_id,
      published_at: published_at || new Date().toISOString()
    })
    .eq('id', id)

  if (error) {
    throw new Error('Failed to update article: ' + error.message)
  }

  revalidatePath('/admin/articles')
  revalidatePath('/')
  revalidatePath(`/article/${slug}`)
  return { success: true }
}

export async function deleteArticle(id: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('articles')
    .delete()
    .eq('id', id)

  if (error) {
    throw new Error('Failed to delete article: ' + error.message)
  }

  revalidatePath('/admin/articles')
  revalidatePath('/')
}
