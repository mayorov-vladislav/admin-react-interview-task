import { useQuery } from '@tanstack/react-query'
import type { User } from '@/types/User'

export const useUsers = (page = 1, pageSize = 10) =>
    useQuery<User[]>({
        queryKey: ['users', page, pageSize],
        queryFn: async () => {
            const res = await fetch(`http://localhost:50000/users?page=${page}&pageSize=${pageSize}`)
            if (!res.ok) throw new Error('Failed to load users')
            const data = await res.json()
            return data.items
        },
    })
