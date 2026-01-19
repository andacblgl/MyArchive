import Link from 'next/link'
import { ChevronRight, Home } from 'lucide-react'
import { cn } from '@/lib/utils'

interface BreadcrumbItem {
    id: string
    name: string
}

interface BreadcrumbsProps {
    items: BreadcrumbItem[]
    className?: string
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
    return (
        <nav className={cn("flex items-center text-sm text-muted-foreground overflow-x-auto whitespace-nowrap scrollbar-hide", className)}>
            <Link href="/inventory" className="hover:text-foreground transition-colors flex items-center">
                <Home className="w-4 h-4" />
            </Link>

            {items.map((item) => (
                <div key={item.id} className="flex items-center">
                    <ChevronRight className="w-4 h-4 mx-1" />
                    <Link href={`/inventory/${item.id}`} className="hover:text-foreground transition-colors font-medium">
                        {item.name}
                    </Link>
                </div>
            ))}
        </nav>
    )
}
