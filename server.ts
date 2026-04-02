import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import cors from "cors";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import Database from "better-sqlite3";
import fs from "fs";

const app = express();
const PORT = 3000;
const SECRET_KEY = "jd-telecom-secret-key";

// Database Setup
const db = new Database("database.sqlite");

// Initialize Tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    password TEXT,
    email TEXT,
    phone TEXT,
    photo TEXT,
    status TEXT DEFAULT 'Ativo',
    commission_rate REAL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    speed TEXT NOT NULL,
    price REAL NOT NULL,
    benefits TEXT
  );

  CREATE TABLE IF NOT EXISTS clients (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    cpf TEXT UNIQUE NOT NULL,
    birth_date TEXT,
    whatsapp TEXT,
    email TEXT,
    cep TEXT,
    street TEXT,
    number TEXT,
    neighborhood TEXT,
    city TEXT,
    state TEXT,
    plan_id INTEGER,
    billing_day INTEGER,
    status TEXT DEFAULT 'Pendente',
    vendedor_id TEXT,
    vendedor_value REAL DEFAULT 0,
    payment_status_vendedor TEXT DEFAULT 'Pendente',
    service_period TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(vendedor_id) REFERENCES users(id),
    FOREIGN KEY(plan_id) REFERENCES plans(id)
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_id INTEGER,
    plan_id INTEGER,
    tecnico_id TEXT,
    installation_date TEXT,
    status TEXT DEFAULT 'Pendente',
    observations TEXT,
    photos TEXT, -- JSON string of base64 photos
    materials TEXT, -- JSON string of materials used
    drop_metrage TEXT,
    num_initial TEXT,
    num_final TEXT,
    total_used TEXT,
    payment_status TEXT DEFAULT 'Pendente',
    arrival_time TEXT,
    departure_time TEXT,
    arrival_location TEXT, -- JSON string of {lat, lng}
    tech_observations TEXT,
    audit_id TEXT,
    tecnico_value REAL DEFAULT 0,
    payment_status_tecnico TEXT DEFAULT 'Pendente',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(client_id) REFERENCES clients(id),
    FOREIGN KEY(plan_id) REFERENCES plans(id),
    FOREIGN KEY(tecnico_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );
`);

// Migration for existing tables
try { db.prepare("ALTER TABLE clients ADD COLUMN street TEXT").run(); } catch(e) {}
try { db.prepare("ALTER TABLE clients ADD COLUMN number TEXT").run(); } catch(e) {}
try { db.prepare("ALTER TABLE clients ADD COLUMN neighborhood TEXT").run(); } catch(e) {}
try { db.prepare("ALTER TABLE clients ADD COLUMN city TEXT").run(); } catch(e) {}
try { db.prepare("ALTER TABLE clients ADD COLUMN state TEXT").run(); } catch(e) {}
try { db.prepare("ALTER TABLE clients ADD COLUMN plan_id INTEGER").run(); } catch(e) {}
try { db.prepare("ALTER TABLE clients ADD COLUMN email TEXT").run(); } catch(e) {}
try { db.prepare("ALTER TABLE users ADD COLUMN commission_rate REAL DEFAULT 0").run(); } catch(e) {}
try { db.prepare("ALTER TABLE orders ADD COLUMN payment_status TEXT DEFAULT 'Pendente'").run(); } catch(e) {}
try { db.prepare("ALTER TABLE orders ADD COLUMN arrival_time TEXT").run(); } catch(e) {}
try { db.prepare("ALTER TABLE orders ADD COLUMN departure_time TEXT").run(); } catch(e) {}
try { db.prepare("ALTER TABLE orders ADD COLUMN arrival_location TEXT").run(); } catch(e) {}
try { db.prepare("ALTER TABLE orders ADD COLUMN tech_observations TEXT").run(); } catch(e) {}
try { db.prepare("ALTER TABLE orders ADD COLUMN audit_id TEXT").run(); } catch(e) {}
try { db.prepare("ALTER TABLE clients ADD COLUMN vendedor_value REAL DEFAULT 0").run(); } catch(e) {}
try { db.prepare("ALTER TABLE clients ADD COLUMN payment_status_vendedor TEXT DEFAULT 'Pendente'").run(); } catch(e) {}
try { db.prepare("ALTER TABLE clients ADD COLUMN service_period TEXT").run(); } catch(e) {}
try { db.prepare("ALTER TABLE orders ADD COLUMN tecnico_value REAL DEFAULT 0").run(); } catch(e) {}
try { db.prepare("ALTER TABLE orders ADD COLUMN payment_status_tecnico TEXT DEFAULT 'Pendente'").run(); } catch(e) {}

// Seed Admin if not exists
const adminExists = db.prepare("SELECT * FROM users WHERE role = 'Administrador'").get();
if (!adminExists) {
  const hashedPassword = bcrypt.hashSync("admin123", 10);
  db.prepare("INSERT INTO users (id, name, role, password) VALUES (?, ?, ?, ?)").run("JD000001", "Administrador Geral", "Administrador", hashedPassword);
}

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Auth Middleware
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, SECRET_KEY, (err: any, user: any) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// API Routes
app.post("/api/login", (req, res) => {
  const { id, password } = req.body;
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as any;
  if (!user) return res.status(401).json({ message: "ID inválido" });

  if (user.password && !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ message: "Senha incorreta" });
  }

  const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, SECRET_KEY);
  res.json({ token, user });
});

app.get("/api/me", authenticateToken, (req: any, res) => {
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.user.id);
  res.json(user);
});

app.put("/api/me", authenticateToken, (req: any, res) => {
  const { email, phone, photo } = req.body;
  db.prepare("UPDATE users SET email = ?, phone = ?, photo = ? WHERE id = ?")
    .run(email, phone, photo, req.user.id);
  res.json({ success: true });
});

// Users Management
app.get("/api/users", authenticateToken, (req: any, res) => {
  let users;
  if (req.user.role === 'Administrador') {
    users = db.prepare("SELECT id, name, role, email, phone, photo, status FROM users").all();
  } else {
    // Non-admins can only see Technicians (needed for OS assignment)
    users = db.prepare("SELECT id, name, role, phone, photo, status FROM users WHERE role = 'Técnico'").all();
  }
  res.json(users);
});

app.post("/api/users", authenticateToken, (req: any, res) => {
  if (req.user.role !== 'Administrador') return res.sendStatus(403);
  const { name, role, password, phone } = req.body;
  
  let id = "";
  let exists = true;
  while (exists) {
    const random = Math.floor(100000 + Math.random() * 900000);
    id = `JD${random}`;
    const check = db.prepare("SELECT id FROM users WHERE id = ?").get(id);
    if (!check) exists = false;
  }

  const hashedPassword = password ? bcrypt.hashSync(password, 10) : null;
  db.prepare("INSERT INTO users (id, name, role, password, phone) VALUES (?, ?, ?, ?, ?)").run(id, name, role, hashedPassword, phone);
  res.json({ id });
});

app.delete("/api/users/:id", authenticateToken, (req: any, res) => {
  if (req.user.role !== 'Administrador') return res.sendStatus(403);
  if (req.user.id === req.params.id) return res.status(400).json({ message: "Você não pode deletar seu próprio usuário" });
  
  try {
    db.prepare("DELETE FROM users WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  } catch (e: any) {
    console.error("Error deleting user:", e);
    res.status(500).json({ message: "Não é possível deletar este usuário pois ele possui registros vinculados (clientes ou ordens)." });
  }
});

// Plans
app.get("/api/plans", authenticateToken, (req, res) => {
  const plans = db.prepare("SELECT * FROM plans").all();
  res.json(plans);
});

app.post("/api/plans", authenticateToken, (req: any, res) => {
  if (req.user.role !== 'Administrador') return res.sendStatus(403);
  const { name, speed, price, benefits } = req.body;
  db.prepare("INSERT INTO plans (name, speed, price, benefits) VALUES (?, ?, ?, ?)")
    .run(name, speed, price, benefits);
  res.json({ success: true });
});

app.delete("/api/plans/:id", authenticateToken, (req: any, res) => {
  if (req.user.role !== 'Administrador') return res.sendStatus(403);
  try {
    db.prepare("DELETE FROM plans WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  } catch (e: any) {
    console.error("Error deleting plan:", e);
    res.status(500).json({ message: "Não é possível deletar este plano pois ele possui clientes ou ordens vinculadas." });
  }
});

// Clients
app.get("/api/clients", authenticateToken, (req: any, res) => {
  let clients;
  if (req.user.role === 'Administrador') {
    clients = db.prepare(`
      SELECT clients.*, users.name as vendedor_name, plans.name as plan_name, plans.speed as plan_speed, plans.price as plan_price
      FROM clients 
      LEFT JOIN users ON clients.vendedor_id = users.id
      LEFT JOIN plans ON clients.plan_id = plans.id
    `).all();
  } else if (req.user.role === 'Vendedor') {
    clients = db.prepare(`
      SELECT clients.*, plans.name as plan_name, plans.speed as plan_speed, plans.price as plan_price
      FROM clients 
      LEFT JOIN plans ON clients.plan_id = plans.id
      WHERE vendedor_id = ?
    `).all(req.user.id);
  } else {
    // Técnicos see clients via OS, but maybe they need a list? 
    // Prompt says: "Ver apenas suas ordens de serviço"
    clients = [];
  }
  res.json(clients);
});

app.post("/api/clients", authenticateToken, (req: any, res) => {
  const { id, name, cpf, birth_date, whatsapp, email, cep, street, number, neighborhood, city, state, plan_id, billing_day, service_period } = req.body;
  try {
    const p_id = plan_id || null;
    if (id) {
      db.prepare(`
        INSERT INTO clients (id, name, cpf, birth_date, whatsapp, email, cep, street, number, neighborhood, city, state, plan_id, billing_day, service_period, vendedor_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, name, cpf, birth_date, whatsapp, email, cep, street, number, neighborhood, city, state, p_id, billing_day, service_period, req.user.id);
    } else {
      db.prepare(`
        INSERT INTO clients (name, cpf, birth_date, whatsapp, email, cep, street, number, neighborhood, city, state, plan_id, billing_day, service_period, vendedor_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(name, cpf, birth_date, whatsapp, email, cep, street, number, neighborhood, city, state, p_id, billing_day, service_period, req.user.id);
    }
    res.json({ success: true });
  } catch (e: any) {
    console.error("Error creating client:", e);
    res.status(400).json({ message: "ID ou CPF já cadastrado ou erro no sistema: " + e.message });
  }
});

app.put("/api/clients/:id/status", authenticateToken, (req: any, res) => {
  if (req.user.role !== 'Administrador') return res.sendStatus(403);
  const { status } = req.body;
  db.prepare("UPDATE clients SET status = ? WHERE id = ?").run(status, req.params.id);
  res.json({ success: true });
});

app.put("/api/clients/:id/finance", authenticateToken, (req: any, res) => {
  if (req.user.role !== 'Administrador') return res.sendStatus(403);
  const { vendedor_value, payment_status_vendedor } = req.body;
  db.prepare("UPDATE clients SET vendedor_value = ?, payment_status_vendedor = ? WHERE id = ?")
    .run(vendedor_value, payment_status_vendedor, req.params.id);
  res.json({ success: true });
});

// Orders
app.get("/api/orders", authenticateToken, (req: any, res) => {
  let orders;
  const query = `
    SELECT orders.*, 
           clients.name as client_name, 
           (clients.street || ', ' || clients.number || ' - ' || clients.neighborhood || ', ' || clients.city || '/' || clients.state) as client_address, 
           clients.whatsapp as client_whatsapp,
           clients.cpf as client_cpf,
           clients.service_period as service_period,
           plans.name as plan_name, 
           plans.speed as plan_speed,
           plans.price as plan_price,
           users.name as tecnico_name,
           users.phone as tecnico_phone,
           vendedores.name as vendedor_name,
           vendedores.commission_rate as vendedor_commission
    FROM orders
    JOIN clients ON orders.client_id = clients.id
    JOIN plans ON orders.plan_id = plans.id
    LEFT JOIN users ON orders.tecnico_id = users.id
    LEFT JOIN users as vendedores ON clients.vendedor_id = vendedores.id
  `;

  if (req.user.role === 'Administrador') {
    orders = db.prepare(query).all();
  } else if (req.user.role === 'Técnico') {
    orders = db.prepare(query + " WHERE tecnico_id = ?").all(req.user.id);
  } else {
    // Vendedor sees OS of their clients
    orders = db.prepare(query + " WHERE clients.vendedor_id = ?").all(req.user.id);
  }
  res.json(orders);
});

app.post("/api/orders", authenticateToken, (req: any, res) => {
  if (req.user.role !== 'Administrador') return res.sendStatus(403);
  const { client_id, plan_id, tecnico_id, installation_date, observations, audit_id, tecnico_value } = req.body;
  try {
    // Check if client already has an active OS
    const activeOS = db.prepare("SELECT id FROM orders WHERE client_id = ? AND status NOT IN ('Finalizado', 'Cancelado')").get(client_id);
    if (activeOS) {
      return res.status(400).json({ message: "Este cliente já possui uma Ordem de Serviço ativa. Não é permitido ter o mesmo cliente em dois técnicos ao mesmo tempo." });
    }

    db.prepare(`
      INSERT INTO orders (client_id, plan_id, tecnico_id, installation_date, observations, audit_id, tecnico_value)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      client_id || null, 
      plan_id || null, 
      tecnico_id || null, 
      installation_date, 
      observations, 
      audit_id,
      tecnico_value || 0
    );
    res.json({ success: true });
  } catch (e: any) {
    console.error("Error creating order:", e);
    res.status(500).json({ message: "Erro ao criar OS: " + e.message });
  }
});

app.put("/api/orders/:id", authenticateToken, (req: any, res) => {
  if (req.user.role !== 'Administrador') return res.sendStatus(403);
  const { client_id, plan_id, tecnico_id, installation_date, observations, audit_id, tecnico_value } = req.body;
  try {
    // Check if client already has an active OS (excluding the current one)
    const activeOS = db.prepare("SELECT id FROM orders WHERE client_id = ? AND id != ? AND status NOT IN ('Finalizado', 'Cancelado')").get(client_id, req.params.id);
    if (activeOS) {
      return res.status(400).json({ message: "Este cliente já possui uma Ordem de Serviço ativa. Não é permitido ter o mesmo cliente em dois técnicos ao mesmo tempo." });
    }

    db.prepare(`
      UPDATE orders 
      SET client_id = ?, plan_id = ?, tecnico_id = ?, installation_date = ?, observations = ?, audit_id = ?, tecnico_value = ?
      WHERE id = ?
    `).run(
      client_id || null, 
      plan_id || null, 
      tecnico_id || null, 
      installation_date, 
      observations, 
      audit_id, 
      tecnico_value || 0,
      req.params.id
    );
    res.json({ success: true });
  } catch (e: any) {
    console.error("Error updating order:", e);
    res.status(500).json({ message: "Erro ao atualizar OS: " + e.message });
  }
});

app.put("/api/orders/:id/finance", authenticateToken, (req: any, res) => {
  if (req.user.role !== 'Administrador') return res.sendStatus(403);
  const { tecnico_value, payment_status_tecnico } = req.body;
  db.prepare("UPDATE orders SET tecnico_value = ?, payment_status_tecnico = ? WHERE id = ?")
    .run(tecnico_value, payment_status_tecnico, req.params.id);
  res.json({ success: true });
});

app.put("/api/orders/:id/status", authenticateToken, (req: any, res) => {
  const { 
    status, 
    photos, 
    materials, 
    drop_metrage, 
    num_initial, 
    num_final, 
    total_used,
    arrival_time,
    departure_time,
    arrival_location,
    tech_observations
  } = req.body;
  
  const current = db.prepare("SELECT * FROM orders WHERE id = ?").get(req.params.id) as any;
  if (!current) return res.status(404).json({ message: "OS não encontrada" });

  // Update OS with fallback to current values
  db.prepare(`
    UPDATE orders 
    SET status = ?, 
        photos = ?, 
        materials = ?, 
        drop_metrage = ?, 
        num_initial = ?, 
        num_final = ?, 
        total_used = ?,
        arrival_time = ?,
        departure_time = ?,
        arrival_location = ?,
        tech_observations = ?
    WHERE id = ?
  `).run(
    status ?? current.status, 
    photos ?? current.photos, 
    materials ?? current.materials, 
    drop_metrage ?? current.drop_metrage, 
    num_initial ?? current.num_initial, 
    num_final ?? current.num_final, 
    total_used ?? current.total_used, 
    arrival_time ?? current.arrival_time,
    departure_time ?? current.departure_time,
    arrival_location ?? current.arrival_location,
    tech_observations ?? current.tech_observations,
    req.params.id
  );

  // Business Logic: Finalizado -> Client Ativo, Cancelado -> Client Cancelado
  if (status === 'Finalizado') {
    db.prepare("UPDATE clients SET status = 'Ativo' WHERE id = ?").run(current.client_id);
  } else if (status === 'Cancelado') {
    db.prepare("UPDATE clients SET status = 'Cancelado' WHERE id = ?").run(current.client_id);
  }

  res.json({ success: true });
});

app.put("/api/orders/:id/payment-status", authenticateToken, (req: any, res) => {
  if (req.user.role !== 'Administrador') return res.sendStatus(403);
  const { payment_status } = req.body;
  db.prepare("UPDATE orders SET payment_status = ? WHERE id = ?").run(payment_status, req.params.id);
  res.json({ success: true });
});

app.put("/api/users/:id/commission", authenticateToken, (req: any, res) => {
  if (req.user.role !== 'Administrador') return res.sendStatus(403);
  const { commission_rate } = req.body;
  db.prepare("UPDATE users SET commission_rate = ? WHERE id = ?").run(commission_rate, req.params.id);
  res.json({ success: true });
});

// Admin specific: redistribution
app.put("/api/orders/:id/tecnico", authenticateToken, (req: any, res) => {
  if (req.user.role !== 'Administrador') return res.sendStatus(403);
  const { tecnico_id } = req.body;
  db.prepare("UPDATE orders SET tecnico_id = ? WHERE id = ?").run(tecnico_id, req.params.id);
  res.json({ success: true });
});

app.delete("/api/orders/:id", authenticateToken, (req: any, res) => {
  if (req.user.role !== 'Administrador') return res.sendStatus(403);
  db.prepare("DELETE FROM orders WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

app.delete("/api/users/:id", authenticateToken, (req: any, res) => {
  if (req.user.role !== 'Administrador') return res.sendStatus(403);
  // Prevent deleting self
  if (req.user.id === req.params.id) return res.status(400).json({ message: "Você não pode excluir seu próprio usuário." });
  
  db.prepare("DELETE FROM users WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

// Settings (Logo)
app.get("/api/settings", (req, res) => {
  const settings = db.prepare("SELECT * FROM settings").all();
  const map: any = {};
  settings.forEach((s: any) => map[s.key] = s.value);
  res.json(map);
});

app.post("/api/settings", authenticateToken, (req: any, res) => {
  if (req.user.role !== 'Administrador') return res.sendStatus(403);
  const { key, value } = req.body;
  db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)").run(key, value);
  res.json({ success: true });
});

// Dashboard Stats
app.get("/api/stats", authenticateToken, (req: any, res) => {
  if (req.user.role !== 'Administrador') return res.sendStatus(403);
  
  const sales = db.prepare("SELECT COUNT(*) as count FROM clients").get() as any;
  const activeClients = db.prepare("SELECT COUNT(*) as count FROM clients WHERE status = 'Ativo'").get() as any;
  const pendingOS = db.prepare("SELECT COUNT(*) as count FROM orders WHERE status != 'Finalizado' AND status != 'Cancelado'").get() as any;
  const activeTecnicos = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'Técnico' AND status = 'Ativo'").get() as any;

  const vendorStats = db.prepare(`
    SELECT users.id, users.name, users.commission_rate,
           COUNT(clients.id) as sales_count,
           COALESCE(SUM(plans.price), 0) as total_value
    FROM users 
    LEFT JOIN clients ON users.id = clients.vendedor_id
    LEFT JOIN plans ON clients.plan_id = plans.id
    WHERE users.role = 'Vendedor'
    GROUP BY users.id
  `).all();

  const techStats = db.prepare(`
    SELECT users.id, users.name, users.status,
           COUNT(orders.id) as total_orders,
           SUM(CASE WHEN orders.status != 'Finalizado' AND orders.status != 'Cancelado' THEN 1 ELSE 0 END) as pending_orders
    FROM users
    LEFT JOIN orders ON users.id = orders.tecnico_id
    WHERE users.role = 'Técnico'
    GROUP BY users.id
  `).all();

  const installationProgress = db.prepare(`
    SELECT status, COUNT(*) as count 
    FROM orders 
    GROUP BY status
  `).all();

  res.json({
    sales: sales.count,
    activeClients: activeClients.count,
    pendingOS: pendingOS.count,
    activeTecnicos: activeTecnicos.count,
    vendorStats,
    techStats,
    installationProgress
  });
});

// Vite middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
