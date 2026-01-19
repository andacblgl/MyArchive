'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function seedLocations(template: 'home' | 'office' | 'empty') {
    const supabase = await createClient()
    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        throw new Error('Unauthorized')
    }

    // Define templates
    const templates = {
        home: ['Living Room', 'Kitchen', 'Bedroom', 'Garage'],
        office: ['Desk', 'Supply Closet', 'Meeting Room'],
        empty: [],
    }

    const locationsToCreate = templates[template]

    if (locationsToCreate.length > 0) {
        const { error } = await supabase.from('locations').insert(
            locationsToCreate.map((name) => ({
                user_id: user.id,
                name,
                type: 'root',
                parent_id: null,
            }))
        )

        if (error) {
            throw new Error(error.message)
        }
    }

    // Update profile
    const { error: profileError } = await supabase
        .from('profiles')
        .update({ onboarding_completed: true })
        .eq('id', user.id)

    if (profileError) {
        throw new Error(profileError.message)
    }

    revalidatePath('/', 'layout')
    redirect('/inventory')
}
