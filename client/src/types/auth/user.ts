


export interface Role {
    _id: string;
    title: string;
    slug: string;
    description?: string;
    permissions: string[];
}

export interface User {
    _id: string;
    username: string;
    email?: string;
    full_name?: string;
    phone?: string | null;
    roles: Role[];
    permissions: string[];
    is_superuser: boolean;
    last_login?: string;
    createdAt?: string;
}