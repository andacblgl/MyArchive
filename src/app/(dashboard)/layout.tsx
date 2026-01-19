import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { MobileNav } from '@/components/layout/mobile-nav'

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = await createClient()
    const {
        data: { user },
    } = await supabase.auth.getUser()

    const { cookies } = await import('next/headers')
    const cookieStore = await cookies()
    const isGuest = cookieStore.get('guest-mode')?.value === 'true'

    if (!user && !isGuest) {
        redirect('/login')
    }

    // TODO: Add Sidebar/MobileNav and Onboarding check here or in sub-layouts
    // For now, checks are in specific pages or middleware

    return (
        <div className="flex min-h-screen flex-col bg-background">
            <div className="flex-1">
                {children}
            </div>
            <MobileNav />
        </div>
    )
}
