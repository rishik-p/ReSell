import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  User, 
  Package, 
  Star, 
  MapPin, 
  Calendar,
  Edit,
  Trash2,
  Eye,
  Heart
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Mock user data
const mockUser = {
  name: "Alex Johnson",
  email: "alex.johnson@university.edu",
  avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
  joinDate: "September 2023",
  location: "Campus North",
  rating: 4.8,
  totalSales: 12,
  totalPurchases: 8
};

const mockListings = [
  {
    id: "1",
    title: "MacBook Air M2 - Excellent Condition",
    price: 899,
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=300&h=200&fit=crop",
    status: "active",
    views: 45,
    likes: 8,
    datePosted: "2 days ago"
  },
  {
    id: "2",
    title: "Dorm Mini Fridge",
    price: 120,
    image: "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=300&h=200&fit=crop",
    status: "sold",
    views: 23,
    likes: 5,
    datePosted: "1 week ago"
  }
];

const mockFavorites = [
  {
    id: "3",
    title: "Calculus Textbook - 12th Edition",
    price: 45,
    image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=300&h=200&fit=crop",
    seller: "Mike T.",
    location: "Library Area"
  }
];

export const Profile = () => {
  const [listings, setListings] = useState(mockListings);
  const { toast } = useToast();

  const handleDeleteListing = (listingId: string) => {
    setListings(prev => prev.filter(listing => listing.id !== listingId));
    toast({
      title: "Listing deleted",
      description: "Your product listing has been removed.",
    });
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      active: "bg-success text-success-foreground",
      sold: "bg-muted text-muted-foreground",
      pending: "bg-accent text-accent-foreground"
    };
    return variants[status as keyof typeof variants] || "bg-muted text-muted-foreground";
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Profile Header */}
        <Card className="mb-8 shadow-card">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              <Avatar className="w-24 h-24">
                <AvatarImage src={mockUser.avatar} />
                <AvatarFallback className="text-2xl bg-gradient-primary text-white">
                  {mockUser.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
                  <div>
                    <h1 className="text-3xl font-bold mb-2">{mockUser.name}</h1>
                    <div className="flex items-center text-muted-foreground mb-2">
                      <MapPin className="w-4 h-4 mr-1" />
                      {mockUser.location}
                    </div>
                    <div className="flex items-center text-muted-foreground">
                      <Calendar className="w-4 h-4 mr-1" />
                      Member since {mockUser.joinDate}
                    </div>
                  </div>
                  <Button variant="outline" className="mt-4 md:mt-0">
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Profile
                  </Button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center justify-center mb-1">
                      <Star className="w-4 h-4 text-yellow-500 mr-1" />
                      <span className="text-2xl font-bold">{mockUser.rating}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">Rating</p>
                  </div>
                  <div className="text-center p-4 bg-muted/50 rounded-lg">
                    <div className="text-2xl font-bold text-success">{mockUser.totalSales}</div>
                    <p className="text-sm text-muted-foreground">Items Sold</p>
                  </div>
                  <div className="text-center p-4 bg-muted/50 rounded-lg">
                    <div className="text-2xl font-bold text-primary">{mockUser.totalPurchases}</div>
                    <p className="text-sm text-muted-foreground">Items Bought</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="listings" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="listings" className="flex items-center gap-2">
              <Package className="w-4 h-4" />
              My Listings
            </TabsTrigger>
            <TabsTrigger value="favorites" className="flex items-center gap-2">
              <Heart className="w-4 h-4" />
              Favorites
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              Settings
            </TabsTrigger>
          </TabsList>

          {/* My Listings */}
          <TabsContent value="listings">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>My Listings ({listings.length})</span>
                  <Button>Add New Product</Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {listings.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-xl font-medium mb-2">No listings yet</h3>
                    <p className="text-muted-foreground mb-4">
                      Start selling by creating your first product listing.
                    </p>
                    <Button>Create First Listing</Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {listings.map((listing) => (
                      <div key={listing.id} className="flex items-center gap-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                        <img 
                          src={listing.image} 
                          alt={listing.title}
                          className="w-20 h-20 object-cover rounded-lg"
                        />
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="font-semibold">{listing.title}</h3>
                            <Badge className={getStatusBadge(listing.status)}>
                              {listing.status}
                            </Badge>
                          </div>
                          <p className="text-xl font-bold text-price mb-2">${listing.price}</p>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center">
                              <Eye className="w-3 h-3 mr-1" />
                              {listing.views} views
                            </div>
                            <div className="flex items-center">
                              <Heart className="w-3 h-3 mr-1" />
                              {listing.likes} likes
                            </div>
                            <span>{listing.datePosted}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleDeleteListing(listing.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Favorites */}
          <TabsContent value="favorites">
            <Card>
              <CardHeader>
                <CardTitle>Favorite Products ({mockFavorites.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {mockFavorites.map((item) => (
                    <div key={item.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <img 
                        src={item.image} 
                        alt={item.title}
                        className="w-full h-32 object-cover rounded-lg mb-3"
                      />
                      <h3 className="font-semibold mb-1 line-clamp-2">{item.title}</h3>
                      <p className="text-lg font-bold text-price mb-2">${item.price}</p>
                      <p className="text-sm text-muted-foreground">by {item.seller}</p>
                      <p className="text-sm text-muted-foreground">{item.location}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings */}
          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>Account Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-medium mb-4">Notifications</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span>Email notifications for new messages</span>
                        <Button variant="outline" size="sm">Enable</Button>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Push notifications for price drops</span>
                        <Button variant="outline" size="sm">Enable</Button>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-medium mb-4">Privacy</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span>Show my profile to other users</span>
                        <Button variant="outline" size="sm">Public</Button>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Allow direct messages</span>
                        <Button variant="outline" size="sm">Yes</Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};