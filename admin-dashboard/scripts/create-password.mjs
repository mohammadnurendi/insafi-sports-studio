// Membuat password awal acak lalu mencetak HASH-nya untuk .env.production.local.
// Hash baru dipakai sekali saat login pertama; setelah itu password aktif ada di database
// dan diganti lewat Pengaturan > Keamanan.
import {hashPassword} from '../app/lib/server.js';
const password=process.argv[2]||'Insafi-'+Buffer.from(crypto.getRandomValues(new Uint8Array(15))).toString('base64url');
console.log('Password awal :',password);
console.log('Baris .env    :','INITIAL_PASSWORD_HASH='+await hashPassword(password));
console.log('\nSimpan password di password manager. Jangan commit .env.');
