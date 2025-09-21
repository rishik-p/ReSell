import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: async (userData: {
    Name: string;
    RegNo: string;
    email: string;
    password: string;
  }) => {
    const response = await apiClient.post('/auth/register', userData);
    
    // Store token in localStorage
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    
    return response.data;
  },

  login: async (credentials: { email: string; password: string }) => {
    const response = await apiClient.post('/auth/login', credentials);
    
    // Store token in localStorage
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};

// Products API
export const productsAPI = {
  getAll: async (params?: {
    category?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) => {
    const response = await apiClient.get('/products', { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await apiClient.get(`/products/${id}`);
    return response.data;
  },

  delete: async (id: string) => {
    console.log("Deleting product with ID:", id);
    const response = await apiClient.delete(`/products/${id}`);
    console.log("Delete response:", response.data);
    return response.data;
  },

  // Single image upload
  create: async (productData: {
    title: string;
    description: string;
    price: number;
    category: string;
    condition: string;
    contactEmail: string;
    image: File | null; // only 1 image
  }) => {
    try {
      let uploadedUrl = "";
  
      if (productData.image) {
        console.log("Starting image upload to Cloudinary...");
        const formData = new FormData();
        formData.append("file", productData.image);

        const res = await apiClient.post("/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
  
        const data = await res.data
        // Server responds with { url: result.secure_url }
        uploadedUrl = data.url;
        console.log("Image upload successful:", uploadedUrl);
      }
  
      console.log("Creating product with data:", {
        ...productData,
        image: uploadedUrl ? [uploadedUrl] : [],
      });
      
      // Send product to backend with one image URL
      const response = await apiClient.post("/products", {
        ...productData,
        // Backend expects an array field named `image`
        image: uploadedUrl ? [uploadedUrl] : [],
      });
  
      console.log("Product creation successful");
      return response.data;
    } catch (err) {
      console.error("Product creation failed:", err);
      throw err;
    }
  },
};


// User API
export const userAPI = {
  getProfile: async () => {
    const response = await apiClient.get('/user/profile');
    return response.data;
  },
};

// Cart API
export const cartAPI = {
  get: async () => {
    const response = await apiClient.get('/cart');
    return response.data as {
      items: Array<{ product: any }>;
      subtotal: number;
      totalItems: number;
    };
  },
  add: async (productId: string) => {
    const response = await apiClient.post('/cart/add', { productId });
    return response.data;
  },
  removeItem: async (productId: string) => {
    const response = await apiClient.delete(`/cart/item/${productId}`);
    return response.data;
  }
};

// Health check
export const healthAPI = {
  check: async () => {
    const response = await apiClient.get('/health');
    return response.data;
  },
};