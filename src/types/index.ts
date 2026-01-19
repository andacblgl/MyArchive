export interface Item {
    id: string
    name: string
    quantity: number
    category: string
    location_id: string | null
    created_at: string
}

export interface Location {
    id: string
    name: string
    type: string
    parent_id: string | null
    created_at: string
}
