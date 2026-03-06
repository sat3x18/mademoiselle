import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useStoreSettings } from "@/hooks/useStoreSettings";
import { formatPrice } from "@/lib/formatPrice";
interface Product {
  id: string;
  slug?: string;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number;
  image: string;
  isNew?: boolean;
  isSale?: boolean;
}

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const { settings } = useStoreSettings();
  
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const productUrl = `/product/${product.slug || product.id}`;

  const toggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to add items to your wishlist.",
        variant: "destructive",
      });
      return;
    }

    if (isWishlisted) {
      await supabase
        .from('wishlist_items')
        .delete()
        .eq('user_id', user.id)
        .eq('product_id', product.id);
      setIsWishlisted(false);
      toast({ title: "Removed from wishlist" });
    } else {
      await supabase
        .from('wishlist_items')
        .insert({
          user_id: user.id,
          product_id: product.id,
          product_name: product.name,
          product_price: product.price,
          product_image: product.image,
        });
      setIsWishlisted(true);
      toast({ title: "Added to wishlist" });
    }
  };

  return (
    <div className="product-card group">
      <Link to={productUrl}>
        {/* Image Container */}
        <div className="product-card-image relative">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          
          {/* Badges - Smaller on mobile */}
          {product.isSale && discount > 0 && (
            <span className="absolute top-2 left-2 sm:top-4 sm:left-4 px-2 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-xs tracking-wider uppercase bg-destructive text-destructive-foreground">
              -{discount}%
            </span>
          )}
          {product.isNew && (
            <span className="absolute top-2 right-2 sm:top-4 sm:right-4 px-2 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-xs tracking-wider uppercase bg-primary text-primary-foreground">
              New
            </span>
          )}

          {/* Quick actions - Hidden on mobile */}
          <div className="absolute bottom-4 left-4 right-4 hidden sm:flex justify-between items-end opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
            <Link to={productUrl} className="btn-gold text-[10px] py-3 px-6">
              View Product
            </Link>
          </div>
        </div>
      </Link>

      {/* Info - Compact on mobile */}
      <div className="mt-2 sm:mt-4 flex justify-between items-start gap-2 sm:gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-muted-foreground text-[10px] sm:text-xs tracking-wider uppercase mb-0.5 sm:mb-1 font-body truncate">
            {product.brand}
          </p>
          <Link to={productUrl}>
            <h3 className="font-body text-xs sm:text-sm text-foreground line-clamp-2 sm:truncate hover:text-primary transition-colors leading-tight">
              {product.name}
            </h3>
          </Link>
          <div className="flex items-center gap-1.5 sm:gap-3 mt-1 sm:mt-2 flex-wrap">
            <span className="text-foreground text-xs sm:text-sm font-body">
              {formatPrice(product.price, settings.currency)}
            </span>
            {product.originalPrice && (
              <span className="text-muted-foreground text-[10px] sm:text-sm line-through font-body">
                {formatPrice(product.originalPrice, settings.currency)}
              </span>
            )}
          </div>
        </div>
        <button
          onClick={toggleWishlist}
          className="p-1.5 sm:p-2 -m-1 sm:-m-2 text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
        >
          <Heart
            className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isWishlisted ? "fill-gold text-gold" : ""}`}
          />
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
