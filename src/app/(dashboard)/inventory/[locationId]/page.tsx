import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Breadcrumbs } from '@/components/features/breadcrumbs'
import { InventoryView } from '@/components/features/inventory-view'
import { SupabaseClient } from '@supabase/supabase-js'
import { Item, Location } from '@/types'

// Helper to fetch path recursively (MVP approach)
async function getLocationPath(supabase: SupabaseClient, locationId: string) {
    const path = []
    let currentId = locationId

    for (let i = 0; i < 10; i++) {
        const { data } = await supabase
            .from('locations')
            .select('id, name, parent_id')
            .eq('id', currentId)
            .single()

        if (!data) break
        path.unshift({ id: data.id, name: data.name })

        if (!data.parent_id) break
        currentId = data.parent_id
    }

    return path
}

// Next.js 15+ params are promises
export default async function LocationPage({ params }: { params: Promise<{ locationId: string }> }) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const { cookies } = await import('next/headers')
    const cookieStore = await cookies()
    const isGuest = cookieStore.get('guest-mode')?.value === 'true'

    if (!user && !isGuest) redirect('/login')

    const { locationId } = await params

    let location: Location = { id: locationId, name: 'Guest Location', parent_id: null, type: 'container', created_at: new Date().toISOString() } // Placeholder
    let path: { id: string, name: string }[] = []
    let subLocations: Location[] = []
    let items: Item[] = []

    if (user && !isGuest) {
        // 1. Fetch Current Location
        const { data: loc, error } = await supabase
            .from('locations')
            .select('*')
            .eq('id', locationId)
            .single()

        if (error || !loc) {
            return <div>Location not found</div>
        }
        location = loc as Location

        // 2. Fetch Path
        path = await getLocationPath(supabase, locationId)

        // 3. Fetch Sub-locations
        const { data: sub } = await supabase
            .from('locations')
            .select('*')
            .eq('parent_id', locationId)
            .order('name')
        subLocations = sub as Location[] || []

        // 4. Fetch Items
        const { data: i } = await supabase
            .from('items')
            .select('*')
            .eq('location_id', locationId)
            .order('name')
        items = i as Item[] || []
    } else {
        // Guest mode - path is tricky on server. 
        // We might need client-side breadcrumbs or just show "Back"
        // For now, empty path.
    }

    return (
        <div className="container p-4 pb-20 space-y-4">
            <Breadcrumbs items={path} />

            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">{location.name}</h1>
            </div>

            <InventoryView
                locationId={locationId}
                initialLocations={subLocations || []}
                initialItems={items || []}
                isGuest={isGuest}
            />
        </div>
    )
}
