-- LikhisWardrobe seed: real catalog verified 29 Dec 2026 (52 products). MRP = Manager price + Rs.200, sale = MRP - Rs.100 (29 Dec 2026 pricing rule).
insert into public.categories (name, slug, sort_order) values
  ('Short tops','short-tops',1),
  ('Single piece','single-piece',2),
  ('2 piece','2-piece',3),
  ('3 piece','3-piece',4)
on conflict (slug) do update set name=excluded.name, sort_order=excluded.sort_order;

insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW001','Green and white lotus design','green-and-white-lotus-design-lw001',id,59900,49900,'',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW001' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW001' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW001' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW001' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW001' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_images (product_id,url,sort_order) select id,'/products/LW001.jpg',0 from public.products where code='LW001' on conflict (product_id,url) do nothing;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW002','Jumka design','jumka-design-lw002',id,59900,49900,'',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW002' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW002' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW002' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW002' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW002' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_images (product_id,url,sort_order) select id,'/products/LW002.jpg',0 from public.products where code='LW002' on conflict (product_id,url) do nothing;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW003','Elephant and umbrella design','elephant-and-umbrella-design-lw003',id,59900,49900,'',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW003' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW003' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW003' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW003' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW003' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_images (product_id,url,sort_order) select id,'/products/LW003.jpg',0 from public.products where code='LW003' on conflict (product_id,url) do nothing;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW004','Corset dancing doll design','corset-dancing-doll-design-lw004',id,54900,44900,'',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW004' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW004' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW004' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW004' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW004' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW005','Blue collar','blue-collar-lw005',id,59900,49900,'',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW005' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',0 from public.products where code='LW005' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW005' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW005' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW005' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW006','Black back thread design','black-back-thread-design-lw006',id,64900,54900,'',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW006' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW006' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW006' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW006' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW006' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW007','Corset grey flowers','corset-grey-flowers-lw007',id,64900,54900,'',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW007' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW007' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW007' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW007' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW007' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW008','Black and red shorttop','black-and-red-shorttop-lw008',id,57900,47900,'',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW008' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW008' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW008' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW008' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW008' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW009','White floral sleevles','white-floral-sleevles-lw009',id,57900,47900,'Sleeves seperate',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW009' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW009' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW009' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW009' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW009' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW010','Alia cut red','alia-cut-red-lw010',id,69900,59900,'',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW010' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW010' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW010' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW010' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW010' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW011','Peplum dark blue','peplum-dark-blue-lw011',id,59900,49900,'',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW011' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',0 from public.products where code='LW011' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW011' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW011' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW011' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW012','Peplumn marron','peplumn-marron-lw012',id,59900,49900,'',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW012' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',0 from public.products where code='LW012' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW012' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',0 from public.products where code='LW012' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',0 from public.products where code='LW012' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW013','Mustard yellow floral Corset','mustard-yellow-floral-corset-lw013',id,59900,49900,'',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW013' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',0 from public.products where code='LW013' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',0 from public.products where code='LW013' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW013' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW013' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW014','Coffee peplum top','coffee-peplum-top-lw014',id,46900,36900,'',true,false,true from public.categories where slug='short-tops'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW014' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW014' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW014' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW014' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW014' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_images (product_id,url,sort_order) select id,'/products/LW014.jpg',0 from public.products where code='LW014' on conflict (product_id,url) do nothing;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW015','Mustard orange','mustard-orange-lw015',id,59900,49900,'',true,false,true from public.categories where slug='single-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW015' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW015' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW015' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW015' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',0 from public.products where code='LW015' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW016','Grey single piece','grey-single-piece-lw016',id,49900,39900,'',true,false,true from public.categories where slug='single-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW016' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW016' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW016' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW016' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW016' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW017','Maroon single piece','maroon-single-piece-lw017',id,49900,39900,'',true,false,true from public.categories where slug='single-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW017' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',0 from public.products where code='LW017' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW017' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',0 from public.products where code='LW017' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW017' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW018','Orange single piece','orange-single-piece-lw018',id,49900,39900,'',true,false,true from public.categories where slug='single-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW018' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW018' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW018' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW018' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW018' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW019','Dark Blue single piece set','dark-blue-single-piece-set-lw019',id,49900,39900,'',true,false,true from public.categories where slug='single-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW019' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW019' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW019' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW019' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW019' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW020','Purple kurti','purple-kurti-lw020',id,49900,39900,'',true,false,true from public.categories where slug='single-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW020' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW020' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW020' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW020' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW020' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW021','Green single piece','green-single-piece-lw021',id,49900,39900,'',true,false,true from public.categories where slug='single-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW021' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',0 from public.products where code='LW021' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW021' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW021' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW021' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW022','Dark red single','dark-red-single-lw022',id,49900,39900,'',true,false,true from public.categories where slug='single-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW022' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW022' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW022' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW022' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW022' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW023','Blue floral','blue-floral-lw023',id,49900,39900,'',true,false,true from public.categories where slug='single-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW023' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW023' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW023' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',0 from public.products where code='LW023' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW023' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW024','Festive black','festive-black-lw024',id,59900,49900,'',true,false,true from public.categories where slug='single-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW024' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',0 from public.products where code='LW024' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW024' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW024' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW024' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW025','Green vatican','green-vatican-lw025',id,79900,69900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW025' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',0 from public.products where code='LW025' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW025' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW025' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW025' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW026','Pink 2 piece','pink-2-piece-lw026',id,69900,59900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW026' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW026' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW026' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW026' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW026' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW027','Rose 2 piece','rose-2-piece-lw027',id,69900,59900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW027' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',0 from public.products where code='LW027' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',0 from public.products where code='LW027' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW027' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW027' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW028','Half white 2 piece','half-white-2-piece-lw028',id,69900,59900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW028' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW028' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW028' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW028' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW028' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW029','White and blue','white-and-blue-lw029',id,69900,59900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW029' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW029' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW029' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW029' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW029' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW030','Greeen cotton 2 piece','greeen-cotton-2-piece-lw030',id,64900,54900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW030' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW030' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW030' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW030' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW030' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW031','Heavy rayon navy blue','heavy-rayon-navy-blue-lw031',id,69900,59900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW031' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW031' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW031' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW031' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW031' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW032','Dark red','dark-red-lw032',id,74900,64900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW032' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW032' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW032' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',0 from public.products where code='LW032' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW032' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW033','Black collar 2 piece','black-collar-2-piece-lw033',id,79900,69900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW033' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW033' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW033' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW033' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW033' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW034','Light red 2 piece','light-red-2-piece-lw034',id,64900,54900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW034' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW034' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW034' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW034' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW034' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW035','Dark blue rayon','dark-blue-rayon-lw035',id,64900,54900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW035' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',2 from public.products where code='LW035' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW035' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW035' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW035' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW036','Coffee colour rayon','coffee-colour-rayon-lw036',id,64900,54900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW036' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW036' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW036' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW036' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW036' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW037','Green vatican 2 piece','green-vatican-2-piece-lw037',id,74900,64900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW037' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW037' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW037' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',0 from public.products where code='LW037' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW037' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW038','Vatican dress','vatican-dress-lw038',id,79900,69900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW038' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW038' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW038' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW038' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW038' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW039','Collar 2 piece set','collar-2-piece-set-lw039',id,79900,69900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW039' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',0 from public.products where code='LW039' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW039' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',0 from public.products where code='LW039' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW039' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW040','White floral','white-floral-lw040',id,69900,59900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW040' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',0 from public.products where code='LW040' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW040' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW040' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',0 from public.products where code='LW040' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW041','Vatican maroon','vatican-maroon-lw041',id,89900,79900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW041' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW041' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW041' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW041' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW041' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW042','Half white floral','half-white-floral-lw042',id,69900,59900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW042' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW042' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW042' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW042' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW042' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW043','Khadi cotton','khadi-cotton-lw043',id,69900,59900,'',true,false,true from public.categories where slug='2-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW043' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW043' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW043' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW043' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW043' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW044','Raw silk maroon','raw-silk-maroon-lw044',id,119900,109900,'',true,false,true from public.categories where slug='3-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW044' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW044' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',0 from public.products where code='LW044' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW044' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW044' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW045','Dhabu cotton red','dhabu-cotton-red-lw045',id,119900,109900,'',true,false,true from public.categories where slug='3-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW045' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW045' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW045' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW045' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW045' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW046','Raw silk blue','raw-silk-blue-lw046',id,119900,109900,'',true,false,true from public.categories where slug='3-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW046' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW046' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW046' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW046' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW046' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW047','Mulcotton 3 piece','mulcotton-3-piece-lw047',id,119900,109900,'',true,false,true from public.categories where slug='3-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW047' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',0 from public.products where code='LW047' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',0 from public.products where code='LW047' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW047' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',0 from public.products where code='LW047' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW048','Floral orange','floral-orange-lw048',id,119900,109900,'',true,false,true from public.categories where slug='3-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',1 from public.products where code='LW048' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',0 from public.products where code='LW048' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW048' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW048' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW048' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW049','Khadi cotton 3 piece set','khadi-cotton-3-piece-set-lw049',id,114900,104900,'',true,false,true from public.categories where slug='3-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW049' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',2 from public.products where code='LW049' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',0 from public.products where code='LW049' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',0 from public.products where code='LW049' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',0 from public.products where code='LW049' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW050','Silk green 3 piece set','silk-green-3-piece-set-lw050',id,99900,89900,'',true,false,true from public.categories where slug='3-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW050' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW050' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW050' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',0 from public.products where code='LW050' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW050' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW051','Mustard green dark 3 piece','mustard-green-dark-3-piece-lw051',id,79900,69900,'',true,false,true from public.categories where slug='3-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW051' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW051' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',1 from public.products where code='LW051' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',1 from public.products where code='LW051' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW051' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.products (code,name,slug,category_id,price_paise,discount_price_paise,description,is_active,is_new_arrival,is_sale)
select 'LW052','Maxi dress','maxi-dress-lw052',id,89900,79900,'',true,false,true from public.categories where slug='single-piece'
on conflict (code) do update set name=excluded.name, slug=excluded.slug, category_id=excluded.category_id, price_paise=excluded.price_paise, discount_price_paise=excluded.discount_price_paise, is_sale=true, description=excluded.description;
insert into public.product_variants (product_id,size,colour,stock) select id,'S','',0 from public.products where code='LW052' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'M','',1 from public.products where code='LW052' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'L','',0 from public.products where code='LW052' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XL','',0 from public.products where code='LW052' on conflict (product_id,size,colour) do update set stock=excluded.stock;
insert into public.product_variants (product_id,size,colour,stock) select id,'XXL','',1 from public.products where code='LW052' on conflict (product_id,size,colour) do update set stock=excluded.stock;

insert into public.settings (key,value) values ('shipping_charge_paise',null),('whatsapp_number',null),('announcement',null) on conflict (key) do nothing;
