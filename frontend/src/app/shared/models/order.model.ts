export interface Order {
    id: string;
    customerId: string;
    customerName: string;
    total: number;
    status: OrderStatus;
    createdAt: Date;
    items: OrderItem[];
}

export interface OrderItem {
    productId: string;
    productName: string;
    productSku: string;
    quantity: number;
    unitPrice: number;
    total: number;
}

export enum OrderStatus {
    Created = 0,
    Paid = 1,
    Cancelled = 2
}