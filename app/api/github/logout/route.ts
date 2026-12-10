import {NextRequest,NextResponse} from "next/server";
import {config,cookieOptions,SESSION,STATE} from "../../../../lib/github-auth";
export const dynamic="force-dynamic";
export function POST(req:NextRequest){
  const c=config();
  if(!c||req.nextUrl.origin!==c.origin||req.headers.get("origin")!==c.origin)return NextResponse.json({error:"forbidden"},{status:403,headers:{"Cache-Control":"no-store"}});
  const res=NextResponse.json({user:null},{headers:{"Cache-Control":"no-store"}});
  for(const key of [SESSION,STATE])res.cookies.set(key,"",cookieOptions(0,c.origin));
  return res;
}
