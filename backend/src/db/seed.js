const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const adminHash = await bcrypt.hash('admin123', 10);
    const userHash = await bcrypt.hash('password', 10);

    await client.query(
      `INSERT INTO users (name,email,password_hash,role) VALUES
        ('Admin User','admin@example.com',$1,'admin'),
        ('Alice Johnson','alice@example.com',$2,'user'),
        ('Bob Smith','bob@example.com',$2,'user')`,
      [adminHash, userHash]
    );

    const events = [
      ['Community Beach Cleanup', 'Join us for a morning of cleaning our local beach and protecting marine life.', 'Santa Monica Beach, CA', "2026-08-15 09:00:00+00", 50, 'Environment', 'https://images.unsplash.com/photo-1618477388954-7852f32655ec?w=800'],
      ['Tech Conference 2026', 'A day of talks from leading engineers on AI, distributed systems and open source.', 'Moscone Center, San Francisco', "2026-09-10 08:30:00+00", 200, 'Technology', 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800'],
      ['Downtown Food Drive', 'Help collect and distribute meals to families in need across the city.', 'City Hall Plaza', "2026-07-30 10:00:00+00", 30, 'Community', 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800'],
      ['Yoga in the Park', 'Free outdoor yoga session for all levels. Bring your mat.', 'Central Park, NY', "2026-08-02 07:00:00+00", 40, 'Wellness', 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800'],
      ['Startup Pitch Night', 'Five early-stage startups pitch to a live audience and panel of investors.', 'WeWork SoMa', "2026-08-22 18:00:00+00", 80, 'Business', 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=800'],
      ['Charity Marathon', '10k charity run supporting local schools. All fitness levels welcome.', 'Golden Gate Park', "2026-10-05 07:30:00+00", 500, 'Sports', 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=800'],
    ];
    for (const [t,d,l,s,c,cat,img] of events) {
      await client.query(
        `INSERT INTO events (title,description,location,starts_at,capacity,category,image_url) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [t,d,l,s,c,cat,img]
      );
    }
    await client.query('COMMIT');
    console.log('✔ Seed complete');
  } catch (e) {
    await client.query('ROLLBACK');
    console.error('Seed failed:', e.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}
seed();
