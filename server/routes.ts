
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // === AUTH SETUP ===
  app.use(session({
    secret: process.env.SESSION_SECRET || "petshop_secret",
    resave: false,
    saveUninitialized: false,
    store: storage.sessionStore,
    cookie: {
      secure: app.get("env") === "production",
      maxAge: 1000 * 60 * 60 * 24 // 1 day
    }
  }));

  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(new LocalStrategy({ usernameField: 'email' }, async (email, password, done) => {
    try {
      const user = await storage.getUserByEmail(email);
      if (!user) return done(null, false, { message: "Incorrect email." });
      // Simple password check for demo - in prod use hashing (bcrypt)
      if (user.password !== password) return done(null, false, { message: "Incorrect password." });
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }));

  passport.serializeUser((user: any, done) => done(null, user.id));
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });

  // === AUTH ROUTES ===
  app.post(api.auth.login.path, (req, res, next) => {
    passport.authenticate('local', (err: any, user: any, info: any) => {
      if (err) return next(err);
      if (!user) return res.status(401).json({ message: info.message || "Authentication failed" });
      req.logIn(user, (err) => {
        if (err) return next(err);
        return res.json(user);
      });
    })(req, res, next);
  });

  app.post(api.auth.register.path, async (req, res) => {
    try {
      const input = api.auth.register.input.parse(req.body);
      const existing = await storage.getUserByEmail(input.email);
      if (existing) return res.status(400).json({ message: "Email already exists" });

      const user = await storage.createUser({ ...input, role: "user" });
      req.logIn(user, (err) => {
        if (err) throw err;
        res.status(201).json(user);
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.logout(() => {
      res.sendStatus(200);
    });
  });

  app.get(api.auth.me.path, (req, res) => {
    if (req.isAuthenticated()) {
      res.json(req.user);
    } else {
      res.status(401).json(null);
    }
  });

  // === PRODUCT ROUTES ===
  app.get(api.products.list.path, async (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const products = await storage.getProducts(category);
    res.json(products);
  });

  app.get(api.products.get.path, async (req, res) => {
    const product = await storage.getProduct(Number(req.params.id));
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  });

  app.post(api.products.create.path, async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== 'admin') {
      return res.status(403).json({ message: "Admin access required" });
    }
    const product = await storage.createProduct(req.body);
    res.status(201).json(product);
  });

  app.put(api.products.update.path, async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== 'admin') {
      return res.status(403).json({ message: "Admin access required" });
    }
    const product = await storage.updateProduct(Number(req.params.id), req.body);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  });

  app.delete(api.products.delete.path, async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== 'admin') {
      return res.status(403).json({ message: "Admin access required" });
    }
    await storage.deleteProduct(Number(req.params.id));
    res.sendStatus(204);
  });

  // === APPOINTMENT ROUTES ===
  app.post(api.appointments.create.path, async (req, res) => {
    try {
      const input = api.appointments.create.input.parse(req.body);
      const userId = req.isAuthenticated() ? (req.user as any).id : null;
      
      const appointment = await storage.createAppointment({
        ...input,
        userId,
        status: "pending"
      });
      res.status(201).json(appointment);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      }
    }
  });

  app.get(api.appointments.list.path, async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== 'admin') {
       return res.status(403).json({ message: "Admin access required" });
    }
    const appointments = await storage.getAllAppointments();
    res.json(appointments);
  });

  // === ORDER ROUTES ===
  app.post(api.orders.create.path, async (req, res) => {
    const input = api.orders.create.input.parse(req.body);
    const userId = req.isAuthenticated() ? (req.user as any).id : null;
    const order = await storage.createOrder(userId, input.items);
    res.status(201).json(order);
  });

  app.get(api.orders.list.path, async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== 'admin') {
      return res.status(403).json({ message: "Admin access required" });
    }
    const orders = await storage.getAllOrders();
    res.json(orders);
  });

  // === USER ROUTES ===
  app.get(api.users.list.path, async (req, res) => {
    if (!req.isAuthenticated() || (req.user as any).role !== 'admin') {
      return res.status(403).json({ message: "Admin access required" });
    }
    const users = await storage.getAllUsers();
    res.json(users);
  });

  // === SEED DATA ===
  await seed();

  return httpServer;
}

async function seed() {
  const existingUsers = await storage.getAllUsers();
  if (existingUsers.length === 0) {
    console.log("Seeding database...");
    
    // Create Admin
    await storage.createUser({
      name: "Admin User",
      email: "admin@petshop.com",
      password: "admin123",
      role: "admin"
    });

    // Create Products
    await storage.createProduct({
      name: "Premium Dog Food",
      description: "High quality chicken and rice formula for adult dogs",
      category: "food",
      price: "49.99",
      image: "https://images.unsplash.com/photo-1589924691195-41432c84c161?w=800&q=80",
      stock: 50
    });
    
    await storage.createProduct({
      name: "Rubber Chew Toy",
      description: "Durable natural rubber toy for active dogs",
      category: "toys",
      price: "12.99",
      image: "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=800&q=80",
      stock: 100
    });

    await storage.createProduct({
      name: "Cat Scratching Post",
      description: "Sisal scratching post with plush base",
      category: "accessories",
      price: "34.50",
      image: "https://images.unsplash.com/photo-1545249390-6bdfa286032f?w=800&q=80",
      stock: 20
    });

     await storage.createProduct({
      name: "Pet Shampoo",
      description: "Gentle oatmeal shampoo for sensitive skin",
      category: "hygiene",
      price: "15.00",
      image: "https://images.unsplash.com/photo-1585664811087-47f65be1bac6?w=800&q=80",
      stock: 45
    });

    console.log("Database seeded!");
  }
}
