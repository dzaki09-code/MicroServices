// src/api/aggregate.js 
// Penggabungan data dari beberapa service dilakukan di sini, di dalam browser.
// Tidak ada satu pun service yanng tahu bentuk dat gabungan ini, jadi frontend
// yang harus memanggil satu per satu lalau menyatukannya sendiri 

import { getCart } from './cartApi'
import { getProduct, getProducts } from './productApi'
import { getProductReviews } from './reviewApi'

//Daftar produk beserta ringkasan rating
//1 panggilan ke product-service, lalu 1 panggilan ke review-service untuk SETIAP produk

export async function getProductsWithRating() {
    const products = await getProducts()
    return Promise.all(
        products.map(async (product) => {
            try {
                const reviews = await getProductReviews(product.id)
                return { ...product, rating: reviews.summary }
            } catch {
                return product
            }
        }),
    )
}

export async function getProductDetail(productId) {
    const [productResult, reviewResult] = await Promise.allSettled([
        getProduct(productId),
        getProductReviews(productId),
    ])

    if (productResult.status === 'rejected') throw productResult.reason

    return {
        product: productResult.value,
        reviews: reviewResult.status === 'fulfilled' ? reviewResult.value : null,
    }
}

// isi keranjang beserta nama dan harga tiap produk.
// Cart-service hanya menyimpan product_id, jadi detail produk diambil satu per satu

export async function getCartDetail(userId) {
    const cart = await getCart(userId)

    const items = await Promise.all(
        cart.items.map(async (item) => {
            try {
                const product = await getProduct(item.product_id)
                return { ...item, product }
            } catch {
                // produk sudah dihapus, atau product-service sedang bermasalah.
                return { ...item, product: null }
            }
        }),
    )

    const totalPrice = items.reduce(
        (sum, item) =>
            item.product ? sum + Number(item.product.price) * item.quantity : sum,
        0,
    )

    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)

    return { items, totalPrice, totalItems }
}