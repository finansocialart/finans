import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Simple manual .env parser
function loadEnv() {
  const envPath = path.resolve(__dirname, '.env');
  if (!fs.existsSync(envPath)) {
    console.error('.env file not found!');
    process.exit(1);
  }
  const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx === -1) continue;
    const key = trimmed.substring(0, idx).trim();
    const val = trimmed.substring(idx + 1).trim();
    process.env[key] = val;
  }
}

loadEnv();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Error: Supabase environment variables are missing!');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function run() {
  console.log('Fetching staff members...');
  const { data: staff, error } = await supabase
    .from('staff')
    .select('*');

  if (error) {
    console.error('Error fetching staff:', error);
    return;
  }

  console.log('Current staff list:');
  console.table(staff.map(s => ({ id: s.id, display_name: s.display_name, username: s.username, role: s.role })));

  // Find Simge and Tuğba
  const simge = staff.find(s => s.display_name?.toLowerCase() === 'simge' || s.username?.toLowerCase() === 'simge');
  const tugba = staff.find(s => s.display_name?.toLowerCase() === 'tuğba' || s.display_name?.toLowerCase() === 'tugba' || s.username?.toLowerCase() === 'tuğba' || s.username?.toLowerCase() === 'tugba');

  if (!simge) {
    console.error('Simge not found in staff!');
  }
  if (!tugba) {
    console.error('Tuğba not found in staff!');
  }

  if (!simge || !tugba) {
    console.log('Could not proceed with swap because Simge or Tuğba was not found.');
    return;
  }

  const roleSimge = simge.role;
  const roleTugba = tugba.role;

  console.log(`Swapping roles: Simge ("${roleSimge}") <-> Tuğba ("${roleTugba}")`);

  // Update Simge's role
  const { error: err1 } = await supabase
    .from('staff')
    .update({ role: roleTugba })
    .eq('id', simge.id);

  if (err1) {
    console.error('Error updating Simge:', err1);
    return;
  }

  // Update Tuğba's role
  const { error: err2 } = await supabase
    .from('staff')
    .update({ role: roleSimge })
    .eq('id', tugba.id);

  if (err2) {
    console.error('Error updating Tuğba:', err2);
    return;
  }

  console.log('Roles swapped successfully!');

  // Verify the update
  const { data: updatedStaff, error: errFetch } = await supabase
    .from('staff')
    .select('*');

  if (errFetch) {
    console.error('Error refetching staff:', errFetch);
    return;
  }

  console.log('Updated staff list:');
  console.table(updatedStaff.map(s => ({ id: s.id, display_name: s.display_name, username: s.username, role: s.role })));
}

run();
