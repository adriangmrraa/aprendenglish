import {NextRequest,NextResponse} from "next/server";
import {config,identity,open,SESSION} from "../../../../lib/github-auth";
export const dynamic="force-dynamic";
export function GET(req:NextRequest){
  const c=config(),configured=c!==null&&req.nextUrl.origin===c.origin;
  const user=configured?identity(open(req.cookies.get(SESSION)?.value,c.sessionKey)):null;
  return NextResponse.json({configured,user},{headers:{"Cache-Control":"private, no-store","Vary":"Cookie"}});
}
