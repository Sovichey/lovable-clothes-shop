export interface User {
  id: number
  email: string
  firstName: string
  lastName: string
  phone?: string
  createdAt: string
}

export interface Category {
  id: number
  name: string
  slug: string
  description?: string
  parentId?: number
}

export interface Product {
  id: number
  name: string
  slug: string
  description: string
  shortDescription?: string
  price: number
  salePrice?: number
  sku: string
  categoryId: number
  brand?: string
  material?: string
  careInstructions?: string
  isActive: boolean
  featured: boolean
  images: ProductImage[]
  variants: ProductVariant[]
  category?: Category
  averageRating?: number
  reviewCount?: number
}

export interface ProductImage {
  id: number
  productId: number
  imageUrl: string
  altText?: string
  color?: string
  sortOrder: number
  isPrimary: boolean
}

export interface ProductVariant {
  id: number
  productId: number
  size: string
  color: string
  colorHex?: string
  stockQuantity: number
  additionalPrice: number
  skuVariant: string
}

export interface CartItem {
  id: number
  userId: number
  productId: number
  variantId: number
  quantity: number
  product: Product
  variant: ProductVariant
}

export interface Order {
  id: number
  userId: number
  orderNumber: string
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled"
  subtotal: number
  taxAmount: number
  shippingAmount: number
  totalAmount: number
  createdAt: string
  items: OrderItem[]
}

export interface OrderItem {
  id: number
  orderId: number
  productId: number
  variantId: number
  quantity: number
  unitPrice: number
  totalPrice: number
  product: Product
  variant: ProductVariant
}

export interface Review {
  id: number
  productId: number
  userId: number
  rating: number
  title?: string
  comment?: string
  isVerifiedPurchase: boolean
  createdAt: string
  user: User
}

export interface FilterOptions {
  categories?: string[]
  sizes?: string[]
  colors?: string[]
  materials?: string[]
  priceRange?: [number, number]
  sortBy?: "name" | "price-asc" | "price-desc" | "newest" | "rating"
}
