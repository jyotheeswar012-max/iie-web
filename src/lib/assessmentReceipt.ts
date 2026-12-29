import { createHash, randomUUID } from 'node:crypto';
export function createAssessmentReceipt<T>(evidence:T, createdAt:string){
  const payload={schema:'agroshield.assessment.v1',assessmentId:randomUUID(),createdAt,mode:'research-screening-only',evidence};
  return {payload,sha256:createHash('sha256').update(JSON.stringify(payload),'utf8').digest('hex')};
}
