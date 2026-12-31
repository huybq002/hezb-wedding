'use server';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/supabase/admin-guard';
import { getServerClient } from '@/lib/supabase/server';

export async function moderateWish(form:FormData){
  if(!await requireAdmin())return;
  const id=form.get('id'),status=form.get('status');
  if(typeof id!=='string'||!/^[a-f0-9-]{36}$/i.test(id)||!['approved','hidden','pending','delete'].includes(String(status)))return;
  const client=await getServerClient();if(!client)return;
  const result=status==='delete'?await client.from('wedding_wishes').delete().eq('id',id):await client.from('wedding_wishes').update({status}).eq('id',id);
  if(result.error)throw new Error('Không thể cập nhật lời chúc.');
  revalidatePath('/admin/wishes');
}
