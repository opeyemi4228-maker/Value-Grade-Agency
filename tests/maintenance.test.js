import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshDataDir } from './helpers.js';
import { withMaintenanceBudget, boundedTimeout, maintenanceRemaining } from '../lib/maintenance-budget.js';
freshDataDir();
const {query,one}=await import('../lib/db.js');
const {processOutbox}=await import('../lib/outbox.js');
const {reconcileStuckPayments}=await import('../lib/reconcile.js');

test('maintenance budget caps network time and stays isolated from normal requests',async()=>{
 let time=0;
 await withMaintenanceBudget(async()=>{
  assert.equal(boundedTimeout(15000),2000);
  time=2000;
  assert.throws(()=>boundedTimeout(15000),/budget exhausted/);
 },{timeoutMs:2000,now:()=>time});
 assert.equal(maintenanceRemaining(),Infinity);
});

test('expired email work leaves unclaimed mail due and preserves failed deliveries for retry',async()=>{
 process.env.RESEND_API_KEY='test';
 await query("DELETE FROM email_outbox");
 for(let i=0;i<3;i++)await query("INSERT INTO email_outbox (payload,next_attempt) VALUES ($1,now()-interval '1 minute')",[JSON.stringify({subject:`test-${i}`})]);
 let time=0,calls=0;
 const original=globalThis.fetch;
 globalThis.fetch=async()=>{calls++;time=2000;throw new Error('provider unavailable');};
 try {
  const stats=await withMaintenanceBudget(()=>processOutbox(),{timeoutMs:2000,now:()=>time});
  assert.equal(calls,1);assert.equal(stats.retrying,1);
  assert.equal(Number((await one("SELECT count(*) AS n FROM email_outbox WHERE attempts=0 AND next_attempt<=now()")).n),2);
  assert.equal(Number((await one("SELECT count(*) AS n FROM email_outbox WHERE status='pending'")).n),3);
 } finally {globalThis.fetch=original;}
});

test('expired payment work does not touch queued payments or call Grade',async()=>{
 const user=await one("INSERT INTO users (email,password_hash,name,type,status) VALUES ('budget@example.com','x','Test','client','active') RETURNING id");
 await query("INSERT INTO payments (user_id,kind,campaign_id,ccr_id,amount_cents,currency,idempotency_key,request,status,updated_at) VALUES ($1,'quick_pay','camp','creator',100,'USD','budget-key','{}','unknown',now()-interval '5 minutes')",[user.id]);
 const result=await withMaintenanceBudget(()=>reconcileStuckPayments(),{timeoutMs:0});
 assert.equal(result.checked,0);
 assert.equal((await one("SELECT status FROM payments WHERE idempotency_key='budget-key'")).status,'unknown');
});

test('payment reconciliation progresses while an email provider is stalled', {timeout:10000}, async()=>{
 await query('DELETE FROM email_outbox');
 await query('DELETE FROM payments');
 await query("INSERT INTO email_outbox (payload,next_attempt) VALUES ('{}',now()-interval '1 minute')");
 const user=await one("SELECT id FROM users WHERE email='budget@example.com'");
 await query("INSERT INTO payments (user_id,kind,campaign_id,ccr_id,amount_cents,currency,idempotency_key,request,status,grade_ref,updated_at) VALUES ($1,'quick_pay','camp','creator',100,'USD','parallel-key','{}','pending_approval','approval',now()-interval '15 minutes')",[user.id]);
 process.env.GRADE_BASE_URL='https://grade.example';process.env.GRADE_APP_ID='test';process.env.GRADE_API_KEY='test';
 let releaseEmail;
 const paymentStarted=new Promise(resolve=>{releaseEmail=resolve;});
 const original=globalThis.fetch;
 globalThis.fetch=async(url)=>{
  if(String(url).includes('api.resend.com')){await paymentStarted;return Response.json({id:'email'});}
  releaseEmail();return Response.json({status:'PAID'});
 };
 try{
  const {runMaintenance}=await import('../lib/maintenance.js');
  const results=await runMaintenance();
  assert.equal(results.emails.sent,1);
  assert.equal(results.payments.settled,1);
 }finally{releaseEmail();globalThis.fetch=original;}
});

test('maintenance reads do not inherit an unbounded foreground request', {timeout:10000}, async()=>{
 const {quickPayApproval,clearGradeCache}=await import('../lib/grade/client.js');
 clearGradeCache();
 let releaseForeground,calls=0;
 const original=globalThis.fetch;
 globalThis.fetch=async()=>{
  calls++;
  if(calls===1)return new Promise(resolve=>{releaseForeground=()=>resolve(Response.json({status:'PENDING'}));});
  return Response.json({status:'PAID'});
 };
 const foreground=quickPayApproval('other-creator','other-approval');
 try{
  const result=await withMaintenanceBudget(()=>quickPayApproval('other-creator','other-approval'));
  assert.equal(result.status,'PAID');assert.equal(calls,2);
 }finally{releaseForeground();await foreground;globalThis.fetch=original;clearGradeCache();}
});
