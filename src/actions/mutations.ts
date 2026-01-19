'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createItem(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const name = formData.get('name') as string
    const quantity = parseInt(formData.get('quantity') as string) || 1
    const locationId = formData.get('locationId') as string
    const category = formData.get('category') as string

    const { data, error } = await supabase
        .from('items')
        .insert({
            user_id: user.id,
            location_id: locationId,
            name,
            quantity,
            category,
        })
        .select()
        .single()

    if (error) throw new Error(error.message)
    revalidatePath(`/inventory/${locationId}`)
    return data
}

export async function createLocation(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const name = formData.get('name') as string
    const type = formData.get('type') as string
    const parentId = formData.get('parentId') as string

    const { data, error } = await supabase
        .from('locations')
        .insert({
            user_id: user.id,
            name,
            type,
            parent_id: parentId || null,
        })
        .select()
        .single()

    if (error) throw new Error(error.message)

    if (parentId) {
        revalidatePath(`/inventory/${parentId}`)
    } else {
        revalidatePath('/inventory')
    }
    return data
}
