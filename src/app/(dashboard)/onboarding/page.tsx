'use client'

import { seedLocations } from '@/actions/inventory'
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Briefcase, Home, PackageOpen } from 'lucide-react'
import { useTransition } from 'react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

export default function OnboardingPage() {
    const [isPending, startTransition] = useTransition()

    const handleSelect = (template: 'home' | 'office' | 'empty') => {
        startTransition(async () => {
            try {
                await seedLocations(template)
                toast.success('Setup complete!')
            } catch (error) {
                toast.error(error instanceof Error ? error.message : 'Failed to setup profile')
            }
        })
    }

    return (
        <div className="container flex min-h-[80vh] flex-col items-center justify-center max-w-4xl py-10 px-4">
            <div className="text-center mb-10">
                <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome to MyArchive</h1>
                <p className="text-muted-foreground">Select a template to initialize your inventory structure.</p>
            </div>

            <div className="grid gap-6 md:grid-cols-3 w-full">
                <Card
                    className={cn("cursor-pointer hover:border-primary transition-all hover:shadow-lg", isPending && "opacity-50 pointer-events-none")}
                    onClick={() => handleSelect('home')}
                >
                    <CardHeader>
                        <Home className="w-10 h-10 mb-2 text-primary" />
                        <CardTitle>Home</CardTitle>
                        <CardDescription>Living Room, Kitchen, Bedroom, Garage</CardDescription>
                    </CardHeader>
                </Card>

                <Card
                    className={cn("cursor-pointer hover:border-primary transition-all hover:shadow-lg", isPending && "opacity-50 pointer-events-none")}
                    onClick={() => handleSelect('office')}
                >
                    <CardHeader>
                        <Briefcase className="w-10 h-10 mb-2 text-primary" />
                        <CardTitle>Office</CardTitle>
                        <CardDescription>Desk, Supply Closet, Meeting Room</CardDescription>
                    </CardHeader>
                </Card>

                <Card
                    className={cn("cursor-pointer hover:border-primary transition-all hover:shadow-lg", isPending && "opacity-50 pointer-events-none")}
                    onClick={() => handleSelect('empty')}
                >
                    <CardHeader>
                        <PackageOpen className="w-10 h-10 mb-2 text-primary" />
                        <CardTitle>Empty</CardTitle>
                        <CardDescription>Start from scratch with no locations</CardDescription>
                    </CardHeader>
                </Card>
            </div>
        </div>
    )
}
