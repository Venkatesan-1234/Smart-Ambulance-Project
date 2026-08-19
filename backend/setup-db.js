/**
 * Run this script ONCE to set up your Supabase database.
 * Usage:  node setup-db.js
 */
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function setup() {
  console.log('🚀 Setting up Smart Ambulance database...\n');

  // ── Try inserting directly (tables may already exist) ──────────────────
  // If tables don't exist, we'll get an error that tells us to create them.

  // Seed ambulances
  const ambulances = [
    { name: 'Ambulance Alpha', driver: 'Ravi Kumar', lat: 13.0827, lng: 80.2707, status: 'available', vehicle: 'MH-01-AM-1001', hospital: 'Apollo Hospital' },
    { name: 'Ambulance Beta', driver: 'Priya Singh', lat: 13.0900, lng: 80.2500, status: 'available', vehicle: 'MH-01-AM-1002', hospital: 'Fortis Hospital' },
    { name: 'Ambulance Gamma', driver: 'Arjun Mehta', lat: 13.0650, lng: 80.2900, status: 'available', vehicle: 'MH-01-AM-1003', hospital: 'MIOT Hospital' },
    { name: 'Ambulance Delta', driver: 'Sneha Rao', lat: 13.1000, lng: 80.2600, status: 'available', vehicle: 'MH-01-AM-1004', hospital: 'Kauvery Hospital' },
    { name: 'Ambulance Echo', driver: 'Karan Patel', lat: 13.0700, lng: 80.2400, status: 'available', vehicle: 'MH-01-AM-1005', hospital: 'Global Hospital' },
  ];

  const { data: ambData, error: ambErr } = await supabase
    .from('ambulances')
    .upsert(ambulances, { onConflict: 'vehicle' })
    .select();

  if (ambErr) {
    console.error('❌ Ambulances table error:', ambErr.message);
    console.error('👉 Please run schema.sql in your Supabase SQL Editor first!\n');
    console.error('   URL: https://supabase.com/dashboard/project/bgjrmwecvyrwdqdedxsx/sql/new');
    return;
  }
  console.log(`✅ ${ambData.length} ambulances seeded!`);

  // Seed hospitals
  const hospitals = [
    { name: 'Apollo Hospital', address: 'Greams Road, Chennai', lat: 13.0637, lng: 80.2456, phone: '+91-44-28294429' },
    { name: 'Fortis Malar Hospital', address: 'Gandhi Nagar, Adyar', lat: 13.0012, lng: 80.2565, phone: '+91-44-42892222' },
    { name: 'MIOT International', address: 'Manapakkam, Chennai', lat: 13.0142, lng: 80.1831, phone: '+91-44-22490044' },
    { name: 'Kauvery Hospital', address: 'Radha Krishnan Salai', lat: 13.0515, lng: 80.2565, phone: '+91-44-40006000' },
    { name: 'Global Hospital', address: 'Perumbakkam, Chennai', lat: 12.9283, lng: 80.2143, phone: '+91-44-44777777' },
  ];

  const { data: hosData, error: hosErr } = await supabase
    .from('hospitals')
    .upsert(hospitals, { onConflict: 'name' })
    .select();

  if (hosErr) {
    console.error('❌ Hospitals error:', hosErr.message);
  } else {
    console.log(`✅ ${hosData.length} hospitals seeded!`);
  }

  console.log('\n🎉 Database setup complete! You can now use the app.');
}

setup();
