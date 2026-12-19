// Run only against your own disposable development database; creates two test accounts.
import assert from 'node:assert/strict';
const base=process.env.API_URL||'http://localhost:5000/api';
async function call(path,{method='GET',token,body,expected=200}={}){
  const res=await fetch(base+path,{method,headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
  const data=res.status===204?null:await res.json();
  assert.equal(res.status,expected,method+' '+path+': '+res.status+' '+(data?.message || ''));
  console.log('PASS',method,path,res.status);
  return data;
}
const unique=Date.now();
const password=crypto.randomUUID();
const a={name:'Smoke A',email:'smoke-a-'+unique+'@example.test',password};
const b={name:'Smoke B',email:'smoke-b-'+unique+'@example.test',password};
const payload={title:'Smoke test outage',service:'Test API',description:'A disposable test incident',severity:'High',status:'Open'};
await call('/health');
await call('/auth/register',{method:'POST',body:a,expected:201});
const bb=await call('/auth/register',{method:'POST',body:b,expected:201});
await call('/auth/register',{method:'POST',body:a,expected:409});
await call('/auth/login',{method:'POST',body:{email:a.email,password:'wrong-password'},expected:401});
const {token}=await call('/auth/login',{method:'POST',body:a});
await call('/incidents',{expected:401});
await call('/incidents',{method:'POST',token,body:{...payload,severity:'Invalid'},expected:400});
const incident=await call('/incidents',{method:'POST',token,body:payload,expected:201});
const path='/incidents/'+incident._id;
assert.equal(incident.history.length,1);
try {
  const list=await call('/incidents',{token});
  assert.ok(list.some(i=>i._id===incident._id));
  assert.equal((await call('/incidents',{token:bb.token})).length,0);
  await call(path,{token:bb.token,expected:404});
  await call(path,{method:'PUT',token:bb.token,body:payload,expected:404});
  await call(path,{method:'DELETE',token:bb.token,expected:404});
  const updated=await call(path,{method:'PUT',token,body:{...payload,status:'Resolved'}});
  assert.equal(updated.status,'Resolved');
  assert.equal(updated.history.length,2);
  const saved=await call(path,{token});
  assert.equal(saved.status,'Resolved');
  assert.equal(saved.history.length,2);
} finally {await call(path,{method:'DELETE',token,expected:204});}
await call(path,{token,expected:404});
console.log('All API smoke assertions passed. Two disposable test accounts remain in the development database.');
