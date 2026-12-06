// src/api/orderApi.js
// Client untuk order-service melalui API Gateway.

import { request } from './http'

const BASE_URL =
  import.meta.env.VITE_ORDER_URL ??
  import.meta.env.VITE_PRODUCT_URL ??
  'http://localhost:8080'

export const checkoutOrder = (userId) =>
  request(BASE_URL, '/orders', {
    method: 'POST',
    body: { user_id: userId },
  }).then((res) => res.data)

export const getUserOrders = (userId, status = '') => {
  const query = status ? `?status=${encodeURIComponent(status)}` : ''
  return request(BASE_URL, `/orders/user/${userId}${query}`).then(
    (res) => res.data,
  )
}

export const getAllOrders = () =>
  request(BASE_URL, '/orders').then((res) => res.data)

export const getOrder = (id) =>
  request(BASE_URL, `/orders/${id}`).then((res) => res.data)

export const payOrder = (id) =>
  request(BASE_URL, `/orders/${id}/pay`, {
    method: 'PATCH',
  }).then((res) => res.data)
