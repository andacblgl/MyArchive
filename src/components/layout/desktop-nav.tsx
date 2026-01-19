'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Package, Settings, Archive } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
    { href: '/dashboard', icon: Home, label: 'Home' },
    { href: '/inventory', icon: Package, label: 'Inventory' },
    { href: '/settings', icon: Settings, label: 'Settings' },
]

export function DesktopNav() {
    const pathname = usePathname()

    // Don't show on onboarding
    if (pathname === '/onboarding') return null

    return (
        <div className="hidden border-r bg-muted/40 lg:block min-h-screen w-64 lg:fixed lg:inset-y-0 lg:z-0">
            <div className="flex h-full max-h-screen flex-col gap-2">
                <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
                    <Link href="/" className="flex items-center gap-2 font-semibold">
                        <Archive className="h-6 w-6" />
                        <span className="">MyArchive</span>
                    </Link>
                </div>
                <div className="flex-1">
                    <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
                        {navItems.map(({ href, icon: Icon, label }) => {
                            const isActive = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
                            return (
                                <Link
                                    key={href}
                                    href={href}
                                    className={cn(
                                        "flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary",
                                        isActive ? "bg-muted text-primary" : "text-muted-foreground"
                                    )}
                                >
                                    <Icon className="h-4 w-4" />
                                    {label}
                                </Link>
                            )
                        })}
                    </nav>
                </div>
            </div>
        </div>
    )
}
