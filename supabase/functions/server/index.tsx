import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "jsr:@supabase/supabase-js@2.49.8";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Helper to get authenticated user
const getAuthUser = async (authHeader: string | null) => {
  if (!authHeader) return null;
  const token = authHeader.split(' ')[1];
  if (!token) return null;

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_ANON_KEY')!,
  );

  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error) {
    console.log('Auth error:', error.message);
    return null;
  }
  return user;
};

// Health check endpoint
app.get("/make-server-665c8803/health", (c) => {
  return c.json({ status: "ok" });
});

// ==================== DEALS ROUTES ====================

// Get all deals
app.get("/make-server-665c8803/deals", async (c) => {
  try {
    const deals = await kv.getByPrefix("deal:");
    return c.json({ deals: deals || [] });
  } catch (error: any) {
    console.log('Error fetching deals:', error.message);
    return c.json({ error: error.message }, 500);
  }
});

// Get single deal
app.get("/make-server-665c8803/deals/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const deal = await kv.get(`deal:${id}`);

    if (!deal) {
      return c.json({ error: "Deal not found" }, 404);
    }

    return c.json({ deal });
  } catch (error: any) {
    console.log('Error fetching deal:', error.message);
    return c.json({ error: error.message }, 500);
  }
});

// Create deal (business only)
app.post("/make-server-665c8803/deals", async (c) => {
  try {
    const authHeader = c.req.header("Authorization");
    const user = await getAuthUser(authHeader);

    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const body = await c.req.json();
    const dealId = crypto.randomUUID();

    const deal = {
      id: dealId,
      ...body,
      createdBy: user.id,
      createdAt: new Date().toISOString(),
      subscriberCount: 0,
      rating: 4.5,
    };

    await kv.set(`deal:${dealId}`, deal);

    return c.json({ deal });
  } catch (error: any) {
    console.log('Error creating deal:', error.message);
    return c.json({ error: error.message }, 500);
  }
});

// ==================== SUBSCRIPTIONS ROUTES ====================

// Get user subscriptions
app.get("/make-server-665c8803/subscriptions", async (c) => {
  try {
    const authHeader = c.req.header("Authorization");
    const user = await getAuthUser(authHeader);

    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const subscriptions = await kv.getByPrefix(`subscription:${user.id}:`);
    return c.json({ subscriptions: subscriptions || [] });
  } catch (error: any) {
    console.log('Error fetching subscriptions:', error.message);
    return c.json({ error: error.message }, 500);
  }
});

// Create subscription
app.post("/make-server-665c8803/subscriptions", async (c) => {
  try {
    const authHeader = c.req.header("Authorization");
    const user = await getAuthUser(authHeader);

    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const body = await c.req.json();
    const { dealId } = body;

    const deal = await kv.get(`deal:${dealId}`);
    if (!deal) {
      return c.json({ error: "Deal not found" }, 404);
    }

    const subscription = {
      id: crypto.randomUUID(),
      userId: user.id,
      dealId,
      startDate: new Date().toISOString(),
      usedRedemptions: 0,
      status: 'active',
    };

    await kv.set(`subscription:${user.id}:${dealId}`, subscription);

    // Increment subscriber count
    deal.subscriberCount = (deal.subscriberCount || 0) + 1;
    await kv.set(`deal:${dealId}`, deal);

    return c.json({ subscription });
  } catch (error: any) {
    console.log('Error creating subscription:', error.message);
    return c.json({ error: error.message }, 500);
  }
});

// Update subscription (increment redemptions)
app.put("/make-server-665c8803/subscriptions/:dealId", async (c) => {
  try {
    const authHeader = c.req.header("Authorization");
    const user = await getAuthUser(authHeader);

    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const dealId = c.req.param("dealId");
    const subscription = await kv.get(`subscription:${user.id}:${dealId}`);

    if (!subscription) {
      return c.json({ error: "Subscription not found" }, 404);
    }

    subscription.usedRedemptions = (subscription.usedRedemptions || 0) + 1;
    await kv.set(`subscription:${user.id}:${dealId}`, subscription);

    return c.json({ subscription });
  } catch (error: any) {
    console.log('Error updating subscription:', error.message);
    return c.json({ error: error.message }, 500);
  }
});

// ==================== BOOKINGS ROUTES ====================

// Create booking
app.post("/make-server-665c8803/bookings", async (c) => {
  try {
    const authHeader = c.req.header("Authorization");
    const user = await getAuthUser(authHeader);

    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const body = await c.req.json();
    const { dealId, date, time } = body;

    const booking = {
      id: crypto.randomUUID(),
      userId: user.id,
      dealId,
      date,
      time,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };

    await kv.set(`booking:${booking.id}`, booking);

    return c.json({ booking });
  } catch (error: any) {
    console.log('Error creating booking:', error.message);
    return c.json({ error: error.message }, 500);
  }
});

// Get user bookings
app.get("/make-server-665c8803/bookings", async (c) => {
  try {
    const authHeader = c.req.header("Authorization");
    const user = await getAuthUser(authHeader);

    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const allBookings = await kv.getByPrefix("booking:");
    const userBookings = allBookings.filter((b: any) => b.userId === user.id);

    return c.json({ bookings: userBookings || [] });
  } catch (error: any) {
    console.log('Error fetching bookings:', error.message);
    return c.json({ error: error.message }, 500);
  }
});

// ==================== AUTH ROUTES ====================

// Signup
app.post("/make-server-665c8803/auth/signup", async (c) => {
  try {
    const body = await c.req.json();
    const { email, password, name } = body;

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true,
    });

    if (error) {
      console.log('Signup error:', error.message);
      return c.json({ error: error.message }, 400);
    }

    // Create user profile
    if (data.user) {
      await kv.set(`user:${data.user.id}`, {
        id: data.user.id,
        email,
        name,
        createdAt: new Date().toISOString(),
      });
    }

    return c.json({ user: data.user, session: data.session });
  } catch (error: any) {
    console.log('Signup error:', error.message);
    return c.json({ error: error.message }, 500);
  }
});

// Login (handled by Supabase client-side)
// Get current user
app.get("/make-server-665c8803/auth/user", async (c) => {
  try {
    const authHeader = c.req.header("Authorization");
    const user = await getAuthUser(authHeader);

    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const profile = await kv.get(`user:${user.id}`);

    return c.json({ user: profile || user });
  } catch (error: any) {
    console.log('Error fetching user:', error.message);
    return c.json({ error: error.message }, 500);
  }
});

// ==================== SEED ROUTE ====================

// Seed initial deals (one-time setup)
app.post("/make-server-665c8803/seed", async (c) => {
  try {
    const body = await c.req.json();
    const { deals } = body;

    if (!deals || !Array.isArray(deals)) {
      return c.json({ error: "Invalid deals data" }, 400);
    }

    // Check if deals already exist
    const existingDeals = await kv.getByPrefix("deal:");
    if (existingDeals && existingDeals.length > 0) {
      return c.json({ message: "Deals already seeded", count: existingDeals.length });
    }

    // Seed all deals
    for (const deal of deals) {
      await kv.set(`deal:${deal.id}`, deal);
    }

    return c.json({ message: "Deals seeded successfully", count: deals.length });
  } catch (error: any) {
    console.log('Error seeding deals:', error.message);
    return c.json({ error: error.message }, 500);
  }
});

// ==================== REFERRALS ROUTES ====================

// Track referral
app.post("/make-server-665c8803/referrals", async (c) => {
  try {
    const authHeader = c.req.header("Authorization");
    const user = await getAuthUser(authHeader);

    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const body = await c.req.json();
    const { dealId, referredUserId } = body;

    const referral = {
      id: crypto.randomUUID(),
      referrerId: user.id,
      referredUserId,
      dealId,
      commission: 5,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    await kv.set(`referral:${referral.id}`, referral);

    // Update referrer earnings
    const earnings = await kv.get(`earnings:${user.id}`) || { total: 0, referrals: [] };
    earnings.total += 5;
    earnings.referrals.push(referral.id);
    await kv.set(`earnings:${user.id}`, earnings);

    return c.json({ referral });
  } catch (error: any) {
    console.log('Error tracking referral:', error.message);
    return c.json({ error: error.message }, 500);
  }
});

// Get user earnings
app.get("/make-server-665c8803/earnings", async (c) => {
  try {
    const authHeader = c.req.header("Authorization");
    const user = await getAuthUser(authHeader);

    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const earnings = await kv.get(`earnings:${user.id}`) || { total: 0, referrals: [] };

    return c.json({ earnings });
  } catch (error: any) {
    console.log('Error fetching earnings:', error.message);
    return c.json({ error: error.message }, 500);
  }
});

Deno.serve(app.fetch);