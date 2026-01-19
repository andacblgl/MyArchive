import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowRight, Box } from 'lucide-react'

export default function LandingPage() {
    return (
        <div className="flex min-h-screen flex-col bg-background">
            <header className="flex h-16 items-center justify-between border-b px-6 lg:px-10">
                <div className="flex items-center gap-2 font-bold text-xl">
                    <Box className="h-6 w-6" />
                    <span>MyArchive</span>
                </div>
                <div className="flex items-center gap-4">
                    <Link href="/login">
                        <Button variant="ghost">Login</Button>
                    </Link>
                    <Link href="/signup">
                        <Button>Get Started</Button>
                    </Link>
                </div>
            </header>

            <main className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                <div className="max-w-3xl space-y-8">
                    <div className="space-y-4">
                        <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">
                            Organize Your World, <br className="hidden sm:inline" />
                            <span className="text-primary">One Item at a Time.</span>
                        </h1>
                        <p className="text-xl text-muted-foreground max-w-[600px] mx-auto">
                            A personal inventory system designed to help you track, manage, and find your belongings effortlessly.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link href="/signup">
                            <Button size="lg" className="h-12 px-8 text-base">
                                Start for Free
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </Link>
                        <Link href="/login">
                            <Button size="lg" variant="outline" className="h-12 px-8 text-base">
                                Log In
                            </Button>
                        </Link>
                    </div>

                    <form action={async () => {
                        'use server'
                        const { continueAsGuest } = await import('@/actions/auth')
                        await continueAsGuest()
                    }}>
                        <Button variant="link" className="text-muted-foreground mt-4">
                            Use without login
                        </Button>
                    </form>
                </div>
            </main>

            <footer className="border-t py-6 text-center text-sm text-muted-foreground">
                © {new Date().getFullYear()} MyArchive. All rights reserved.
            </footer>
        </div>
    )
}
