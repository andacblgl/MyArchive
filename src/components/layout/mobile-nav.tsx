'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Package, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
    { href: '/dashboard', icon: Home, label: 'Home' },
    { href: '/inventory', icon: Package, label: 'Inventory' },
    // { href: '/search', icon: Search, label: 'Search' },
    { href: '/settings', icon: Settings, label: 'Settings' },
]

export function MobileNav() {
    const pathname = usePathname()

    // Don't show on onboarding
    if (pathname === '/onboarding') return null

    return (
        <div className="fixed bottom-0 left-0 z-50 w-full border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 lg:hidden">
            <nav className="flex h-16 items-center justify-around px-2">
                {navItems.map(({ href, icon: Icon, label }) => {
                    const isActive = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
                    return (
                        <Link
                            key={href}
                            href={href}
                            className={cn(
                                "flex flex-col items-center justify-center space-y-1 p-2 text-xs font-medium transition-colors hover:text-primary",
                                isActive ? "text-primary" : "text-muted-foreground"
                            )}
                        >
                            <Icon className="h-5 w-5" />
                            <span>{label}</span>
                        </Link>
                    )
                })}
            </nav>
        </div>
    )
}
