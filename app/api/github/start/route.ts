import {NextRequest,NextResponse} from "next/server";
import {callback,challenge,config,cookieOptions,random,seal,STATE} from "../../../../lib/github-auth";
export const dynamic="force-dynamic";
export function GET(req:NextRequest){
  const c=config();
  if(!c)return NextResponse.json({error:"github_not_configured"},{status:503,headers:{"Cache-Control":"no-store"}});
  if(req.nextUrl.origin!==c.origin)return NextResponse.redirect(new URL("/api/github/start",c.origin),303);
  const state=random(),verifier=random();
  const url=new URL("https://github.com/login/oauth/authorize");
  url.search=new URLSearchParams({client_id:c.clientId,redirect_uri:callback(c),state,code_challenge:challenge(verifier),code_challenge_method:"S256",allow_signup:"false"}).toString();
  const response=NextResponse.redirect(url,303);
  response.headers.set("Cache-Control","no-store");
  response.cookies.set(STATE,seal({state,verifier},c.sessionKey,600),cookieOptions(600,c.origin));
  return response;
}
