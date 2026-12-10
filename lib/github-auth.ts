import {createHash,createHmac,randomBytes,timingSafeEqual} from "node:crypto";
export type Identity={login:string;name:string;avatar_url:string|null};
export type GithubConfig={origin:string;clientId:string;clientSecret:string;sessionKey:string};
export const STATE="lapacho_oauth_v1", SESSION="lapacho_session_v1";
export const officialOrigin="https://aprendenglish.vercel.app";
export function config():GithubConfig|null {
  const clientId=process.env.GITHUB_CLIENT_ID,clientSecret=process.env.GITHUB_CLIENT_SECRET,sessionKey=process.env.LAPACHO_SESSION_KEY;
  if(!clientId||!clientSecret||!sessionKey||sessionKey.length<32)return null;
  let u:URL;
  try{u=new URL(process.env.LAPACHO_ORIGIN||officialOrigin)}catch{return null}
  if(u.protocol!=="https:"&&!(u.protocol==="http:"&&["localhost","127.0.0.1"].includes(u.hostname)))return null;
  return {origin:u.origin,clientId,clientSecret,sessionKey};
}
export const random=()=>randomBytes(32).toString("base64url");
export const challenge=(verifier:string)=>createHash("sha256").update(verifier).digest("base64url");
export function seal<T extends object>(value:T,key:string,seconds:number,now=Date.now()){
  const body=Buffer.from(JSON.stringify({value,exp:now+seconds*1000})).toString("base64url");
  const mac=createHmac("sha256",key).update(body).digest("base64url");
  return body+"."+mac;
}
export function eq(a:string,b:string){
  const left=Buffer.from(a),right=Buffer.from(b);
  return left.length===right.length&&timingSafeEqual(left,right);
}
export function open<T>(sealed:string|undefined,key:string,now=Date.now()):T|null{
  if(!sealed||sealed.length>4000||! /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(sealed))return null;
  const [body,mac]=sealed.split(".");
  if(!eq(mac,createHmac("sha256",key).update(body).digest("base64url")))return null;
  try{const x=JSON.parse(Buffer.from(body,"base64url").toString("utf8"));return x.exp>now&&x.value&&typeof x.value==="object"?x.value as T:null}catch{return null}
}
export function identity(input:unknown):Identity|null{
  if(!input||typeof input!=="object")return null;
  const x=input as Record<string,unknown>;
  if(typeof x.login!=="string"||! /^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(x.login))return null;
  const name=typeof x.name==="string"?x.name.trim().replace(/[\u0000-\u001f\u007f]/g,"").slice(0,70):"";
  let avatar_url:string|null=null;
  if(typeof x.avatar_url==="string"&&x.avatar_url.length<300)try{
    const url=new URL(x.avatar_url);
    if(url.protocol==="https:"&&url.hostname==="avatars.githubusercontent.com"&&!url.username&&!url.password)avatar_url=url.toString();
  }catch{}
  return {login:x.login,name:name||x.login,avatar_url};
}
export const callback=(c:GithubConfig)=>c.origin+"/api/github/callback";
export function cookieOptions(maxAge:number,origin:string){
  return {httpOnly:true,sameSite:"lax" as const,secure:origin.startsWith("https:"),path:"/",maxAge};
}
