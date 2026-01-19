import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { InventoryView } from '@/components/features/inventory-view'
import { Location } from '@/types'

export default async function InventoryPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const { cookies } = await import('next/headers')
    const cookieStore = await cookies()
    const isGuest = cookieStore.get('guest-mode')?.value === 'true'

    if (!user && !isGuest) redirect('/login')

    let locations: Location[] = []

    if (user && !isGuest) {
        const { data: profile } = await supabase.from('profiles').select('onboarding_completed').eq('id', user.id).single()
        if (!profile?.onboarding_completed) redirect('/onboarding')

        // Fetch Root Locations
        const { data: locs } = await supabase
            .from('locations')
            .select('*')
            .is('parent_id', null)
            .eq('user_id', user.id)
            .order('name')
        locations = locs as Location[] || []
    }

    return (
        <div className="container p-4 pb-20">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold">Inventory {isGuest && '(Guest)'}</h1>
            </div>

            <InventoryView initialLocations={locations} initialItems={[]} isGuest={isGuest} />
        </div>
    )
}
