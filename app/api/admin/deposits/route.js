import { supabase } from '../../../../lib/supabase';

// Table: transaksi_deposit dari rekber-game
const TABLE = 'transaksi_deposit';

export async function GET() {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return Response.json({ ok: false, error: error.message }, { status: 500 });
  }

  return Response.json({ ok: true, data });
}

// Approve deposit
export async function PATCH(request) {
  try {
    const { id, action } = await request.json();

    if (!id) {
      return Response.json({ ok: false, error: 'Missing id' }, { status: 400 });
    }

    // Ambil data user terkait
    const { data: transaksi, error: fetchError } = await supabase
      .from(TABLE)
      .select('nama_user, jumlah_deposit')
      .eq('id', id)
      .single();

    if (fetchError) {
      return Response.json({ ok: false, error: fetchError.message }, { status: 500 });
    }

    if (action === 'approve') {
      // Update status deposit jadi APPROVED
      const { data: updatedDeposit, error: updateError } = await supabase
        .from(TABLE)
        .update({ status: 'APPROVED' })
        .eq('id', id)
        .select()
        .single();

      if (updateError) {
        return Response.json({ ok: false, error: updateError.message }, { status: 500 });
      }

      // Update saldo user
      const { data: user } = await supabase
        .from('data_user')
        .select('saldo_deposit')
        .ilike('nama_user', transaksi.nama_user)
        .single();

      const newSaldo = (user?.saldo_deposit || 0) + transaksi.jumlah_deposit;

      await supabase
        .from('data_user')
        .update({ saldo_deposit: newSaldo })
        .ilike('nama_user', transaksi.nama_user);

      return Response.json({ ok: true, data: updatedDeposit, newSaldo });
    }

    if (action === 'reject') {
      const { data: updatedDeposit, error: updateError } = await supabase
        .from(TABLE)
        .update({ status: 'REJECTED' })
        .eq('id', id)
        .select()
        .single();

      if (updateError) {
        return Response.json({ ok: false, error: updateError.message }, { status: 500 });
      }

      return Response.json({ ok: true, data: updatedDeposit });
    }

    return Response.json({ ok: false, error: 'Invalid action' }, { status: 400 });

  } catch (error) {
    return Response.json({ ok: false, error: error.message }, { status: 500 });
  }
}
