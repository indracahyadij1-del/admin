import { supabase } from '../../../../lib/supabase';

// Table: transaksi_penarikan dari rekber-game
const TABLE = 'transaksi_penarikan';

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

// Approve atau Reject penarikan
export async function PATCH(request) {
  try {
    const { id, action } = await request.json();

    if (!id) {
      return Response.json({ ok: false, error: 'Missing id' }, { status: 400 });
    }

    // Ambil data transaksi
    const { data: transaksi, error: fetchError } = await supabase
      .from(TABLE)
      .select('nama_user, jumlah_penarikan')
      .eq('id', id)
      .single();

    if (fetchError) {
      return Response.json({ ok: false, error: fetchError.message }, { status: 500 });
    }

    if (action === 'approve') {
      // Update status penarikan jadi APPROVED
      const { data: updatedPenarikan, error: updateError } = await supabase
        .from(TABLE)
        .update({ status: 'APPROVED' })
        .eq('id', id)
        .select()
        .single();

      if (updateError) {
        return Response.json({ ok: false, error: updateError.message }, { status: 500 });
      }

      return Response.json({ ok: true, data: updatedPenarikan });
    }

    if (action === 'reject') {
      // Rollback: kembalikan saldo ke user karena penarikan ditolak
      const { data: user } = await supabase
        .from('data_user')
        .select('saldo_deposit')
        .ilike('nama_user', transaksi.nama_user)
        .single();

      const newSaldo = (user?.saldo_deposit || 0) + transaksi.jumlah_penarikan;

      await supabase
        .from('data_user')
        .update({ saldo_deposit: newSaldo })
        .ilike('nama_user', transaksi.nama_user);

      // Update status penarikan jadi REJECTED
      const { data: updatedPenarikan, error: updateError } = await supabase
        .from(TABLE)
        .update({ status: 'REJECTED' })
        .eq('id', id)
        .select()
        .single();

      if (updateError) {
        return Response.json({ ok: false, error: updateError.message }, { status: 500 });
      }

      return Response.json({ ok: true, data: updatedPenarikan, newSaldo });
    }

    return Response.json({ ok: false, error: 'Invalid action' }, { status: 400 });

  } catch (error) {
    return Response.json({ ok: false, error: error.message }, { status: 500 });
  }
}
