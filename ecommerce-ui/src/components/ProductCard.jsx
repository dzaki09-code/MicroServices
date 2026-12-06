// src/components/ProductCard.jsx
import { Link } from 'react-router-dom'
import { formatRupiah } from '../utils/format'
import { getProductImageSrc } from '../utils/productImage'
import StarRating from './StarRating'

export default function ProductCard({ product }) {
  const { id, name, price, stock, rating, image } = product

  return (
    <article className="product-card">
      <Link to={`/products/${id}`} className="product-card-media" aria-label={name}>
        {image ? (
          <img
            src={getProductImageSrc(image)}
            alt={name}
            loading="lazy"
          />
        ) : (
          <span className="image-missing">Gambar tidak tersedia</span>
        )}
      </Link>

      <div className="product-card-body">
        <div className="product-card-top">
          <h3 className="product-card-title">
            <Link to={`/products/${id}`}>{name}</Link>
          </h3>
          {stock > 0 ? (
            <span className="stock-pill in-stock">Stok {stock}</span>
          ) : (
            <span className="stock-pill out-stock">Habis</span>
          )}
        </div>

        <p className="product-card-price">{formatRupiah(price)}</p>

        <div className="product-card-rating">
          {rating ? (
            <StarRating
              average={rating.average_rating}
              total={rating.total_reviews}
            />
          ) : (
            <span className="muted">Belum ada ulasan</span>
          )}
        </div>
      </div>
    </article>
  )
}
