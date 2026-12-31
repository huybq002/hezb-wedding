import { getPublicClient } from '@/lib/supabase/public';
import { checkRateLimit } from '@/lib/rate-limit';
import { validateWish } from '@/lib/wishes';

const validSlug=(s:unknown):s is string=>typeof s==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)&&s.length<100;
async function templateFor(slug:string){
  const client=getPublicClient();
  if(!client)return null;
  const {data,error}=await client.from('wedding_templates').select('id').eq('slug',slug).eq('is_published',true).maybeSingle();
  return !error&&data?{client,id:data.id}:null;
}
export async function GET(request:Request){
  const slug=new URL(request.url).searchParams.get('slug');
  if(!validSlug(slug))return Response.json({available:false,rows:[]},{status:400});
  const template=await templateFor(slug);
  if(!template)return Response.json({available:false,rows:[]},{status:404});
  const {data,error}=await template.client.from('wedding_wishes').select('name,message').eq('template_id',template.id).eq('status','approved').order('created_at',{ascending:false}).limit(30);
  return Response.json({available:!error,rows:error?[]:data??[]},{headers:{'cache-control':'no-store'}});
}
export async function POST(request:Request){
  const origin=request.headers.get('origin');if(origin&&origin!==new URL(request.url).origin)return Response.json({ok:false,message:'Yêu cầu không hợp lệ.'},{status:403});
  if(!(await checkRateLimit('wish')))return Response.json({ok:false,message:'Bạn gửi quá nhanh. Hãy thử lại sau.'},{status:429});
  let input;try{const text=await request.text();if(text.length>3000)throw Error();input=JSON.parse(text)}catch{return Response.json({ok:false,message:'Yêu cầu không hợp lệ.'},{status:400})}
  const wish=validateWish(input?.name,input?.message);
  if(!wish||!validSlug(input?.slug)||input?.consent!==true)return Response.json({ok:false,message:'Vui lòng nhập lời chúc phù hợp, không có link, số điện thoại hoặc nội dung spam.'},{status:400});
  const template=await templateFor(input.slug);
  if(!template)return Response.json({ok:false,message:'Không tìm thấy thiệp.'},{status:404});
  const {error}=await template.client.from('wedding_wishes').insert({template_id:template.id,...wish});
  if(error)return Response.json({ok:false,message:'Sổ lời chúc chưa sẵn sàng hoặc nội dung không hợp lệ.'},{status:503});
  return Response.json({ok:true});
}
