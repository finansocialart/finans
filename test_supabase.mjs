import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://piffaggeshfrubyjkhej.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBpZmZhZ2dlc2hmcnVieWpraGVqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg3NjkzMzEsImV4cCI6MjA5NDM0NTMzMX0.Bp4A-VwFMuOgpIqL_yud-i85uwnjxNZ4hXMNxNKu1HA';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testTables() {
  const tables = [
    'active_clients',
    'staff',
    'finance_client_payments',
    'finance_expenses',
    'finance_cash_journal',
    'finance_taxes',
    'finance_credit_cards',
    'finance_staff_payments',
    'activity_log'
  ];

  for (const table of tables) {
    const { data, error } = await supabase.from(table).select('*').limit(1);
    if (error) {
      console.error(`❌ Table '${table}' ERROR:`, error.message);
    } else {
      console.log(`✅ Table '${table}' OK, row count sample:`, data.length);
    }
  }
}

testTables();
