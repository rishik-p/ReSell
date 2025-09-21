import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  Mail, 
  Calendar, 
  Trash2, 
  ShoppingCart
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { productsAPI, cartAPI } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

interface ProductDetail {
  _id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  condition: string;
  contactEmail: string;
  image: string[];
  seller: {
    _id: string;
    Name: string;
    email: string;
  };
  createdAt: string;
  status: string;
}

export const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  useEffect(() => {
    const loadProduct = async () => {
      if (!id) return;
      
      try {
        const data = await productsAPI.getById(id);
        setProduct(data);
      } catch (error) {
        console.error("Failed to load product:", error);
        toast({
          title: "Product not found",
          description: "The product you're looking for doesn't exist.",
          variant: "destructive",
        });
        navigate("/");
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id, navigate, toast]);

  const handleDelete = async () => {
    if (!product || !isAuthenticated) return;

    console.log("Delete button clicked for product:", product._id);
    console.log("Current user:", user);
    console.log("Product seller:", product.seller);

    const confirmed = window.confirm(
      "Are you sure you want to delete this product? This action cannot be undone."
    );

    if (!confirmed) return;

    setIsDeleting(true);
    try {
      await productsAPI.delete(product._id);
      toast({
        title: "Product deleted",
        description: "Your product has been successfully deleted.",
      });
      navigate("/profile");
    } catch (error) {
      console.error("Failed to delete product:", error);
      toast({
        title: "Delete failed",
        description: "Failed to delete the product. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast({
        title: "Please log in",
        description: "You must be logged in to add items to your cart.",
        variant: "destructive",
      });
      return;
    }

    if (!product) return;

    setIsAddingToCart(true);
    try {
      await cartAPI.add(product._id);
      toast({
        title: "Added to cart!",
        description: "Product has been added to your cart.",
      });
    } catch (error) {
      console.error("Failed to add to cart:", error);
      toast({
        title: "Failed to add to cart",
        description: "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleContactSeller = () => {
    if (product) {
      window.location.href = `mailto:${product.contactEmail}?subject=Inquiry about ${product.title}`;
    }
  };

  const isOwner = user && product && user._id === product.seller._id;
  
  // Debug logging
  console.log('ProductDetail Debug:', {
    user: user,
    product: product,
    userId: user?._id,
    sellerId: product?.seller?._id,
    isOwner: isOwner
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center py-16">
            <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-4" />
            <h1 className="text-2xl font-bold">Loading product...</h1>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center py-16">
            <h1 className="text-2xl font-bold mb-4">Product not found</h1>
            <Button onClick={() => navigate("/")}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Marketplace
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const conditionColors = {
    new: "bg-green-100 text-green-800",
    "like-new": "bg-blue-100 text-blue-800",
    good: "bg-yellow-100 text-yellow-800",
    fair: "bg-gray-100 text-gray-800"
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Back Button */}
        <Button 
          variant="ghost" 
          onClick={() => navigate(-1)}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Product Images */}
          <div className="space-y-4">
            <Card className="overflow-hidden">
              <div className="aspect-square">
                <img
                  src={product.image?.[0] || "https://via.placeholder.com/500x500?text=No+Image"}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </Card>
            
            {/* Additional Images */}
            {product.image && product.image.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.image.slice(1).map((img, index) => (
                  <div key={index} className="aspect-square">
                    <img
                      src={img}
                      alt={`${product.title} ${index + 2}`}
                      className="w-full h-full object-cover rounded-lg border"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="space-y-6">
            <div>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <Badge variant="secondary" className="mb-2">
                    {product.category}
                  </Badge>
                  <h1 className="text-3xl font-bold mb-2">{product.title}</h1>
                  <div className="flex items-center gap-4 text-muted-foreground">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      Listed {new Date(product.createdAt).toLocaleDateString()}
                    </div>
                    <Badge className={conditionColors[product.condition as keyof typeof conditionColors]}>
                      {product.condition.replace("-", " ")}
                    </Badge>
                  </div>
                </div>
                
                {isOwner && (
                  <div className="flex gap-2">
                    <Button 
                      variant="destructive" 
                      size="sm"
                      onClick={handleDelete}
                      disabled={isDeleting}
                    >
                      {isDeleting ? (
                        <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </div>

              <div className="text-4xl font-bold text-price mb-6">
                ₹{product.price.toFixed(2)}
              </div>

              <div className="prose max-w-none">
                <h3 className="text-lg font-semibold mb-3">Description</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {product.description || "No description provided."}
                </p>
              </div>
            </div>

            {/* Seller Information */}
            <Card>
              <CardContent className="space-y-2 pt-6">
                <h3 className="font-semibold">Seller Information</h3>
                <div>
                  <p className="font-medium">{product.seller.Name}</p>
                  <p className="text-sm text-muted-foreground">{product.seller.email}</p>
                </div>
                <Button 
                  variant="outline" 
                  onClick={handleContactSeller}
                  className="w-full"
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Contact Seller
                </Button>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            {!isOwner && (
              <div className="space-y-3">
                <Button 
                  onClick={handleAddToCart}
                  disabled={isAddingToCart}
                  className="w-full bg-gradient-primary hover:opacity-90 py-6 text-lg"
                >
                  {isAddingToCart ? (
                    <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <ShoppingCart className="w-5 h-5 mr-2" />
                      Add to Cart
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
