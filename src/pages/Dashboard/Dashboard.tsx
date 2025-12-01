import React from 'react'
import { Card, Col, Row, Table } from 'antd'
import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { CloudOutlined, BulbOutlined, PoweroffOutlined } from '@ant-design/icons'
import type { User } from '@/types/User'

const useLastUsers = () =>
    useQuery<User[]>({
        queryKey: ['last-users'],
        queryFn: async () => {
            const res = await fetch('http://localhost:50000/users?page=1&pageSize=5')
            if (!res.ok) throw new Error('Failed to load last users')
            const data = await res.json()
            return data.items
        },
    })

const useAllUsers = () =>
    useQuery<User[]>({
        queryKey: ['all-users'],
        queryFn: async () => {
            const res = await fetch('http://localhost:50000/users?page=1&pageSize=1000')
            if (!res.ok) throw new Error('Failed to load all users')
            const data = await res.json()
            return data.items
        },
    })

const Dashboard: React.FC = () => {
    const { data: lastUsers = [], isLoading: lastLoading } = useLastUsers()
    const { data: allUsers = [], isLoading: allLoading } = useAllUsers()

    const sortedLastUsers = [...lastUsers].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    )

    if (lastLoading || allLoading) return <div style={{ padding: 24 }}>Loading...</div>

    const stats = [
        {
            title: 'Total users',
            value: allUsers.length,
            description: 'Total registered accounts',
            icon: <CloudOutlined style={{ fontSize: 20, color: '#8C8C8C', marginRight: 150 }} />,
        },
        {
            title: 'Active users',
            value: allUsers.filter(u => u.status === 'active').length,
            description: 'Total active account',
            icon: <BulbOutlined style={{ fontSize: 20, color: '#8C8C8C', marginRight: 150  }} />,
        },
        {
            title: 'Inactive users',
            value: allUsers.filter(u => u.status !== 'active').length,
            description: 'Total inactive account',
            icon: <PoweroffOutlined style={{ fontSize: 20, color: '#8C8C8C', marginRight: 150  }} />,
        },
    ]

    const columns = [
        {
            title: 'Name',
            dataIndex: 'firstName',
            render: (_: string, record: User) => {
                const initials = `${record.firstName[0]}${record.lastName[0]}`
                return (
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                        <div
                            style={{
                                width: 40,
                                height: 40,
                                borderRadius: '50%',
                                background: '#FFA500',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 'bold',
                                color: '#fff',
                                fontSize: 14,
                            }}
                        >
                            {initials}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontWeight: 500 }}>{record.firstName} {record.lastName}</span>
                            <span style={{ fontSize: 12, color: '#8C8C8C' }}>{record.email}</span>
                        </div>
                    </div>
                )
            },
        },
        { title: 'Last activity', dataIndex: 'updatedAt', render: (date: string) => new Date(date).toLocaleDateString() },
    ]

    return (
        <div style={{ padding: '24px 40px' }}>
            <div style={{ marginBottom: 32, marginLeft: 48}}>
                <p style={{ fontSize: 14, color: '#8C8C8C', margin: 0 }}>Home</p>
                <h2 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>Welcome to UserManager</h2>
            </div>

            <Row gutter={16} style={{ marginBottom: 32, marginLeft: 36 }}>
                {stats.map(stat => (
                    <Col span={8} key={stat.title}>
                        <Card
                            style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.05)', position: 'relative' }}
                        >
                            <div style={{ position: 'absolute', top: 16, right: 16 }}>
                                {stat.icon}
                            </div>
                            <div style={{ fontSize: 14, color: '#1F1F1F', marginBottom: 8 }}>{stat.title}</div>
                            <div style={{ fontSize: 32, color: '#1F1F1F', fontWeight: 600, marginBottom: 8 }}>{stat.value}</div>
                            <div style={{ fontSize: 12, color: '#8C8C8C' }}>{stat.description}</div>
                        </Card>
                    </Col>
                ))}
            </Row>

            <Card
                title="Last active users"
                extra={<a href="/users/list" style={{ color: '#1890FF' }}>All users</a>}
                style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.05)', marginLeft: 36  }}
            >
                <Table
                    dataSource={sortedLastUsers}
                    columns={columns}
                    pagination={false}
                    rowKey="id"
                    style={{ marginTop: 16 }}
                    bordered={false}
                />
            </Card>
        </div>
    )
}


export const Route = createFileRoute('/')({
    component: Dashboard,
})
