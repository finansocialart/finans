import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://piffaggeshfrubyjkhej.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBpZmZhZ2dlc2hmcnVieWpraGVqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg3NjkzMzEsImV4cCI6MjA5NDM0NTMzMX0.Bp4A-VwFMuOgpIqL_yud-i85uwnjxNZ4hXMNxNKu1HA';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function runDeepAudit() {
  console.log("=== DEEP SYSTEM AUDIT STARTING ===");
  const errorsFound = [];

  // 1. Audit active_clients insert & max id
  try {
    const { data: clients } = await supabase.from('active_clients').select('*');
    console.log(`[active_clients] Count: ${clients.length}`);
    const maxClientId = Math.max(...clients.map(c => c.id), 0);

    // Test insert new client without id
    const { data: newClient, error: cErr } = await supabase.from('active_clients').insert([{
      id: maxClientId + 1,
      name: 'Audit Test Müşteri',
      client_code: 'AUDIT01',
      package: 'Test Paket',
      monthly_fee: 1000,
      payment_day: 1,
      durum: 'aktif'
    }]).select();

    if (cErr) {
      errorsFound.push({ table: 'active_clients', error: cErr.message });
      console.error("❌ active_clients insert error:", cErr.message);
    } else {
      console.log("✅ active_clients insert OK ID:", newClient[0].id);
      // Clean up test client
      await supabase.from('active_clients').delete().eq('id', newClient[0].id);
    }
  } catch (e) {
    errorsFound.push({ table: 'active_clients', error: e.message });
  }

  // 2. Audit staff insert & max id
  try {
    const { data: staffList } = await supabase.from('staff').select('*');
    console.log(`[staff] Count: ${staffList.length}`);
    const maxStaffId = Math.max(...staffList.map(s => s.id), 0);

    const { data: newStaff, error: sErr } = await supabase.from('staff').insert([{
      id: maxStaffId + 1,
      display_name: 'Audit Test Personel',
      username: 'audittest',
      role: 'Grafiker',
      class: 'Çalışan',
      base_salary: 20000,
      can_assign_task: false,
      can_add_client: true
    }]).select();

    if (sErr) {
      errorsFound.push({ table: 'staff', error: sErr.message });
      console.error("❌ staff insert error:", sErr.message);
    } else {
      console.log("✅ staff insert OK ID:", newStaff[0].id);
      await supabase.from('staff').delete().eq('id', newStaff[0].id);
    }
  } catch (e) {
    errorsFound.push({ table: 'staff', error: e.message });
  }

  // 3. Audit finance_staff_payments foreign key
  try {
    const { data: staffList } = await supabase.from('staff').select('id').limit(1);
    if (staffList.length > 0) {
      const realStaffId = staffList[0].id;
      const { data: spData, error: spErr } = await supabase.from('finance_staff_payments').insert([{
        staff_id: realStaffId,
        base_salary: 20000,
        advance_amount: 0,
        commission_amount: 0,
        bonus_amount: 0,
        deduction_amount: 0,
        amount_paid: 0,
        period: '2026-08',
        status: 'unpaid'
      }]).select();

      if (spErr) {
        errorsFound.push({ table: 'finance_staff_payments', error: spErr.message });
        console.error("❌ finance_staff_payments insert error:", spErr.message);
      } else {
        console.log("✅ finance_staff_payments insert OK ID:", spData[0].id);
        await supabase.from('finance_staff_payments').delete().eq('id', spData[0].id);
      }
    }
  } catch (e) {
    errorsFound.push({ table: 'finance_staff_payments', error: e.message });
  }

  // 4. Audit finance_expenses insert
  try {
    const { data: expData, error: expErr } = await supabase.from('finance_expenses').insert([{
      expense_date: '2026-08-05',
      category: 'Ofis Gideri',
      description: 'Audit Test Gider',
      amount: 500,
      period: '2026-08',
      payment_method: 'Banka'
    }]).select();

    if (expErr) {
      errorsFound.push({ table: 'finance_expenses', error: expErr.message });
      console.error("❌ finance_expenses insert error:", expErr.message);
    } else {
      console.log("✅ finance_expenses insert OK ID:", expData[0].id);
      await supabase.from('finance_expenses').delete().eq('id', expData[0].id);
    }
  } catch (e) {
    errorsFound.push({ table: 'finance_expenses', error: e.message });
  }

  // 5. Audit finance_cash_journal insert
  try {
    const { data: jData, error: jErr } = await supabase.from('finance_cash_journal').insert([{
      transaction_date: '2026-08-05',
      account: 'Banka',
      type: 'Giriş',
      description: 'Audit Test Kasa Hareketi',
      amount: 1000,
      period: '2026-08'
    }]).select();

    if (jErr) {
      errorsFound.push({ table: 'finance_cash_journal', error: jErr.message });
      console.error("❌ finance_cash_journal insert error:", jErr.message);
    } else {
      console.log("✅ finance_cash_journal insert OK ID:", jData[0].id);
      await supabase.from('finance_cash_journal').delete().eq('id', jData[0].id);
    }
  } catch (e) {
    errorsFound.push({ table: 'finance_cash_journal', error: e.message });
  }

  // 6. Audit finance_credit_cards insert
  try {
    const { data: cardData, error: cardErr } = await supabase.from('finance_credit_cards').insert([{
      card_name: 'Audit Test Kart',
      limit: 50000,
      used_amount: 0,
      minimum_payment: 0,
      due_date: '2026-08-25',
      period: '2026-08'
    }]).select();

    if (cardErr) {
      errorsFound.push({ table: 'finance_credit_cards', error: cardErr.message });
      console.error("❌ finance_credit_cards insert error:", cardErr.message);
    } else {
      console.log("✅ finance_credit_cards insert OK ID:", cardData[0].id);
      await supabase.from('finance_credit_cards').delete().eq('id', cardData[0].id);
    }
  } catch (e) {
    errorsFound.push({ table: 'finance_credit_cards', error: e.message });
  }

  // 7. Audit finance_taxes insert
  try {
    const { data: taxData, error: taxErr } = await supabase.from('finance_taxes').insert([{
      period: '2099-12', // future period test
      kdv: 0,
      muhtasar: 0,
      sgk: 0,
      gecici_vergi: 0,
      amount_paid: 0,
      status: 'unpaid',
      due_date: '2099-12-26'
    }]).select();

    if (taxErr) {
      errorsFound.push({ table: 'finance_taxes', error: taxErr.message });
      console.error("❌ finance_taxes insert error:", taxErr.message);
    } else {
      console.log("✅ finance_taxes insert OK ID:", taxData[0].id);
      await supabase.from('finance_taxes').delete().eq('id', taxData[0].id);
    }
  } catch (e) {
    errorsFound.push({ table: 'finance_taxes', error: e.message });
  }

  // 8. Audit activity_log insert
  try {
    const { data: logData, error: logErr } = await supabase.from('activity_log').insert([{
      user_name: 'Audit Bot',
      action: 'Sistem Testi',
      details: 'Audit Test Kaydı',
      target_name: 'GENEL'
    }]).select();

    if (logErr) {
      errorsFound.push({ table: 'activity_log', error: logErr.message });
      console.error("❌ activity_log insert error:", logErr.message);
    } else {
      console.log("✅ activity_log insert OK ID:", logData[0].id);
      await supabase.from('activity_log').delete().eq('id', logData[0].id);
    }
  } catch (e) {
    errorsFound.push({ table: 'activity_log', error: e.message });
  }

  console.log("=== DEEP SYSTEM AUDIT SUMMARY ===");
  if (errorsFound.length === 0) {
    console.log("🎉 ALL TABLES & MUTATORS PASSED DEEP AUDIT WITHOUT ERRORS!");
  } else {
    console.log("⚠️ ERRORS FOUND:", JSON.stringify(errorsFound, null, 2));
  }
}

runDeepAudit();
