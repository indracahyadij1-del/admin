import { supabase } from '../../../../lib/supabase';

const TABLE = 'transaksi_rekber';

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

export async function PATCH(request) {
  try {
    const { id, action } = await request.json();

    if (!id) {
      return Response.json({ ok: false, error: 'Missing id' }, { status: 400 });
    }

    let newStatus;
    switch (action) {
      case 'lock':
        newStatus = 'LOCKED';
        break;
      case 'release':
        newStatus = 'RELEASED';
        break;
      case 'cancel':
        newStatus = 'CANCELLED';
        break;
      case 'complete':
        newStatus = 'COMPLETED';
        break;
      default:
        return Response.json({ ok: false, error: 'Invalid action' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from(TABLE)
      .update({ status_transaksi: newStatus })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return Response.json({ ok: false, error: error.message }, { status: 500 });
    }

    return Response.json({ ok: true, data });

  } catch (error) {
    return Response.json({ ok: false, error: error.message }, { status: 500 });
  }
}
