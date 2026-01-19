'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function login(formData: FormData) {
    const supabase = await createClient()

    const email = formData.get('email') as string
    const password = formData.get('password') as string

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
    })

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/', 'layout')
    redirect('/dashboard')
}

export async function signup(formData: FormData) {
    const supabase = await createClient()

    const email = formData.get('email') as string
    const password = formData.get('password') as string
    const fullName = formData.get('full_name') as string

    const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                full_name: fullName,
            },
        },
    })

    if (error) {
        return { error: error.message }
    }

    return { success: true }
}

export async function signout() {
    const supabase = await createClient()
    await supabase.auth.signOut()
    revalidatePath('/', 'layout')
    redirect('/auth/login')
}

export async function devLogin() {
    const supabase = await createClient()
    const email = 'demo@example.com'
    const password = 'demo1234'

    // 1. Try Login
    const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
    })

    // 2. If User Not Found (or other error), Try Signup
    if (error) {
        console.log('Dev Login Failed, attempting Signup...', error.message)
        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: 'Demo User',
                },
            },
        })

        if (signUpError) {
            return { error: 'Signup failed: ' + signUpError.message }
        }

        // If signup didn't return a session automatically (Email Confirm ON), we can't force it without service role.
        // But we will try to login again potentially, or just return success and let the user handle the "Check Email" flow if strictly enforced.
        // However, usually signInWithPassword immediately after might fail if unconfirmed.
        if (!signUpData.session) {
            return { error: 'Demo user created but requires email verification (Supabase setting). Please check your fake email inbox.' }
        }
    }

    revalidatePath('/', 'layout')
    redirect('/dashboard')
}

export async function continueAsGuest() {
    const supabase = await createClient()
    // Optional: Sign out existing implementation user just in case, but probably not needed if we check cookie priority
    // But good practice to ensure clean state
    await supabase.auth.signOut()

    // We need to set a cookie. Supabase client can set cookies via the createServerClient we use in `lib/supabase/server.ts`
    // BUT that client is configured for Supabase auth cookies.
    // For a custom "guest-mode" cookie, we should use `cookies()` from `next/headers`.

    const { cookies } = await import('next/headers')
    const cookieStore = await cookies()

    cookieStore.set('guest-mode', 'true', {
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24 * 7, // 1 week
    })

    redirect('/dashboard')
}
