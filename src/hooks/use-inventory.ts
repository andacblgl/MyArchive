import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createItem, createLocation } from '@/actions/mutations'
import { toast } from 'sonner'
import { Item, Location } from '@/types'

const GUEST_STORAGE_KEY = 'myarchive-guest-data'

export function useInventory(isGuest: boolean, locationId?: string, initialLocations: Location[] = [], initialItems: Item[] = []) {
    const queryClient = useQueryClient()
    const [guestData, setGuestData] = useState<{ items: Item[]; locations: Location[] }>({ items: [], locations: [] })

    // Load guest data on mount
    useEffect(() => {
        if (isGuest) {
            const stored = localStorage.getItem(GUEST_STORAGE_KEY)
            if (stored) {
                // eslint-disable-next-line react-hooks/set-state-in-effect
                setGuestData(JSON.parse(stored))
            }
        }
    }, [isGuest])

    const saveGuestData = (newData: { items: Item[]; locations: Location[] }) => {
        setGuestData(newData)
        localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(newData))
    }

    // --- Authenticated Mode (React Query) ---
    const locationsKey = ['locations', locationId || 'root']
    const itemsKey = ['items', locationId || 'root']

    const authLocationsQuery = useQuery({
        queryKey: locationsKey,
        initialData: initialLocations,
        enabled: !isGuest,
        staleTime: Infinity,
    })

    const authItemsQuery = useQuery({
        queryKey: itemsKey,
        initialData: initialItems,
        enabled: !isGuest,
        staleTime: Infinity,
    })

    // --- mutations ---
    const addItemMutation = useMutation({
        mutationFn: createItem,
        onMutate: async (newItemFormData) => {
            await queryClient.cancelQueries({ queryKey: itemsKey })
            const previousItems = queryClient.getQueryData(itemsKey)
            const newItem = {
                id: 'temp-' + Date.now(),
                name: newItemFormData.get('name') as string,
                quantity: parseInt(newItemFormData.get('quantity') as string) || 1,
                category: newItemFormData.get('category') as string,
                location_id: locationId || null,
                created_at: new Date().toISOString(),
            }
            queryClient.setQueryData(itemsKey, (old: Item[] = []) => [...old, newItem])
            toast.success('Item added')
            return { previousItems }
        },
        onError: (err, newTodo, context) => {
            queryClient.setQueryData(itemsKey, context?.previousItems)
            toast.error('Failed to add item')
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: itemsKey })
        },
    })

    const addLocationMutation = useMutation({
        mutationFn: createLocation,
        onMutate: async (newLocFormData) => {
            await queryClient.cancelQueries({ queryKey: locationsKey })
            const previousLocations = queryClient.getQueryData(locationsKey)
            const newLoc = {
                id: 'temp-' + Date.now(),
                name: newLocFormData.get('name') as string,
                type: newLocFormData.get('type') as string,
                parent_id: locationId || null,
                created_at: new Date().toISOString(),
            }
            queryClient.setQueryData(locationsKey, (old: Location[] = []) => [...old, newLoc])
            toast.success('Location created')
            return { previousLocations }
        },
        onError: (err, vars, context) => {
            queryClient.setQueryData(locationsKey, context?.previousLocations)
            toast.error('Failed to create location')
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: locationsKey })
        },
    })

    // --- Combined Accessors ---

    const locations = isGuest
        ? guestData.locations.filter(l => (locationId ? l.parent_id === locationId : !l.parent_id))
        : authLocationsQuery.data

    const items = isGuest
        ? guestData.items.filter(i => (locationId ? i.location_id === locationId : !i.location_id))
        : authItemsQuery.data

    const addItem = async (formData: FormData) => {
        if (isGuest) {
            const name = formData.get('name') as string
            const quantity = parseInt(formData.get('quantity') as string) || 1
            const category = formData.get('category') as string

            const newItem: Item = {
                id: 'guest-' + Date.now(),
                name,
                quantity,
                category,
                location_id: locationId || null,
                created_at: new Date().toISOString(),
            }

            const newItems = [...guestData.items, newItem]
            saveGuestData({ ...guestData, items: newItems })
            toast.success('Item added (Guest)')
        } else {
            if (locationId) formData.append('locationId', locationId)
            addItemMutation.mutate(formData)
        }
    }

    const addLocation = async (formData: FormData) => {
        if (isGuest) {
            const name = formData.get('name') as string
            const type = formData.get('type') as string

            const newLoc: Location = {
                id: 'guest-loc-' + Date.now(),
                name,
                type,
                parent_id: locationId || null,
                created_at: new Date().toISOString(),
            }

            const newLocations = [...guestData.locations, newLoc]
            saveGuestData({ ...guestData, locations: newLocations })
            toast.success('Location created (Guest)')
        } else {
            if (locationId) formData.append('parentId', locationId)
            addLocationMutation.mutate(formData)
        }
    }

    return {
        locations,
        items,
        addItem,
        addLocation
    }
}
