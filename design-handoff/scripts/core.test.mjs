import test from "node:test";
import assert from "node:assert/strict";
import { normalizePhone, whatsappUrl, quantity, contactMessage, catalogueMessage, publicProductUrl, exceedsUrlBudget } from "../implementation-kit/whatsapp.mjs";
import { createFavoritesStore } from "../implementation-kit/favorites.mjs";
import { parseWidth, recommendSize } from "../implementation-kit/size-guide.mjs";
import { filterCatalogue, selectMaterial, filterPortfolio } from "../implementation-kit/catalogue.mjs";

test("contact data round-trips through WhatsApp URL including Indonesian punctuation and newlines", () => {
 const text = contactMessage({ name: "Rizky & Naya", team: "Tim #1 / A+B", count: 12, topic: "konsultasi desain" }, {minimum:12});
 const url = new URL(whatsappUrl("+62 896 5426 9940", text));
 assert.equal(url.pathname, "/6289654269940");
 assert.equal(url.searchParams.get("text"), text);
 assert.match(text, /Rizky & Naya/);
 assert.match(text, /12 pcs/);
});
test("invalid phone and quantity cannot build misleading contact payloads", () => {
 for(const phone of ["", "abc", "0", "javascript:alert(1)"]) assert.throws(() => normalizePhone(phone));
 for(const count of ["",null,undefined,true,0,-1,12.5,"x"]) assert.throws(() => quantity(count,12));
 assert.throws(() => contactMessage({count:11},{minimum:12}));
});
test("catalogue uses stable unique IDs and safe same-origin absolute public links", () => {
 const a={id:"d1",code:"D-01",name:"Blue & White",publicUrl:"/katalog?desain=d1"};
 const b={id:"d2",code:"D-02",name:"Red",publicUrl:"https://evil.example/test"};
 const text=catalogueMessage([a,a,b],"https://www.insafisports.com");
 assert.match(text,/2 pilihan/);
 assert.match(text,/https:\/\/www.insafisports.com\/katalog\?desain=d1/);
 assert.doesNotMatch(text,/evil/);
 assert.equal(publicProductUrl({publicUrl:"javascript:alert(1)"},"https://www.insafisports.com"),null);
 assert.equal(publicProductUrl({publicUrl:"https://user:pass@www.insafisports.com/x"},"https://www.insafisports.com"),null);
 assert.match(catalogueMessage([],"https://www.insafisports.com"),/konsultasi/);
 assert.equal(exceedsUrlBudget("a".repeat(6001)),true);
});
test("favorites survive reload and remove duplicates and obsolete IDs after catalogue loads", () => {
 const memory=new Map();
 const storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)};
 const first=createFavoritesStore(storage);
 first.toggle("d1"); first.toggle("d2");
 assert.deepEqual(createFavoritesStore(storage).get(),["d1","d2"]);
 first.toggle("d1");
 assert.deepEqual(first.get(),["d2"]);
 first.reconcile(["d3"]);
 assert.deepEqual(first.get(),[]);
});
test("favorites tolerate corrupt/blocked storage and notify subscribers without exposing mutable state", () => {
 const store=createFavoritesStore({getItem(){return "{broken"},setItem(){throw Error("blocked")}});
 let count=0; const unsub=store.subscribe(()=>count++);
 store.toggle("d1"); const copy=store.get(); copy.push("external");
 assert.deepEqual(store.get(),["d1"]);
 unsub(); store.clear(); assert.equal(count,1);
 const seeded=createFavoritesStore({getItem(){return '["d1","d1",null,123,""]'}});
 assert.deepEqual(seeded.get(),["d1"]);
});
const approved={approvedForProduction:true,rows:[{size:"L",width:52},{size:"S",width:48},{size:"M",width:50}]};
test("size input supports decimal comma and separates empty/invalid states", () => {
 assert.equal(parseWidth("").status,"empty");
 assert.equal(parseWidth("51,5").width,51.5);
 for(const v of ["-5","0","51cm","Infinity","1e3","5.5.5"]) assert.equal(parseWidth(v).status,"invalid");
});
test("size guide protects unapproved production data and does not clamp outside range", () => {
 assert.equal(recommendSize(50,{...approved,approvedForProduction:false}).status,"unavailable");
 assert.equal(recommendSize(47,approved).status,"outside-range");
 assert.equal(recommendSize(53,approved).status,"outside-range");
 assert.equal(recommendSize("",approved).status,"empty");
 assert.equal(recommendSize("abc",approved).status,"invalid");
});
test("size guide returns exact or two adjacent options independent of source row order", () => {
 assert.equal(recommendSize(50,approved).candidates[0].size,"M");
 assert.deepEqual(recommendSize(51,approved).candidates.map(x=>x.size),["M","L"]);
});
test("material change cannot leave a fabric selected from the previous tier", () => {
 const tiers=[{id:"regular",fabrics:[{id:"milano"}]},{id:"premium",fabrics:[{id:"emboss"}]}];
 assert.equal(selectMaterial(tiers,"premium","milano").fabric.id,"emboss");
 assert.equal(selectMaterial(tiers,"missing","x"),null);
});
test("catalogue tabs/search and portfolio tags sort actual data without mutating it", () => {
 const items=[{kind:"design",code:"D-01",name:"Blue",tags:["football"]},{kind:"motif",code:"M-01",name:"Blue",tags:[]}];
 assert.equal(filterCatalogue(items,{kind:"design",query:"football"}).length,1);
 assert.equal(filterCatalogue(items,{kind:"motif"}).length,1);
 const shots=[{id:"a",date:"2024-01-01",tags:["on-field"]},{id:"b",date:"2025-01-01",tags:["detail"]}];
 assert.equal(filterPortfolio(shots,"detail")[0].id,"b");
 assert.equal(filterPortfolio(shots,"newest")[0].id,"b");
 assert.equal(shots[0].id,"a");
});

