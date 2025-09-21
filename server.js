import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from "multer"; 
import dotenv from 'dotenv';
import { v2 as cloudinary } from "cloudinary";
import fs from 'fs';
const upload = multer({ dest: "uploads/" });

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(express.json());

// Debug middleware to log all requests (before CORS)
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} from ${req.headers.origin || 'no-origin'}`);
    console.log('Headers:', req.headers);
    next();
});

// CORS configuration - more explicit
app.use((req, res, next) => {
    const origin = req.headers.origin;
    const allowedOrigins = ['http://localhost:8080', 'http://localhost:5173', 'http://127.0.0.1:8080'];
    
    if (allowedOrigins.includes(origin)) {
        res.header('Access-Control-Allow-Origin', origin);
    }
    
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.header('Access-Control-Allow-Credentials', 'true');
    
    // Handle preflight requests
    // if (req.method === 'OPTIONS') {
    //     console.log('Handling OPTIONS preflight request');
    //     res.status(200).end();
    //     return;
    // }
    
    next();
});

// Also use cors middleware as backup
app.use(cors({
    origin: ['http://localhost:8080', 'http://localhost:5173', 'http://127.0.0.1:8080'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    optionsSuccessStatus: 200
}));

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/studentmarket';

mongoose.connect(MONGODB_URI)  
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// User Schema
const userSchema = new mongoose.Schema({
  Name: { type: String, required: true, trim: true },
  RegNo: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  //university: { type: String, required: true },
  //avatar: { type: String, default: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face' },
  //isVerified: { type: Boolean, default: false }
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Remove password from JSON output
userSchema.methods.toJSON = function() {
  const userObject = this.toObject();
  delete userObject.password;
  return userObject;
};

const User = mongoose.model('User', userSchema);

// Product Schema
const productSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  category: { 
    type: String, 
    required: true,
    enum: ['Electronics', 'Books', 'Furniture', 'Clothing', 'Sports', 'Other']
  },
  condition: { 
    type: String, 
    required: true,
    enum: ['new', 'like-new', 'good', 'fair']
  },
//   location: { type: String, required: true, trim: true },
  contactEmail: { type: String, required: true, lowercase: true },
  status: { type: String, default: 'active' },
  image: [{ type: String, required: true }],
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
 // status: { type: String, enum: ['active', 'sold', 'pending'], default: 'active' },
//   views: { type: Number, default: 0 },
//   likes: { type: Number, default: 0 }
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);

// Cart Schema
const cartItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  addedAt: { type: Date, default: Date.now }
});

const cartSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true, required: true },
  items: [cartItemSchema]
}, { timestamps: true });

const Cart = mongoose.model('Cart', cartSchema);

// JWT Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret', (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Routes

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  //console.log('Register request received:', req.body);
  try {
    const { Name, RegNo, email, password } = req.body;

    // Validation
    if (!Name || !RegNo|| !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Create new user
    const user = new User({
      Name,
      RegNo,
      email,
      password,
    });

    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// Product Routes
// app.get('/api/products', async (req, res) => {
//   try {
//     const { category, search, page = 1, limit = 12 } = req.query;
//     const query = { status: 'active' };

//     if (category && category !== 'All') {
//       query.category = category;
//     }

//     if (search) {
//       query.$or = [
//         { title: { $regex: search, $options: 'i' } },
//         { description: { $regex: search, $options: 'i' } }
//       ];
//     }

//     const products = await Product.find(query)
//       .populate('seller', 'Name')
//       .sort({ createdAt: -1 })
//       .limit(limit * 1)
//       .skip((page - 1) * limit);

//     const total = await Product.countDocuments(query);

//     res.json({
//       products,
//       totalPages: Math.ceil(total / limit),
//       currentPage: page,
//       total
//     });
//   } catch (error) {
//     console.error('Get products error:', error);
//     res.status(500).json({ message: 'Server error fetching products' });
//   }
// });
app.get('/api/products', async (req, res) => {
    try {
      const { category, search } = req.query;
      const query = { status: 'active' };
  
      if (category && category !== 'All') query.category = category;
  
      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
        ];
      }
      console.log("hello");
      const products = await Product.find()
        
      console.log("hello");
      console.log(products);
      res.json({
        products,
        total: products.length
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Server error' });
    }
  });
  

app.post('/api/products', authenticateToken, async (req, res) => {
  try {
    const productData = {
      ...req.body,
      seller: req.user.userId
    };

    const product = new Product(productData);
    await product.save();

    const populatedProduct = await Product.findById(product._id)
      .populate('seller', 'Name');

    res.status(201).json({
      message: 'Product created successfully',
      product: populatedProduct
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ message: 'Server error creating product' });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('seller', 'Name email');

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Increment view count
    //product.views += 1;
    //await product.save();

    res.json(product);
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ message: 'Server error fetching product' });
  }
});

app.delete('/api/products/:id', authenticateToken, async (req, res) => {
  try {
    console.log('Delete request for product ID:', req.params.id);
    console.log('User ID from token:', req.user.userId);
    
    const product = await Product.findById(req.params.id);
    console.log('Found product:', product ? 'Yes' : 'No');
    
    if (product) {
      console.log('Product seller ID:', product.seller.toString());
      console.log('User ID from token:', req.user.userId);
      console.log('Owner check:', product.seller.toString() === req.user.userId);
    }

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if user is the owner
    if (product.seller.toString() !== req.user.userId) {
      console.log('Authorization failed - not the owner');
      return res.status(403).json({ message: 'Not authorized to delete this product' });
    }

    console.log('Deleting product...');
    await Product.findByIdAndDelete(req.params.id);
    console.log('Product deleted successfully');

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ message: 'Server error deleting product' });
  }
});

// Cart Routes
app.get('/api/cart', authenticateToken, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.userId })
      .populate({
        path: 'items.product',
        select: 'title price image seller condition category',
        populate: { path: 'seller', select: 'Name' }
      })
      .lean();

    if (!cart) {
      return res.json({ items: [], subtotal: 0, totalItems: 0 });
    }

    const items = cart.items.map((item) => ({ product: item.product }));

    const subtotal = items.reduce((sum, item) => {
      const price = item.product?.price || 0;
      return sum + price;
    }, 0);

    const totalItems = items.length;

    res.json({ items, subtotal, totalItems });
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ message: 'Server error fetching cart' });
  }
});

app.post('/api/cart/add', authenticateToken, async (req, res) => {
  try {
    const { productId } = req.body;
    if (!productId) {
      return res.status(400).json({ message: 'productId is required' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    let cart = await Cart.findOne({ user: req.user.userId });
    if (!cart) {
      cart = new Cart({ user: req.user.userId, items: [] });
    }

    const exists = cart.items.find((i) => i.product.toString() === productId);
    if (!exists) {
      cart.items.push({ product: productId });
    }

    await cart.save();

    const populated = await cart.populate({
      path: 'items.product',
      select: 'title price image seller condition category',
      populate: { path: 'seller', select: 'Name' }
    });

    res.status(201).json(populated);
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ message: 'Server error adding to cart' });
  }
});

app.delete('/api/cart/item/:productId', authenticateToken, async (req, res) => {
  try {
    const { productId } = req.params;
    const cart = await Cart.findOne({ user: req.user.userId });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    const nextItems = cart.items.filter((i) => i.product.toString() !== productId);
    cart.items = nextItems;
    await cart.save();

    const populated = await cart.populate({
      path: 'items.product',
      select: 'title price image seller condition category',
      populate: { path: 'seller', select: 'Name' }
    });
    res.json(populated);
  } catch (error) {
    console.error('Remove cart item error:', error);
    res.status(500).json({ message: 'Server error removing cart item' });
  }
});

// User Routes
app.get('/api/user/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get user's products
    const products = await Product.find({ seller: req.user.userId })
      .sort({ createdAt: -1 });

    res.json({
      user: user.toJSON(),
      products
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error fetching profile' });
  }
});

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  
  // Upload route
  app.post("/api/upload", upload.single("file"), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    
        console.log("Uploading file to Cloudinary:", req.file.originalname);
        const result = await cloudinary.uploader.upload(req.file.path, {
          folder: "my_products", // optional folder
        });
        
        console.log("Cloudinary upload successful:", result.secure_url);
        
        // Clean up temporary file
        // const fs = require('fs');
        fs.unlinkSync(req.file.path);
    
        return res.json({ url: result.secure_url });
      } catch (err) {
        console.error("Upload error:", err);
        return res.status(500).json({ error: "Upload failed" });
      }
  });
  

// Health check
app.get('/api/health', (req, res) => {
  res.json({ message: 'Server is running', timestamp: new Date().toISOString() });
});

// Simple test endpoint
app.get('/api/test', (req, res) => {
  res.json({ message: 'CORS test successful', origin: req.headers.origin });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
