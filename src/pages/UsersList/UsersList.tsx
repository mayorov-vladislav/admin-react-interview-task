// UsersList.tsx
import React, { useMemo, useState, useEffect } from 'react'
import { Table, Select, Card, Row, Col } from 'antd'
import type { ColumnsType, TableProps } from 'antd/es/table'
import type { User } from '@/types/User'
import { formatAddress } from '@/utils/formatters'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute, useRouter } from '@tanstack/react-router'

const { Option } = Select

type UsersListSearchParams = {
    status?: 'all' | 'active' | 'inactive' | 'pending'
}

const useAllUsers = () =>
    useQuery<User[]>({
        queryKey: ['all-users'],
        queryFn: async () => {
            const res = await fetch('http://localhost:50000/users?page=1&pageSize=1000')
            if (!res.ok) throw new Error('Failed to load users')
            const data = await res.json()
            return data.items
        },
    })

const UsersList: React.FC = () => {
    const router = useRouter()
    const search = router.state.location.search as UsersListSearchParams

    const { data: users = [], isLoading } = useAllUsers()

    const [statusFilter, setStatusFilter] = useState<UsersListSearchParams['status']>(
        search.status || 'all'
    )

    useEffect(() => {
        if (search.status && search.status !== statusFilter) {
            setStatusFilter(search.status)
        }
    }, [search.status])

    const [sorterState, setSorterState] = useState<{
        field?: string
        order?: 'ascend' | 'descend'
    }>({})

    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 50,
    })

    const filteredUsers = useMemo(() => {
        if (statusFilter === 'all') return users
        return users.filter(u => u.status === statusFilter)
    }, [users, statusFilter])

    const handleTableChange: TableProps<User>['onChange'] = (paginationObj, _filters, sorter) => {
        setPagination({
            current: paginationObj.current || 1,
            pageSize: paginationObj.pageSize || 50,
        })

        if (!Array.isArray(sorter)) {
            setSorterState({
                field: sorter.field as string,
                order: sorter.order as 'ascend' | 'descend',
            })
        }
    }

    const columns: ColumnsType<User> = [
        {
            title: 'Full Name',
            dataIndex: 'firstName',
            render: (_: string, record: User) => `${record.firstName} ${record.lastName}`,
            sorter: (a, b) => a.firstName.localeCompare(b.firstName),
            sortOrder: sorterState.field === 'firstName' ? sorterState.order : null,
        },
        { title: 'Email', dataIndex: 'email' },
        { title: 'Status', dataIndex: 'status' },
        {
            title: 'Address',
            dataIndex: 'address',
            render: (address: User['address']) => formatAddress(address),
        },
        {
            title: 'Balance',
            dataIndex: 'account',
            render: (account: User['account']) => {
                if (!account) return '-'
                const balance =
                    typeof account === 'string'
                        ? account
                        : typeof account.balance === 'string'
                            ? parseFloat(account.balance)
                            : account.balance
                const currency = typeof account === 'object' ? account.currency || 'USD' : ''
                return `${balance} ${currency}`
            },
            sorter: (a, b) => {
                const getBalance = (user: User) =>
                    typeof user.account === 'object'
                        ? typeof user.account.balance === 'string'
                            ? parseFloat(user.account.balance)
                            : user.account.balance
                        : 0
                return getBalance(a) - getBalance(b)
            },
            sortOrder: sorterState.field === 'account' ? sorterState.order : null,
        },
        {
            title: 'Created At',
            dataIndex: 'createdAt',
            render: (date: string) => new Date(date).toLocaleDateString(),
            sorter: (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
            sortOrder: sorterState.field === 'createdAt' ? sorterState.order : null,
        },
    ]

    if (isLoading) return <div className="tw-p-4">Loading...</div>

    return (
        <Card className="tw-p-4" title="Users List">
            <Row style={{ marginBottom: 16 }}>
                <Col>
                    <Select
                        value={statusFilter}
                        onChange={value => {

                            router.navigate({
                                route: Route,
                                // @ts-ignore
                                search: { status: value },
                                replace: true,
                            })
                            setStatusFilter(value)
                            setPagination(prev => ({ ...prev, current: 1 }))
                        }}
                        style={{ width: 200 }}
                    >
                        <Option value="all">All</Option>
                        <Option value="active">Active</Option>
                        <Option value="inactive">Inactive</Option>
                        <Option value="pending">Pending</Option>
                    </Select>
                </Col>
            </Row>

            <Table
                key={statusFilter}
                columns={columns}
                dataSource={filteredUsers}
                rowKey="id"
                pagination={{
                    ...pagination,
                    showSizeChanger: true,
                    pageSizeOptions: ['10', '20', '50', '100'],
                }}
                onChange={handleTableChange}
            />
        </Card>
    )
}

// @ts-ignore
export const Route = createFileRoute<{}, UsersListSearchParams>('/users/list')({
    component: UsersList,
})
