'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import crypto from 'crypto'

export async function incrementViewCount(articleId: string) {
  const supabase = await createClient()
  
  // Call the RPC function
  await supabase.rpc('increment_view_count', { article_id: articleId })
}

export async function submitRating(articleId: string, ratingValue: number) {
  const supabase = await createClient()
  
  // Simple user hashing based on an HTTP-only cookie to prevent spam
  const cookieStore = await cookies()
  let userIdentifier = cookieStore.get('journal_voter_id')?.value

  if (!userIdentifier) {
    userIdentifier = crypto.randomUUID()
    cookieStore.set('journal_voter_id', userIdentifier, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 365, // 1 year
    })
  }

  const hash = crypto.createHash('sha256').update(userIdentifier).digest('hex')

  const { error } = await supabase.rpc('submit_rating', {
    p_article_id: articleId,
    p_user_hash: hash,
    p_rating_value: ratingValue,
  })

  if (error) {
    console.error('Error submitting rating:', error)
    return { success: false, error: 'Failed to submit rating' }
  }

  revalidatePath(`/article/[slug]`, 'page')
  return { success: true }
}
