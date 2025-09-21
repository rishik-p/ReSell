import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  ShoppingCart, 
  Trash2, 
  MapPin,
  MessageCircle
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cartAPI } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

interface UICartItem {
  id: string; // product id
  title: string;
  price: number;
  image: string;
  seller: string;
  location: string;
}

export const Cart = () => {
  const { isAuthenticated } = useAuth();
  const [cartItems, setCartItems] = useState<UICartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const loadCart = async () => {
    try {
      const data = await cartAPI.get();
      const items: UICartItem[] = (data.items || []).map((it: any) => ({
        id: it.product?._id,
        title: it.product?.title,
        price: it.product?.price,
        image: it.product?.image?.[0] || "https://via.placeholder.com/300x200?text=No+Image",
        seller: it.product?.seller?.Name || "Unknown",
        location: it.product?.location || "",
      }));
      setCartItems(items);
    } catch (e) {
      console.error(e);
      toast({ title: "Failed to load cart", description: "Please try again." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    loadCart();
  }, [isAuthenticated]);

  // No quantity controls in simplified cart

  const removeItem = async (id: string) => {
    try {
      setCartItems(prev => prev.filter(item => item.id !== id));
      await cartAPI.removeItem(id);
      toast({ title: "Item removed", description: "Product has been removed from your cart." });
    } catch (e) {
      console.error(e);
      toast({ title: "Failed to remove item", description: "Please try again." });
      loadCart();
    }
  };

  // Order summary removed: only showing items in cart

  const contactSeller = (seller: string) => {
    toast({
      title: "Message sent",
      description: `Message sent to ${seller}`,
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center py-16">
            <ShoppingCart className="w-24 h-24 mx-auto text-muted-foreground mb-6" />
            <h1 className="text-3xl font-bold mb-4">Loading your cart...</h1>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center py-16">
            <ShoppingCart className="w-24 h-24 mx-auto text-muted-foreground mb-6" />
            <h1 className="text-3xl font-bold mb-4">Your cart is empty</h1>
            <p className="text-muted-foreground mb-8">
              Discover amazing products from fellow students and add them to your cart.
            </p>
            <Button size="lg" className="bg-gradient-primary hover:opacity-90">
              Start Shopping
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Shopping Cart</h1>
          <p className="text-muted-foreground">
            {cartItems.length} item{cartItems.length !== 1 ? 's' : ''} in your cart
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8">
          <div className="space-y-4">
            {cartItems.map((item) => (
              <Card key={item.id} className="shadow-card">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row gap-4">
                    <img 
                      src={item.image} 
                      alt={item.title}
                      className="w-full md:w-32 h-32 object-cover rounded-lg"
                    />
                    
                    <div className="flex-1 space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-lg line-clamp-2">{item.title}</h3>
                          <div className="flex items-center text-muted-foreground text-sm mt-1">
                            <MapPin className="w-3 h-3 mr-1" />
                            {item.location}
                          </div>
                          <p className="text-sm text-muted-foreground">by {item.seller}</p>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => removeItem(item.id)}
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>

                      <div className="flex items-center justify-end">
                        <div className="text-right">
                          <p className="text-2xl font-bold text-price">${item.price.toFixed(2)}</p>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => contactSeller(item.seller)}
                          className="flex items-center gap-2"
                        >
                          <MessageCircle className="w-3 h-3" />
                          Message Seller
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};