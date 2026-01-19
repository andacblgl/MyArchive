'use client'

import Link from 'next/link'
import { Card, CardHeader } from '@/components/ui/card'
import { ChevronRight, Folder, Package, Plus } from 'lucide-react'
import { Drawer } from 'vaul'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useInventory } from '@/hooks/use-inventory'
import { Item, Location } from '@/types'

interface InventoryViewProps {
    locationId?: string
    initialLocations?: Location[]
    initialItems?: Item[]
    isGuest?: boolean
}

export function InventoryView({ locationId, initialLocations = [], initialItems = [], isGuest = false }: InventoryViewProps) {
    const [open, setOpen] = useState(false)
    const [activeTab, setActiveTab] = useState<'item' | 'location'>(locationId ? 'item' : 'location')

    const { locations, items, addItem, addLocation } = useInventory(isGuest, locationId, initialLocations, initialItems)

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        const formData = new FormData(e.currentTarget)

        if (activeTab === 'item') {
            await addItem(formData)
        } else {
            await addLocation(formData)
        }
        setOpen(false)
    }

    // Helper for rendering
    // optimisitc items (temp-) are not clickable until confirmed (server mode)
    // guest items (guest-) are local but fully functional, so they SHOULD be clickable.
    const isOptimistic = (id: string) => id.startsWith('temp-')

    return (
        <div className="space-y-6">
            {/* Locations */}
            {(locations?.length ?? 0) > 0 && (
                <div className="space-y-2">
                    <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Locations</h2>
                    <div className="grid gap-2">
                        {locations?.map((sub: Location) => (
                            <Link key={sub.id} href={isOptimistic(sub.id) ? '#' : `/inventory/${sub.id}`} className={isOptimistic(sub.id) ? 'pointer-events-none opacity-70' : ''}>
                                <Card className="hover:bg-accent transition-colors">
                                    <CardHeader className="flex flex-row items-center justify-between p-3">
                                        <div className="flex items-center gap-3">
                                            <Folder className="h-4 w-4 text-blue-500" />
                                            <span className="font-medium">{sub.name}</span>
                                        </div>
                                        {!isOptimistic(sub.id) && <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                                    </CardHeader>
                                </Card>
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            {/* Items */}
            {(items?.length ?? 0) > 0 && (
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Items</h2>
                    </div>
                    <div className="grid gap-2">
                        {items?.map((item: Item) => (
                            <Card key={item.id} className={isOptimistic(item.id) ? '' : ''}>
                                <CardHeader className="flex flex-row items-center justify-between p-3">
                                    <div className="flex items-center gap-3">
                                        <Package className="h-4 w-4 text-orange-500" />
                                        <div>
                                            <div className="font-medium">{item.name}</div>
                                            <div className="text-xs text-muted-foreground">Qty: {item.quantity}</div>
                                        </div>
                                    </div>
                                </CardHeader>
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            {/* Empty States */}
            {!locations?.length && !items?.length && (
                <div className="text-center text-muted-foreground py-10 border border-dashed rounded-lg">
                    Empty here. Add something!
                </div>
            )}

            {/* Floating Action Button & Drawer */}
            <Drawer.Root open={open} onOpenChange={setOpen}>
                <Drawer.Trigger asChild>
                    <Button size="icon" className="fixed bottom-20 right-4 h-14 w-14 rounded-full shadow-lg z-40">
                        <Plus className="h-6 w-6" />
                    </Button>
                </Drawer.Trigger>
                <Drawer.Portal>
                    <Drawer.Overlay className="fixed inset-0 bg-black/40" />
                    <Drawer.Content className="bg-background flex flex-col rounded-t-[10px] h-[90%] mt-24 fixed bottom-0 left-0 right-0 z-50">
                        <div className="p-4 bg-background rounded-t-[10px] flex-1 overflow-auto">
                            <div className="mx-auto w-12 h-1.5 flex-shrink-0 rounded-full bg-muted mb-8" />

                            <div className="max-w-md mx-auto">
                                <div className="flex gap-4 mb-6">
                                    {locationId && (
                                        <button
                                            type="button"
                                            onClick={() => setActiveTab('item')}
                                            className={`flex-1 pb-2 border-b-2 font-medium ${activeTab === 'item' ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground'}`}
                                        >
                                            New Item
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('location')}
                                        className={`flex-1 pb-2 border-b-2 font-medium ${activeTab === 'location' ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground'}`}
                                    >
                                        New Location
                                    </button>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Name</Label>
                                        <Input name="name" id="name" required placeholder={activeTab === 'item' ? "Blue Shirt" : "Living Room"} />
                                    </div>

                                    {activeTab === 'item' && (
                                        <>
                                            <div className="space-y-2">
                                                <Label htmlFor="quantity">Quantity</Label>
                                                <Input name="quantity" type="number" defaultValue="1" min="1" />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="category">Category</Label>
                                                <Input name="category" defaultValue="General" />
                                            </div>
                                        </>
                                    )}

                                    {activeTab === 'location' && (
                                        <div className="space-y-2">
                                            <Label htmlFor="type">Type</Label>
                                            <select name="type" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background" defaultValue="container">
                                                <option value="room">Room</option>
                                                <option value="furniture">Furniture</option>
                                                <option value="container">Container</option>
                                            </select>
                                        </div>
                                    )}

                                    <Button type="submit" className="w-full mt-6">
                                        Save
                                    </Button>
                                </form>
                            </div>
                        </div>
                    </Drawer.Content>
                </Drawer.Portal>
            </Drawer.Root>
        </div>
    )
}
