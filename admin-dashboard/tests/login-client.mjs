import assert from 'node:assert/strict';
import {signIn} from '../app/lib/client.js';
const originalFetch=globalThis.fetch;const calls=[];
function responses(values){calls.length=0;globalThis.fetch=async(path,opt)=>{calls.push({path,method:opt?.method});const next=values.shift();if(!next)throw Error('Unexpected request');return Response.json(next.body,{status:next.status||200});};}
try{
 responses([{body:{ok:true}},{body:{authenticated:true}},{body:{config:{version:1}}}]);
 assert.deepEqual(await signIn('disposable-test-password'),{version:1});
 assert.deepEqual(calls.map(x=>x.path),['/admininsafiid/api/auth/login','/admininsafiid/api/auth/me','/admininsafiid/api/bootstrap']);
 responses([{body:{ok:true}},{body:{authenticated:false}}]);
 await assert.rejects(signIn('disposable-test-password'),/Sesi login belum tersimpan/);
 assert.equal(calls.length,2,'Do not enter the dashboard when the browser drops its session cookie');
 responses([{status:401,body:{error:'Password tidak cocok.'}}]);
 await assert.rejects(signIn('disposable-test-password'),/Password tidak cocok/);
 responses([{body:{ok:true}},{body:{authenticated:true}},{body:{}}]);
 await assert.rejects(signIn('disposable-test-password'),/Data dashboard belum berhasil dimuat/);
 console.log('PASS: client login verifies persisted session and bootstrap; reports blocked cookie, incorrect password and missing dashboard data.');
}finally{globalThis.fetch=originalFetch;}
