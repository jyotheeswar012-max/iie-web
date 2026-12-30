import { createHash, randomUUID, createPrivateKey, createPublicKey, sign } from 'node:crypto';
import type { KeyObject } from 'node:crypto';

export type ReceiptSignature={algorithm:'ES256';keyId:string;value:string};
export type Receipt<T=unknown>={payload:{schema:string;assessmentId:string;createdAt:string;mode:string;evidence:T};sha256:string;signature?:ReceiptSignature};

function issuer(encoded=process.env.AGROSHIELD_RECEIPT_PRIVATE_KEY):{privateKey:KeyObject;keyId:string;publicKey:JsonWebKey}|null{
  if(!encoded)return null;
  try{
    const privateKey=createPrivateKey({key:Buffer.from(encoded,'base64'),format:'der',type:'pkcs8'});
    if(privateKey.asymmetricKeyType!=='ec'||privateKey.asymmetricKeyDetails?.namedCurve!=='prime256v1')return null;
    const publicKey=createPublicKey(privateKey);
    const keyId=createHash('sha256').update(publicKey.export({format:'der',type:'spki'})).digest('hex');
    return {privateKey,keyId,publicKey:publicKey.export({format:'jwk'}) as JsonWebKey};
  }catch{return null;}
}
export function receiptIssuer(encoded?:string){
  const key=issuer(encoded);
  return key?{configured:true,algorithm:'ES256',keyId:key.keyId,publicKey:key.publicKey}:{configured:false};
}
export function createAssessmentReceipt<T>(evidence:T,createdAt:string,encoded?:string):Receipt<T>{
  const payload={schema:'agroshield.assessment.v1',assessmentId:randomUUID(),createdAt,mode:'research-screening-only',evidence};
  const bytes=Buffer.from(JSON.stringify(payload),'utf8');
  const receipt:Receipt<T>={payload,sha256:createHash('sha256').update(bytes).digest('hex')};
  const key=issuer(encoded);
  if(key)receipt.signature={algorithm:'ES256',keyId:key.keyId,value:sign('sha256',bytes,{key:key.privateKey,dsaEncoding:'ieee-p1363'}).toString('base64url')};
  return receipt;
}
