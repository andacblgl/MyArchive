import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Package, MapPin } from 'lucide-react'

export default async function DashboardPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const { cookies } = await import('next/headers')
    const cookieStore = await cookies()
    const isGuest = cookieStore.get('guest-mode')?.value === 'true'

    if (!user && !isGuest) {
        redirect('/login')
    }

    let itemsCount = 0
    let locationsCount = 0

    if (user && !isGuest) {
        const { data: profile } = await supabase
            .from('profiles')
            .select('onboarding_completed')
            .eq('id', user.id)
            .single()

        if (!profile?.onboarding_completed) {
            redirect('/onboarding')
        }

        // Fetch Stats
        const { count: iCount } = await supabase.from('items').select('*', { count: 'exact', head: true })
        const { count: lCount } = await supabase.from('locations').select('*', { count: 'exact', head: true })
        itemsCount = iCount || 0
        locationsCount = lCount || 0
    }

    return (
        <div className="container p-4 pb-20">
            <h1 className="text-2xl font-bold mb-6">Dashboard {isGuest && '(Guest)'}</h1>

            <div className="grid gap-4 md:grid-cols-2">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Items</CardTitle>
                        <Package className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{isGuest ? 'Local Only' : itemsCount}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Locations</CardTitle>
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{isGuest ? 'Local Only' : locationsCount}</div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
