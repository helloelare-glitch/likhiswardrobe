// Generates data/catalog.json + supabase/seed.sql from the verified Manager catalog
// (fetched 29 Dec 2026 via likhiswardrobe-manager getstate).
// ONLY public product fields: code, name, category, sellingPrice (paise), stock by size, description.
// No customers, orders, or purchase prices. discountPrice was null for every product.
// Tuple: [code, name, category, pricePaise, stock S,M,L,XL,XXL, description]
import { writeFileSync, mkdirSync } from "node:fs";
const ST = "Short tops", SP = "Single piece", P2 = "2 piece", P3 = "3 piece";
const rows = [
["LW001","Green and white lotus design",ST,39900,1,1,1,1,1,""],
["LW002","Jumka design",ST,39900,1,1,1,1,1,""],
["LW003","Elephant and umbrella design",ST,39900,1,1,1,1,1,""],
["LW004","Corset dancing doll design",ST,34900,0,1,1,1,1,""],
["LW005","Blue collar",ST,39900,0,0,1,1,1,""],
["LW006","Black back thread design",ST,44900,0,1,1,1,1,""],
["LW007","Corset grey flowers",ST,44900,1,1,1,1,1,""],
["LW008","Black and red shorttop",ST,37900,0,1,1,1,1,""],
["LW009","White floral sleevles",ST,37900,0,1,1,1,1,"Sleeves seperate"],
["LW010","Alia cut red",ST,49900,1,1,1,1,1,""],
["LW011","Peplum dark blue",ST,39900,0,0,1,1,1,""],
["LW012","Peplumn marron",ST,39900,0,0,1,-1,-1,""],
["LW013","Mustard yellow floral Corset",ST,39900,0,0,0,1,1,""],
["LW014","Coffee peplum top",ST,26900,0,1,1,1,1,""],
["LW015","Mustard orange",SP,39900,0,1,1,1,0,""],
["LW016","Grey single piece",SP,29900,1,1,1,1,1,""],
["LW017","Maroon single piece",SP,29900,1,0,1,0,1,""],
["LW018","Orange single piece",SP,29900,1,1,1,1,1,""],
["LW019","Dark Blue single piece set",SP,29900,1,1,1,1,1,""],
["LW020","Purple kurti",SP,29900,1,1,1,1,1,""],
["LW021","Green single piece",SP,29900,1,0,1,1,1,""],
["LW022","Dark red single",SP,29900,1,1,1,1,1,""],
["LW023","Blue floral",SP,29900,1,1,1,0,1,""],
["LW024","Festive black",SP,39900,0,0,1,1,1,""],
["LW025","Green vatican",P2,59900,0,0,1,1,1,""],
["LW026","Pink 2 piece",P2,49900,0,1,1,1,1,""],
["LW027","Rose 2 piece",P2,49900,0,0,0,1,1,""],
["LW028","Half white 2 piece",P2,49900,0,1,1,1,1,""],
["LW029","White and blue",P2,49900,0,1,1,1,1,""],
["LW030","Greeen cotton 2 piece",P2,44900,0,1,1,1,1,""],
["LW031","Heavy rayon navy blue",P2,49900,0,1,1,1,1,""],
["LW032","Dark red",P2,54900,0,1,1,0,1,""],
["LW033","Black collar 2 piece",P2,59900,0,1,1,1,1,""],
["LW034","Light red 2 piece",P2,44900,0,1,1,1,1,""],
["LW035","Dark blue rayon",P2,44900,0,2,1,1,1,""],
["LW036","Coffee colour rayon",P2,44900,0,1,1,1,1,""],
["LW037","Green vatican 2 piece",P2,54900,0,1,1,0,1,""],
["LW038","Vatican dress",P2,59900,0,1,1,1,1,""],
["LW039","Collar 2 piece set",P2,59900,0,0,1,0,1,""],
["LW040","White floral",P2,49900,0,0,1,1,0,""],
["LW041","Vatican maroon",P2,69900,1,1,1,1,1,""],
["LW042","Half white floral",P2,49900,0,1,1,1,1,""],
["LW043","Khadi cotton",P2,49900,0,1,1,1,1,""],
["LW044","Raw silk maroon",P3,99900,0,1,0,1,1,""],
["LW045","Dhabu cotton red",P3,99900,0,1,1,1,1,""],
["LW046","Raw silk blue",P3,99900,0,1,1,1,1,""],
["LW047","Mulcotton 3 piece",P3,99900,1,0,0,1,0,""],
["LW048","Floral orange",P3,99900,1,0,1,1,1,""],
["LW049","Khadi cotton 3 piece set",P3,94900,0,2,0,0,0,""],
["LW050","Silk green 3 piece set",P3,79900,0,1,1,0,1,""],
["LW051","Mustard green dark 3 piece",P3,59900,0,1,1,1,1,""],
["LW052","Maxi dress",SP,69900,0,1,0,0,1,""],
];
// Only confident existing design images (28 Dec 2026 batch). Others: placeholder in UI.
const images = { LW001:"/products/LW001.jpg", LW002:"/products/LW002.jpg", LW003:"/products/LW003.jpg", LW014:"/products/LW014.jpg" };
const sizes = ["S","M","L","XL","XXL"];
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const products = rows.map(([code,name,category,pricePaise,s,m,l,xl,xxl,description]) => ({
  code, name, slug: `${slugify(name)}-${code.toLowerCase()}`, category,
  // Pricing rule (Revanth, 29 Dec 2026): MRP = Manager selling price + Rs.200;
  // sale price (customer pays) = MRP - Rs.100 = Manager price + Rs.100.
  pricePaise: pricePaise + 20000, discountPricePaise: pricePaise + 10000, description,
  images: images[code] ? [images[code]] : [],
  variants: sizes.map((size,i)=>({ size, colour: "", stock: Math.max(0,[s,m,l,xl,xxl][i]) })),
  isActive: true,
}));
// verification
const counts = {}; for (const p of products) counts[p.category]=(counts[p.category]||0)+1;
const prices = products.map(p=>p.pricePaise);
console.log("products", products.length, counts, "price range paise", Math.min(...prices), Math.max(...prices));
if (products.length!==52) throw new Error("expected 52");
if (counts[ST]!==14||counts[SP]!==11||counts[P2]!==19||counts[P3]!==8) throw new Error("category counts mismatch");
if (Math.min(...prices)!==46900||Math.max(...prices)!==119900) throw new Error("MRP range mismatch");
const sale = products.map(p=>p.discountPricePaise);
if (Math.min(...sale)!==36900||Math.max(...sale)!==109900) throw new Error("sale range mismatch");
for (const p of products) if (p.pricePaise-p.discountPricePaise!==10000) throw new Error("Rs.100 off rule broken "+p.code);
console.log("MRP range", Math.min(...prices), Math.max(...prices), "sale range", Math.min(...sale), Math.max(...sale));
if (new Set(products.map(p=>p.code)).size!==52) throw new Error("duplicate codes");
mkdirSync("data",{recursive:true}); mkdirSync("supabase",{recursive:true});
writeFileSync("data/catalog.json", JSON.stringify({ generatedFrom:"LikhisWardrobe Manager catalog, verified 29 Dec 2026", products }, null, 2)+"\n");
const esc = (s)=>String(s).replace(/'/g,"''");
let sql = `-- LikhisWardrobe seed: real catalog verified 29 Dec 2026 (52 products). MRP = Manager price + Rs.200, sale = MRP - Rs.100 (29 Dec 2026 pricing rule).\n`;
sql += `insert into public.categories (name, slug, sort_order) values\n` +
  [[ST,1],[SP,2],[P2,3],[P3,4]].map(([n,o])=>`  ('${esc(n)}','${slugify(n)}',${o})`).join(",\n") +
  `\non conflict (slug) do update set name=excluded.name, sort_order=excluded.sort_order;\n\n`;
for (const p of products) {
  sql += `insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)\n` +
    `select '${p.code}','${esc(p.name)}','${p.slug}',id,${p.pricePaise},${p.discountPricePaise},'${esc(p.description)}',true,false,true from public.categories where slug='${slugify(p.category)}'\n` +
    `on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;\n`;
  for (const v of p.variants)
    sql += `insert into public.product_variants (product_id,size,colour,stock) select id,'${v.size}','',${v.stock} from public.products where code='${p.code}' on conflict (product_id,size,colour) do update set stock=excluded.stock;\n`;
  for (const img of p.images)
    sql += `insert into public.product_images (product_id,url,sort_order) select id,'${img}',0 from public.products where code='${p.code}' on conflict (product_id,url) do nothing;\n`;
}
sql += `\ninsert into public.settings (key,value) values ('shipping_charge_paise',null),('whatsapp_number',null),('announcement',null) on conflict (key) do nothing;\n`;
writeFileSync("supabase/seed.sql", sql);
console.log("wrote data/catalog.json and supabase/seed.sql");
