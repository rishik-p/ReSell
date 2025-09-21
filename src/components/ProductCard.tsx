import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

interface Product {
  id: string;
  title: string;
  price: number;
  image: string; // mapped as the first image URL upstream
  condition: "new" | "like-new" | "good" | "fair";
  location: string;
  seller: string;
  category: string;
}

interface ProductCardProps {
  product: Product;
  onAddToCart?: (productId: string) => void;
  onToggleFavorite?: (productId: string) => void;
}

export const ProductCard = ({ product, onAddToCart, onToggleFavorite }: ProductCardProps) => {
  //const [isFavorited, setIsFavorited] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const navigate = useNavigate();

  // const handleFavorite = () => {
  //   setIsFavorited(!isFavorited);
  //   onToggleFavorite?.(product.id);
  // };

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click
    setIsAdding(true);
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API call
    onAddToCart?.(product.id);
    setIsAdding(false);
  };

  const handleCardClick = () => {
    navigate(`/product/${product.id}`);
  };

  const conditionColors = {
    new: "bg-success text-success-foreground",
    "like-new": "bg-primary text-primary-foreground", 
    good: "bg-accent text-accent-foreground",
    fair: "bg-muted text-muted-foreground"
  };

  return (
    <Card 
      className="group overflow-hidden bg-gradient-card shadow-card hover:shadow-hover transition-all duration-300 hover:scale-[1.02] animate-fade-in cursor-pointer"
      onClick={handleCardClick}
    >
      <div className="relative">
        <img 
          src={product.image} 
          alt={product.title}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {/* Favorite button removed */}
        <Badge className={`absolute top-2 left-2 ${conditionColors[product.condition]}`}>
          {product.condition}
        </Badge>
      </div>
      
      <CardContent className="p-4">
        <div className="space-y-2">
          <Badge variant="secondary" className="text-xs">
            {product.category}
          </Badge>
          <h3 className="font-semibold text-card-foreground line-clamp-2 group-hover:text-primary transition-colors">
            {product.title}
          </h3>
          {/* Location and seller removed as requested */}
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0 flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-2xl font-bold text-price">₹{product.price}</span>
        </div>
        <Button 
          onClick={handleAddToCart}
          disabled={isAdding}
          className="bg-gradient-primary hover:opacity-90 transition-opacity"
        >
          {isAdding ? (
            <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <ShoppingCart className="w-4 h-4 mr-2" />
              Add to Cart
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
};