import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { createClient } from "@supabase/supabase-js";

const app = express();
app.use(express.json());

const PORT = 3000;
const MASTER_LICENSE_KEY = process.env.MASTER_LICENSE_KEY || "unmanage2026";


const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const ADMIN_SECRET = process.env.ADMIN_SECRET || 'unmanage-admin-secret-2026';

const supabase = supabaseUrl && supabaseServiceRoleKey 
  ? createClient(supabaseUrl, supabaseServiceRoleKey) 
  : null;

// API Routes

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Authenticate / Register a user with approval system
app.post("/api/auth/signup", async (req, res) => {
  const { email, password, secretKey } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  if (secretKey !== MASTER_LICENSE_KEY && secretKey !== process.env.VITE_SECRET_KEY && secretKey !== "unmanage2026") {
    return res.status(403).json({ error: "Invalid registration secret key." });
  }

  if (supabase) {
    // Admin is auto-approved, everyone else is pending
    const status = email === 'unlynq@gmail.com' ? 'approved' : 'pending';

    const { data: userData, error: userError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      app_metadata: { status }
    });

    if (userError) {
      return res.status(400).json({ error: userError.message });
    }

    return res.json({ 
      success: true, 
      message: status === 'approved' ? "Account created securely." : "Account created. Awaiting approval.", 
      user: userData.user 
    });
  } else {
    return res.status(500).json({ error: "Supabase is not configured yet on the backend." });
  }
});

// Standard login with approval check
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  if (supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return res.status(401).json({ error: error.message });
    }

    const status = data.user.app_metadata?.status || 'pending';
    
    if (status !== 'approved') {
      // Don't issue token if not approved
      await supabase.auth.signOut(); // Just in case, though it's server-side
      return res.status(403).json({ error: status === 'rejected' ? "Your account was rejected." : "Your account is awaiting approval." });
    }

    return res.json({ 
      success: true, 
      token: data.session.access_token,
      user: data.user 
    });
  } else {
    return res.status(500).json({ error: "Supabase is not configured yet on the backend." });
  }
});

// Validate existing token
app.get("/api/auth/me", async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No token provided" });
  }

  const token = authHeader.split(" ")[1];
  
  if (supabase) {
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) {
      return res.status(401).json({ error: "Invalid token" });
    }
    
    const status = data.user.app_metadata?.status || 'pending';
    if (status !== 'approved') {
       return res.status(403).json({ error: "Your account is awaiting approval." });
    }

    return res.json({ user: data.user });
  } else {
    return res.status(500).json({ error: "Supabase is not configured yet on the backend." });
  }
});

// ---- Admin Routes ---- //
async function checkAdmin(req: any) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return false;
  const token = authHeader.split(" ")[1];
  const { data, error } = await supabase!.auth.getUser(token);
  if (error || !data.user || data.user.email !== 'unlynq@gmail.com') return false;
  return true;
}

app.get("/api/admin/users", async (req, res) => {
  if (!supabase) return res.status(500).json({ error: "Config missing" });
  if (!(await checkAdmin(req))) return res.status(403).json({ error: "Unauthorized" });

  const { data, error } = await supabase.auth.admin.listUsers();
  if (error) return res.status(500).json({ error: error.message });
  
  return res.json({ users: data.users });
});

app.post("/api/admin/users/:id/approve", async (req, res) => {
  if (!supabase) return res.status(500).json({ error: "Config missing" });
  if (!(await checkAdmin(req))) return res.status(403).json({ error: "Unauthorized" });

  const { id } = req.params;
  const { error } = await supabase.auth.admin.updateUserById(id, { app_metadata: { status: 'approved' } });
  if (error) return res.status(500).json({ error: error.message });
  
  return res.json({ success: true });
});

app.post("/api/admin/users/:id/reject", async (req, res) => {
  if (!supabase) return res.status(500).json({ error: "Config missing" });
  if (!(await checkAdmin(req))) return res.status(403).json({ error: "Unauthorized" });

  const { id } = req.params;
  const { error } = await supabase.auth.admin.updateUserById(id, { app_metadata: { status: 'rejected' } });
  if (error) return res.status(500).json({ error: error.message });
  
  return res.json({ success: true });
});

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
