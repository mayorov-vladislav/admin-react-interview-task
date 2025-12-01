export interface User {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    status: string;
    createdAt: string;
    updatedAt: string;
    address: string | UserAddress;
    account: string | UserAccount;
}

export interface UserAddress  {
    street: string;
    city: string;
    zip: string;
    country: string;
}

export interface UserAccount {
    balance: string | number;
    currency: string;
}