import {jwtVerify} from 'jose';

// The browser chooses a fresh nonce per popup. A UNIQUE constraint keeps
// even a captured identity token from opening a second app session.
export async function identity(keys, credential, nonce, clientId){
  const {payload:p}=await jwtVerify(credential,keys,{
    algorithms:['RS256'],issuer:['https://accounts.google.com','accounts.google.com'],
    audience:clientId,requiredClaims:['iat','exp','sub'],maxTokenAge:'5m',clockTolerance:10
  });
  if(p.nonce!==nonce || typeof p.sub!=='string' || !/^[0-9]{1,255}$/.test(p.sub) ||
     p.email_verified!==true || typeof p.email!=='string' || p.email.length>254 ||
     (p.azp!==undefined && p.azp!==clientId))throw Error('invalid identity');
  // Restrict first enrolment to addresses for which Google is authoritative.
  const email=p.email.toLowerCase();
  if(!email.endsWith('@gmail.com') && !p.hd)throw Error('unsupported account');
  return {uid:p.sub,email};
}
