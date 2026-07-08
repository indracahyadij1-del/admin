import { supabase } from '../../../../lib/supabase';

export async function GET() {
  const { data, error } = await supabase
    .from('data_user')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return Response.json({ ok: false, error: error.message }, { status: 500 });
  }

  return Response.json({ ok: true, data });
}
