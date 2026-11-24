// Pengganti binding Cloudflare (D1 + R2) untuk server Node biasa.
// DB: SQLite lewat node:sqlite (bawaan Node 22.13+). File: folder di disk.
import {DatabaseSync} from 'node:sqlite';
import {mkdirSync,readdirSync,readFileSync,existsSync,createReadStream,statSync} from 'node:fs';
import {writeFile,unlink} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {Readable} from 'node:stream';

const DATA_DIR=resolve(/*turbopackIgnore: true*/ process.env.DATA_DIR||'./data');
mkdirSync(join(DATA_DIR,'files'),{recursive:true});

const sql=new DatabaseSync(join(DATA_DIR,'insafi.sqlite'));
sql.exec('PRAGMA journal_mode=WAL;PRAGMA foreign_keys=ON;PRAGMA busy_timeout=5000;');
sql.exec('CREATE TABLE IF NOT EXISTS _migrations(name TEXT PRIMARY KEY)');
const MIGRATIONS=join(/*turbopackIgnore: true*/ process.cwd(),'drizzle');
for(const name of readdirSync(MIGRATIONS).filter(f=>f.endsWith('.sql')).sort()){
  if(sql.prepare('SELECT 1 FROM _migrations WHERE name=?').get(name))continue;
  // Instalasi lama yang sudah punya tabel orders dianggap sudah termigrasi.
  const legacy=name.startsWith('0000')&&sql.prepare("SELECT 1 FROM sqlite_master WHERE name='orders'").get();
  if(!legacy)sql.exec(readFileSync(join(MIGRATIONS,name),'utf8'));
  sql.prepare('INSERT INTO _migrations(name) VALUES(?)').run(name);
}

// Semua eksekusi sinkron: tidak ada `await` di tengah transaksi, jadi request lain tidak bisa menyela.
const runOne=(q,args)=>/\bRETURNING\b/i.test(q)||/^\s*(SELECT|WITH)\b/i.test(q)
  ?{results:sql.prepare(q).all(...args),meta:{changes:Number(sql.prepare('SELECT changes() AS n').get().n)}}
  :{results:[],meta:{changes:Number(sql.prepare(q).run(...args).changes)}};
class Statement{
  constructor(q,args=[]){this.q=q;this.args=args;}
  bind(...args){return new Statement(this.q,args);}
  async all(){return runOne(this.q,this.args);}
  async first(){return sql.prepare(this.q).get(...this.args)||null;}
  async run(){return runOne(this.q,this.args);}
}
const DB={
  prepare:q=>new Statement(q),
  async batch(list){
    sql.exec('BEGIN IMMEDIATE');
    try{const out=list.map(s=>runOne(s.q,s.args));sql.exec('COMMIT');return out;}
    catch(e){sql.exec('ROLLBACK');throw e;}
  },
};

// Key berbentuk "attachments/<uuid>"; hanya UUID yang diizinkan agar tidak bisa keluar dari folder.
const filePath=key=>{const m=/^attachments\/([a-f0-9-]{36})$/.exec(key);if(!m)throw Error('Key file tidak valid.');return join(DATA_DIR,'files',m[1]);};
const BUCKET={
  async put(key,bytes){await writeFile(filePath(key),bytes);},
  async get(key){const p=filePath(key);return existsSync(p)?{body:Readable.toWeb(createReadStream(p)),size:statSync(p).size}:null;},
  async delete(key){await unlink(filePath(key)).catch(()=>{});},
};

export const env={DB,BUCKET,INITIAL_PASSWORD_HASH:process.env.INITIAL_PASSWORD_HASH};
