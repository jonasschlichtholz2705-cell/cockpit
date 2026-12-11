import { createAdminClient } from '@/lib/supabase/admin';
import { ladeCockpit } from '@/lib/cockpit';
const ORIGIN = 'https://command-center-snowy-gamma.vercel.app';
function headers(req: Request) {
 const h: Record<string,string> = {'Cache-Control':'private, no-store',Vary:'Origin','X-Content-Type-Options':'nosniff'};
 if(req.headers.get('origin')===ORIGIN) Object.assign(h,{'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'GET, OPTIONS','Access-Control-Allow-Headers':'Authorization'});
 return h;
}
export function OPTIONS(req: Request) {return new Response(null,{status:req.headers.get('origin')===ORIGIN?204:403,headers:headers(req)});}
export async function GET(req: Request) {
 const h=headers(req),origin=req.headers.get('origin');
 if(origin&&origin!==ORIGIN)return Response.json({error:'Forbidden'},{status:403,headers:h});
 const token=req.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1];
 if(!token)return Response.json({error:'Authentication required'},{status:401,headers:h});
 try {
  const db=createAdminClient();
  const {data,error}=await db.auth.getUser(token);
  if(error||!data.user)return Response.json({error:'Invalid session'},{status:401,headers:h});
  if(data.user.id!=='990f10db-dc43-4922-aa5c-0a0f76958cc9'||data.user.email?.toLowerCase()!=='jonasschlichtholz2705@gmail.com')return Response.json({error:'Forbidden'},{status:403,headers:h});
  const {data:partner,error:pe}=await db.from('partner').select('id').eq('user_id',data.user.id).maybeSingle();
  if(pe||!partner)return Response.json({error:'Partner assignment unavailable'},{status:403,headers:h});
  const cockpit=await ladeCockpit(partner.id);
  return Response.json({schema:1,fetchedAt:new Date().toISOString(),data:cockpit},{headers:h});
 }catch{return Response.json({error:'Business sources temporarily unavailable'},{status:503,headers:h});}
}
