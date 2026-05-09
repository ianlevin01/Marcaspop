import { ShoppingCart, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { imgUrl } from '../../utils/api.js';

function fmt(n) {
  return '$' + Number(n).toLocaleString('es-AR', { minimumFractionDigits: 0 });
}

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const img = imgUrl(product.images?.[0]?.image_url);

  return (
    <div className="product-card">
      <Link to={`/productos/${product.id}`} className="product-card-image">
        {img
          ? <img src={img} alt={product.name} loading="lazy" />
          : <div className="product-card-img-placeholder">📦</div>
        }
        {product.presentation_video_url && (
          <div className="product-card-video-badge">▶</div>
        )}
      </Link>

      <div className="product-card-body">
        <Link to={`/marcas/${product.brand_slug}`} className="product-card-brand">{product.brand_name}</Link>
        <Link to={`/productos/${product.id}`} className="product-card-name-link">
          <div className="product-card-name">{product.name}</div>
        </Link>
        {product.category && <div className="product-card-category">{product.category}</div>}

        <div className="product-price-row">
          <span className="product-price-unit">{fmt(product.price_per_unit)}</span>
          <span className="product-price-label"> / unidad</span>
        </div>

        <div className="product-bundle-row">
          <span>Bulto de {product.quantity_per_bundle} unidades</span>
        </div>

        <div className="product-bundle-total">
          Bulto: {fmt(product.price_per_unit * product.quantity_per_bundle)}
        </div>

        <div className="product-card-footer">
          <button
            className="add-to-cart-btn"
            onClick={() => addItem(product)}
          >
            <ShoppingCart />
            Agregar bulto
          </button>
        </div>
      </div>
    </div>
  );
}
