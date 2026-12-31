import {getServerClient} from '@/lib/supabase/server';
import {moderateWish} from '@/lib/actions/wishes';
export const metadata={title:'Lời chúc | Hezb Wedding',robots:{index:false,follow:false}};
export default async function WishesPage(){
  const client=await getServerClient();
  const result=client?await client.from('wedding_wishes').select('id,name,message,status,created_at,template:wedding_templates(slug)').order('created_at',{ascending:false}).limit(100):null;
  const rows=(result?.data??[]) as unknown as {id:string;name:string;message:string;status:string;created_at:string;template:{slug:string}|null}[];
  return <><div className="admin-topline"><div><p className="eyebrow">Sổ lưu bút</p><h1>Quản lý lời chúc</h1></div></div><p>Lời chúc mới cần duyệt trước khi công khai. Đây là lời chúc trên thiệp mẫu, chưa phải dữ liệu thiệp riêng của khách hàng.</p>
  {!result||result.error?<p className="admin-note">Chưa có bảng lời chúc. Chạy migration supabase/0010_wedding_guestbook.sql trong Supabase SQL Editor.</p>:rows.length===0?<p className="admin-note">Chưa có lời chúc.</p>:<div className="admin-grid">{rows.map(row=><article key={row.id} className="admin-card" style={{padding:18,border:'1px solid #d5d5d5',borderRadius:12,overflowWrap:'anywhere'}}><p className="eyebrow">{row.template?.slug} · {new Date(row.created_at).toLocaleDateString('vi-VN')}</p><h3>{row.name}</h3><p>{row.message}</p><p>{row.status==='approved'?'Đang hiện':row.status==='hidden'?'Đã ẩn':'Chờ duyệt'}</p><form action={moderateWish} className="admin-actions"><input type="hidden" name="id" value={row.id}/><button className="btn primary" name="status" value="approved">Duyệt / hiện</button><button className="btn" name="status" value="hidden">Ẩn</button><button className="btn" name="status" value="delete">Xóa</button></form></article>)}</div>}</>
}
