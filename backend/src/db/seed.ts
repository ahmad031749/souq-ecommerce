import bcrypt from "bcrypt";
import { pool } from "../config/db";

(async () => {
  const adminHash = await bcrypt.hash("Admin@123", 10);
  const userHash = await bcrypt.hash("User@123", 10);

  await pool.query(
    `INSERT INTO users (name, email, password_hash, role) VALUES
     ('Admin', 'admin@shop.com', $1, 'admin'),
     ('Demo User', 'user@shop.com', $2, 'user'),
     ('Demo Vendor', 'vendor@shop.com', $2, 'vendor')
     ON CONFLICT (email) DO NOTHING`,
    [adminHash, userHash]
  );

  await pool.query(
    `INSERT INTO categories (name, slug, image_url) VALUES
     ('Electronics', 'electronics', 'https://res.cloudinary.com/demo/image/upload/electronics.jpg'),
     ('Clothing', 'clothing', 'https://res.cloudinary.com/demo/image/upload/clothing.jpg'),
     ('Home & Kitchen', 'home-kitchen', 'https://res.cloudinary.com/demo/image/upload/home.jpg')
     ON CONFLICT (slug) DO NOTHING`
  );

  await pool.query(
    `INSERT INTO products (name, slug, description, price, stock, category_id, image_url, is_featured) VALUES
     ('Wireless Headphones', 'wireless-headphones', 'Noise-cancelling over-ear headphones with 30h battery.', 99.99, 50, 1, 'https://res.cloudinary.com/demo/image/upload/headphones.jpg', true),
     ('Smart Watch', 'smart-watch', 'Fitness tracking, heart-rate monitor, AMOLED display.', 149.99, 35, 1, 'https://res.cloudinary.com/demo/image/upload/watch.jpg', true),
     ('Cotton T-Shirt', 'cotton-t-shirt', 'Premium 100% cotton, available in multiple colors.', 19.99, 200, 2, 'https://res.cloudinary.com/demo/image/upload/tshirt.jpg', true),
     ('Denim Jacket', 'denim-jacket', 'Classic fit denim jacket for all seasons.', 59.99, 80, 2, 'https://res.cloudinary.com/demo/image/upload/jacket.jpg', false),
     ('Coffee Maker', 'coffee-maker', '12-cup programmable coffee maker with auto shut-off.', 79.99, 40, 3, 'https://res.cloudinary.com/demo/image/upload/coffee.jpg', true),
     ('Blender Pro', 'blender-pro', 'High-speed blender, 1200W, 2L jug.', 64.99, 25, 3, 'https://res.cloudinary.com/demo/image/upload/blender.jpg', false)
     ON CONFLICT (slug) DO NOTHING`
  );

  await pool.query(
    `INSERT INTO hero_section (title, subtitle, cta_text, cta_link, image_url, enabled)
     SELECT 'Shop Smarter, Live Better', 'Discover top products with voice search and AI recommendations.', 'Shop Now', '/products', 'https://res.cloudinary.com/demo/image/upload/hero.jpg', true
     WHERE NOT EXISTS (SELECT 1 FROM hero_section)`
  );

  console.log("Seed complete. Admin: admin@shop.com / Admin@123");
  await pool.end();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
