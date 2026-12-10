import {NextRequest,NextResponse} from "next/server";
import {callback,config,cookieOptions,eq,identity,open,seal,SESSION,STATE} from "../../../../lib/github-auth";
export const dynamic="force-dynamic";
export async function GET(req:NextRequest){
  const c=config();
  if(!c)return NextResponse.json({error:"github_not_configured"},{status:503,headers:{"Cache-Control":"no-store"}});
  const done=(status:"ok"|"error")=>{
    const url=new URL("/",c.origin);url.searchParams.set("github",status);
    const response=NextResponse.redirect(url,303);
    response.headers.set("Cache-Control","no-store");
    response.cookies.set(STATE,"",cookieOptions(0,c.origin));
    return response;
  };
  if(req.nextUrl.origin!==c.origin)return done("error");
  const q=req.nextUrl.searchParams,state=q.get("state"),code=q.get("code");
  const flow=open<{state:string;verifier:string}>(req.cookies.get(STATE)?.value,c.sessionKey);
  if(!state||!code||q.has("error")||!flow||!eq(state,flow.state))return done("error");
  try{
    const tokenResponse=await fetch("https://github.com/login/oauth/access_token",{
      method:"POST",headers:{"Accept":"application/json","Content-Type":"application/x-www-form-urlencoded"},
      body:new URLSearchParams({client_id:c.clientId,client_secret:c.clientSecret,code,redirect_uri:callback(c),code_verifier:flow.verifier}),
      cache:"no-store",signal:AbortSignal.timeout(8000),
    });
    if(!tokenResponse.ok)return done("error");
    const token=await tokenResponse.json() as {access_token?:unknown;scope?:unknown};
    if(typeof token.access_token!=="string"||token.access_token.length>500)return done("error");
    const scopes=typeof token.scope==="string"?token.scope.split(/[,\s]+/).filter(Boolean):[];
    if(scopes.length)return done("error");
    const api=await fetch("https://api.github.com/user",{
      headers:{Authorization:"Bearer "+token.access_token,Accept:"application/vnd.github+json"},
      cache:"no-store",signal:AbortSignal.timeout(8000),
    });
    if(!api.ok)return done("error");
    const user=identity(await api.json());
    if(!user)return done("error");
    const res=done("ok");
    // The access token is never stored, returned, or logged.
    res.cookies.set(SESSION,seal(user,c.sessionKey,60*60*24),cookieOptions(60*60*24,c.origin));
    return res;
  }catch{return done("error")}
}
