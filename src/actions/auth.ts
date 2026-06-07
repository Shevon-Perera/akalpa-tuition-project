'use server'

import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { ActionResponse } from '@/types'
import { redirect } from 'next/navigation'

export async function registerStudent(
  formData: FormData
): Promise<ActionResponse> {
  const full_name     = formData.get('full_name') as string
  const phone_number  = formData.get('phone_number') as string
  const email         = formData.get('email') as string | null
  const grade         = parseInt(formData.get('grade') as string)
  const password      = formData.get('password') as string
  const confirm       = formData.get('confirm_password') as string

  // Basic validation
  if (!full_name || !phone_number || !grade || !password) {
    return { success: false, message: 'Please fill in all required fields.' }
  }
  if (password !== confirm) {
    return { success: false, message: 'Passwords do not match.' }
  }
  if (password.length < 6) {
    return { success: false, message: 'Password must be at least 6 characters.' }
  }
  if (grade < 6 || grade > 11) {
    return { success: false, message: 'Invalid grade selected.' }
  }

  const adminClient = createAdminClient()

  // Step 1: Create the Supabase Auth user
  // We use phone_number@academy.internal as a fake email if no real email given
  // because Supabase Auth requires an email field
  const authEmail = email && email.trim() !== ''
    ? email.trim()
    : `${phone_number}@academy.internal`

  const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
    email: authEmail,
    password,
    user_metadata: { role: 'student' },
    email_confirm: true, // skip confirmation email — admin-created
  })

  if (authError || !authData.user) {
    return { success: false, message: authError?.message ?? 'Registration failed.' }
  }

  // Step 2: Insert into profiles table
  // The BIGINT identity column auto-assigns the next index number from 80000100
  const { error: profileError } = await adminClient
    .from('profiles')
    .insert({
      full_name,
      phone_number,
      email: email && email.trim() !== '' ? email.trim() : null,
      grade,
    })

  if (profileError) {
    // Rollback: delete the auth user if profile insert failed
    await adminClient.auth.admin.deleteUser(authData.user.id)
    return { success: false, message: 'Failed to create student profile. Please try again.' }
  }

  return {
    success: true,
    message: 'Registration successful! You can now log in.',
  }
}

export async function loginUser(
  formData: FormData
): Promise<ActionResponse> {
  const identifier = formData.get('identifier') as string  // index number or email
  const password   = formData.get('password') as string

  if (!identifier || !password) {
    return { success: false, message: 'Please enter your ID and password.' }
  }

  const supabase = await createClient()

  // Determine if logging in with index number or email
  // Index numbers are pure digits and 8 characters long
  let loginEmail = identifier
  if (/^\d{8}$/.test(identifier)) {
    // It's an index number — look up their auth email from profiles
    const adminClient = createAdminClient()
    const { data: profile } = await adminClient
      .from('profiles')
      .select('phone_number, email')
      .eq('id', parseInt(identifier))
      .single()

    if (!profile) {
      return { success: false, message: 'Index number not found.' }
    }

    // Use their real email if they have one, otherwise the internal fake one
    loginEmail = profile.email ?? `${profile.phone_number}@academy.internal`
  }

  const { error } = await supabase.auth.signInWithPassword({
    email: loginEmail,
    password,
  })

  if (error) {
    return { success: false, message: 'Incorrect ID or password.' }
  }

  return { success: true, message: 'Login successful.' }
}

export async function logoutUser() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}