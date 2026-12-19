import test from 'node:test';
import assert from 'node:assert/strict';
import {validateIncident,validateCredentials,changes} from '../src/domain.js';
const incident={title:'API latency rising',service:'Gateway',description:'Requests exceed normal latency',severity:'High',status:'Open'};
test('accepts valid incident, strips untrusted owner and trims',()=>assert.deepEqual(validateIncident({...incident,title:' API latency rising ',owner:'other'}),incident));
test('rejects invalid enums and missing fields',()=>{
  for(const patch of [{severity:'Extreme'},{status:'Closed'},{title:''},{description:'a'},{service:null}]) assert.throws(()=>validateIncident({...incident,...patch}),{status:400});
  assert.throws(()=>validateIncident(null),{status:400});
});
test('rejects overlong descriptions',()=>assert.throws(()=>validateIncident({...incident,description:'a'.repeat(2001)}),{status:400}));
test('register normalizes email and trims name but preserves password',()=>assert.deepEqual(validateCredentials({name:' Ada ',email:' ADA@example.com ',password:'secret 123'},true),{name:'Ada',email:'ada@example.com',password:'secret 123'}));
test('rejects weak passwords, malformed emails and long UTF8 passwords',()=>{
  for(const input of [{email:'bad',password:'password'},{email:'x@y.com',password:'abc'},{email:'x@y.com',password:'é'.repeat(37)}]) assert.throws(()=>validateCredentials(input),{status:400});
});
test('detects changed status and severity; no-op gives none',()=>{
  assert.deepEqual(changes(incident,{...incident,status:'Resolved',severity:'Low'}),['severity','status']);
  assert.deepEqual(changes(incident,incident),[]);
});
