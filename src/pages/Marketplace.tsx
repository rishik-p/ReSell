import { useEffect, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Filter, 
  Package
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cartAPI, productsAPI } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

type UIProduct = {
  id: string;
  title: string;
  price: number;
  image: string;
  condition: "new" | "like-new" | "good" | "fair";
  location: string;
  seller: string;
  category: string;
};

export const Marketplace = () => {
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<UIProduct[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await productsAPI.getAll({ limit: 24 });
        const mapped: UIProduct[] = (data.products || []).map((p: any) => ({
          id: p._id,
          title: p.title,
          price: p.price,
          image: p.image?.[0] || p.images?.[0] || "https://via.placeholder.com/400x300?text=No+Image",
          condition: p.condition,
          location: p.location,
          seller: p.seller?.Name || "Unknown",
          category: p.category
        }));
        setProducts(mapped);
      } catch (e) {
        console.error(e);
        toast({ title: "Failed to load products", description: "Please try again." });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleAddToCart = async (productId: string) => {
    if (!isAuthenticated) {
      toast({ title: "Please log in", description: "You must be logged in to add to cart." });
      return;
    }
    try {
      await cartAPI.add(productId);
      toast({ title: "Added to cart!", description: "Product has been added to your cart." });
    } catch (e) {
      console.error(e);
      toast({ title: "Failed to add to cart", description: "Please try again." });
    }
  };

  const handleToggleFavorite = (productId: string) => {
    toast({
      title: "Added to favorites!",
      description: "Product saved to your favorites.",
    });
  };

  const filteredProducts = products;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Products Grid */}
        <div className="w-full">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-bold">All Products</h2>
                {/* <Badge variant="secondary">
                  {filteredProducts.length} items
                </Badge> */}
              </div>
              {/* <Button variant="outline" size="sm"> */}
                {/* <Filter className="w-4 h-4 mr-2" />
                Sort by
              </Button> */}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-12">
                <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-medium mb-2">No products found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your filters or check back later for new items.
                </p>
              </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default Marketplace;