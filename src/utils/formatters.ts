import type { UserAddress } from '@/types/User'

export function formatAddress(address: string | UserAddress): string {
    if (typeof address === 'string') return address

    return [address.street, address.city, address.zip, address.country]
        .filter(Boolean)
        .join(', ')
}
