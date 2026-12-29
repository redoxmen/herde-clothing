import json
import base64
logo="data:image/png;base64,"+base64.b64encode(open('logo.png','rb').read()).decode()
G="#00450E";C="#EEF5E8"
body="M75 62Q100 86 125 62L152 80L140 108L125 100L127 126L168 268Q100 288 32 268L73 126L75 100L60 108L48 80Z"
ex=['<path d="M100 126l-20-11v22zM100 126l20-11v22z"/>','<path d="M68 165Q100 176 132 165M56 205Q100 218 144 205M44 245Q100 260 156 245"/>','<circle cx="82" cy="170" r="5"/><circle cx="118" cy="198" r="5"/><circle cx="78" cy="228" r="5"/><circle cx="128" cy="245" r="5"/>']
fills=[("url(#pearl)","#EEF5E8"),("url(#tart)","#EEF5E8"),("url(#sprig)","#EEF5E8"),("url(#strp)","#EEF5E8"),("#0E6B2A","#EEF5E8"),("url(#champ)","#00450E")]
def card(name,price,key):
    return f'<article data-name="{name.lower()}"><img class="ph" data-k="{key}" alt="{name}" width="376" height="509"><h3>{name}</h3><p>₹{price:,}</p><label>Size <select><option>1–2 years</option><option>2–3 years</option><option>3–4 years</option><option>4–5 years</option></select></label><br><button class="add">Add</button></article>'
D=[("Burgundy Embroidered Tulle",5500,"burgundy-embroidered-tulle-dress"),("Lilac Floral Tulle",4850,"lilac-floral-tulle-dress"),("Ivory Floral Party Dress",3850,"ivory-floral-party-dress"),("Navy Collar Party Dress",3450,"navy-collar-party-dress"),("Blush Pink Bow Dress",2150,"blush-pink-bow-dress"),("Sage Green Bow Dress",2499,"sage-green-bow-dress"),("Blue Floral Smocked Dress",1850,"blue-floral-smocked-dress"),("Sage Peter Pan Collar Dress",3650,"sage-peter-pan-collar-dress")]
IMG={k:f"photos/{k}.webp" for _,_,k in D}
def rail(ids,k): return '<div class="rail" tabindex="0">'+"".join(card(*D[j]) for j in ids)+'</div>'
cols=[("new","New arrivals",[0,1,2,3,4,5,6,7]),("occ","Occasion wear",[0,1,2,3]),("her","For her",[4,5,6,7])]
secs="".join(f'<section id="{i}" class="col"><div class="w head"><h2>{t}</h2><button class="va" aria-expanded="false">View all</button></div>{rail(ids,n)}</section>' for n,(i,t,ids) in enumerate(cols))
tiles="".join(f'<a href="#{h}" style="background:{p},#{c}"><b>{n}</b></a>' for n,h,c,p in [("New arrivals","new","F3D9D3","radial-gradient(circle,#B5484F 5px,transparent 6px) 0 0/30px 30px"),("Occasion wear","occ","CFE0C6","repeating-linear-gradient(90deg,#2F7A4555 0 12px,transparent 12px 24px),repeating-linear-gradient(0deg,#2F7A4555 0 12px,transparent 12px 24px)"),("For her","her","F2D48A","radial-gradient(circle,#FFF8E6 4px,transparent 5px) 0 0/24px 24px")])
html='''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#00450E"><link rel="icon" href="__SYM__">
<title>Herde Clothing demo</title>
<meta name="claude:search" content="A luxury demo shop home page for Herde Clothing in deep green, ivory and antique gold. A top bar has menu, logo, search and cart. Dress photos sit in three collections with sizes, an order list, delivery and contact sections still to be filled in.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,wght@0,500;0,600;0,700;0,800;1,500;1,700&family=Inter:wght@400;500;600&display=swap">
<style>:root{--primary:#00450E;--on-primary:#fff;--pc:#BCF0B0;--opc:#002204;--sec:#52634F;--sc:#D5E8CF;--osc:#101F10;--tc:#FBE29B;--otc:#251A00;--surface:#F7FBF1;--s1:#F1F5EB;--s2:#ECF0E6;--s3:#E6EAE0;--s4:#E0E4DA;--on:#181D17;--onv:#424940;--outline:#72796F;--ov:#C2C9BD;--e1:0 1px 2px rgba(0,0,0,.3),0 1px 3px 1px rgba(0,0,0,.15);--e2:0 1px 2px rgba(0,0,0,.3),0 2px 6px 2px rgba(0,0,0,.15);--e3:0 4px 8px 3px rgba(0,0,0,.15),0 1px 3px rgba(0,0,0,.3);--ease:cubic-bezier(.2,0,0,1);--font:Jost,system-ui,-apple-system,"Segoe UI",sans-serif;--display:"Bodoni Moda","Playfair Display",Georgia,serif;--gold:#B08D3C;--gold-l:#C9A24D;--green-deep:#00300A;--green-lift:#0B5A19;--ivory:#EEF5E8}
*{box-sizing:border-box;margin:0}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{background:var(--surface);color:var(--on);font:400 1.0625rem/1.5 var(--font);letter-spacing:.2px;-webkit-font-smoothing:antialiased}
img{max-width:100%}
button,select,input{font:inherit;letter-spacing:inherit;color:inherit}
button{border:0;background:none;cursor:pointer}
:focus-visible{outline:3px solid var(--primary);outline-offset:2px}
.w{max-width:1200px;margin:auto;padding:0 16px}
h2{font:700 clamp(2.25rem,5vw,3rem)/1.05 var(--display);letter-spacing:0}
.gl,.orn,.hthread,.pk,.how{display:none}
/* app bar */
.bar{position:sticky;top:0;z-index:20;background:var(--primary);color:var(--on-primary);transition:transform .3s var(--ease),box-shadow .3s}
.bar.sc{box-shadow:var(--e2)}.bar.slim{transform:translateY(-100%)}
.bar .in{display:grid;grid-template-columns:auto 1fr auto;align-items:center;max-width:1200px;margin:auto;padding:0 4px;min-height:72px}
.bar .r{justify-self:end;display:flex}
.bar .lg{justify-self:start;display:flex;align-items:center;gap:12px;padding:8px 8px;color:var(--on-primary);text-decoration:none}.bar .lg .lgw{height:28px;width:auto;display:block}
.bar .in button{position:relative;width:48px;height:48px;border-radius:50%;display:inline-grid;place-items:center;color:var(--on-primary);transition:background .2s}
.bar .in button:hover{background:color-mix(in srgb,var(--on-primary) 8%,transparent)}
.bar .in button:focus-visible{outline-color:var(--on-primary)}
#count{position:absolute;top:4px;right:2px;min-width:16px;height:16px;padding:0 4px;border-radius:8px;background:var(--tc);color:var(--otc);font:500 .6875rem/16px var(--font);letter-spacing:.5px;text-align:center}
.panel{display:none;max-height:75vh;overflow:auto;max-width:1200px;margin:0 auto;padding:16px 16px 24px;background:var(--s3);color:var(--on);border-radius:0 0 28px 28px;box-shadow:var(--e3)}
.panel.open{display:block}
.panel a{display:flex;align-items:center;height:56px;padding:0 16px;border-radius:28px;text-decoration:none;color:var(--on);font:700 1.375rem var(--display);transition:background .2s}
.panel a:hover{background:color-mix(in srgb,var(--primary) 8%,transparent)}
.panel input{width:100%;height:56px;padding:0 24px;border:0;border-radius:28px;background:var(--s4);font-size:1rem}
/* ---- cinematic menu ---- */
:root{--lime:#C6FF00}
#menub{transition:background .25s,box-shadow .3s,transform .4s var(--ease)}
#menub .hb{display:flex;flex-direction:column;align-items:flex-end;gap:5px;width:22px}
#menub .hb i{display:block;height:2px;border-radius:2px;background:currentColor;width:22px;transition:transform .45s var(--ease),width .3s var(--ease),opacity .25s,background .25s}
#menub .hb i:nth-child(2){width:14px}
#menub:hover{background:color-mix(in srgb,var(--lime) 14%,transparent);box-shadow:0 0 0 1px color-mix(in srgb,var(--lime) 55%,transparent),0 0 22px color-mix(in srgb,var(--lime) 45%,transparent);transform:scale(1.06)}
#menub:hover .hb i{background:var(--lime)}
#menub:hover .hb i:nth-child(2){width:22px}
#menub[aria-expanded="true"]{transform:rotate(90deg)}
#menub[aria-expanded="true"] .hb i:nth-child(1){transform:translateY(7px) rotate(45deg)}
#menub[aria-expanded="true"] .hb i:nth-child(2){opacity:0;width:0}
#menub[aria-expanded="true"] .hb i:nth-child(3){transform:translateY(-7px) rotate(-45deg)}
#menu.panel{position:fixed;inset:0;z-index:80;display:grid;grid-template-columns:1fr;max-width:none;max-height:none;margin:0;padding:0;border-radius:0;box-shadow:none;overflow:hidden;background:#0B0C0B;color:#fff;visibility:hidden;clip-path:circle(0px at var(--ox,28px) var(--oy,28px));transition:clip-path .75s cubic-bezier(.77,0,.18,1),visibility 0s .75s}
#menu.panel.open{visibility:visible;clip-path:circle(150vmax at var(--ox,28px) var(--oy,28px));transition:clip-path .85s cubic-bezier(.77,0,.18,1),visibility 0s}
#menu .mv-vis{position:absolute;inset:0;background:#111;overflow:hidden}
#menu .mv-vis img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transform:scale(1.12);transition:opacity .7s ease,transform 1.4s var(--ease);filter:saturate(1.05) contrast(1.05)}
#menu .mv-vis img.on{opacity:.5;transform:scale(1)}
#menu .mv-vis:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(11,12,11,.75),rgba(11,12,11,.55) 40%,rgba(11,12,11,.92))}
#menu .mv-main{position:relative;display:flex;flex-direction:column;gap:18px;min-height:0;overflow-y:auto;padding:16px 22px 22px}
#menu .mv-top{display:flex;align-items:center;justify-content:space-between;opacity:0;transform:translateY(-14px);transition:opacity .5s .35s,transform .6s .35s var(--ease)}
#menu .mv-logo{height:34px;width:auto;display:block}
#menu .mv-x{width:48px;height:48px;border-radius:50%;display:grid;place-items:center;color:#fff;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.04);transition:transform .45s var(--ease),border-color .25s,color .25s,box-shadow .3s,background .25s}
#menu .mv-x:hover{transform:rotate(90deg) scale(1.08);border-color:var(--lime);color:var(--lime);box-shadow:0 0 22px color-mix(in srgb,var(--lime) 45%,transparent)}
#menu .mv-x:focus-visible,#menu a:focus-visible{outline:2px solid var(--lime);outline-offset:4px}
#menu .mv-list{list-style:none;padding:0;margin:auto 0 0;display:flex;flex-direction:column;gap:2px}
#menu.panel a{height:auto;padding:0;border-radius:0;background:none;box-shadow:none;color:#fff}
#menu .mv-list li{opacity:0;transform:translateY(34px);transition:opacity .5s,transform .7s var(--ease);transition-delay:0s}
#menu.open .mv-list li{opacity:1;transform:none;transition-delay:calc(.35s + var(--i)*.075s)}
#menu .mv-list a{position:relative;display:flex;align-items:baseline;gap:14px;padding:6px 0;font:700 clamp(2.4rem,9.5vw,4.6rem)/1.05 var(--display);letter-spacing:-.5px;transition:color .3s,transform .5s var(--ease)}
#menu .mv-list .n{font:500 .8125rem var(--font);letter-spacing:2px;color:rgba(255,255,255,.45);min-width:24px;transition:color .3s}
#menu .mv-list .t{position:relative}
#menu .mv-list .t:after{content:"";position:absolute;left:0;right:0;bottom:-2px;height:3px;background:var(--lime);transform:scaleX(0);transform-origin:left;transition:transform .5s var(--ease);box-shadow:0 0 14px var(--lime)}
#menu .mv-list .ar{align-self:center;margin-left:auto;color:var(--lime);opacity:0;transform:translateX(-14px);transition:opacity .3s,transform .5s var(--ease)}
#menu .mv-list a:hover,#menu .mv-list a.act{color:var(--lime);transform:translateX(10px)}
#menu .mv-list a:hover .t:after,#menu .mv-list a.act .t:after{transform:scaleX(1)}
#menu .mv-list a:hover .n,#menu .mv-list a.act .n{color:var(--lime)}
#menu .mv-list a:hover .ar{opacity:1;transform:none}
#menu .mv-sec{display:flex;gap:22px;opacity:0;transform:translateY(16px);transition:opacity .5s,transform .6s var(--ease)}
#menu .mv-sec a{font:500 .9375rem var(--font);letter-spacing:1.5px;text-transform:uppercase;color:rgba(255,255,255,.7);border-bottom:1px solid rgba(255,255,255,.25);padding-bottom:3px;transition:color .25s,border-color .25s}
#menu .mv-sec a:hover{color:var(--lime);border-color:var(--lime)}
#menu .mv-promo{display:flex;align-items:stretch;gap:0;overflow:hidden;border-radius:18px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);backdrop-filter:blur(8px);opacity:0;transform:translateY(26px);transition:opacity .5s,transform .7s var(--ease),border-color .3s,box-shadow .3s}
#menu.open .mv-sec,#menu.open .mv-promo,#menu.open .mv-top{opacity:1;transform:none}
#menu.open .mv-sec{transition-delay:.75s}
#menu.open .mv-promo{transition-delay:.85s}
#menu .mv-promo:hover{border-color:var(--lime);box-shadow:0 0 28px color-mix(in srgb,var(--lime) 30%,transparent)}
#menu .mv-promo .pi{flex:0 0 38%;max-width:150px;min-height:104px;overflow:hidden}
#menu .mv-promo img{width:100%;height:100%;object-fit:cover;display:block;transition:transform 1s var(--ease)}
#menu .mv-promo:hover img{transform:scale(1.12)}
#menu .mv-promo .pt{display:flex;flex-direction:column;justify-content:center;gap:4px;padding:12px 16px}
#menu .mv-promo em{font:500 .6875rem var(--font);letter-spacing:2px;text-transform:uppercase;color:var(--lime);font-style:normal}
#menu .mv-promo b{font:700 1.25rem/1.15 var(--display)}
#menu .mv-promo u{display:inline-flex;align-items:center;gap:6px;text-decoration:none;font:600 .8125rem var(--font);letter-spacing:.5px;color:#fff}
#menu .mv-promo:hover u{color:var(--lime)}
@media (min-width:900px){
#menu.panel{grid-template-columns:1.05fr 1fr}
#menu .mv-vis{position:relative;inset:auto}
#menu .mv-vis img.on{opacity:1}
#menu .mv-vis:after{background:linear-gradient(90deg,rgba(11,12,11,.15),rgba(11,12,11,.2) 60%,#0B0C0B),linear-gradient(0deg,rgba(11,12,11,.6),transparent 40%)}
#menu .mv-main{padding:28px 56px 36px 24px;gap:26px}
#menu .mv-list{margin:auto 0 0}
#menu .mv-promo{max-width:460px}
#menu .mv-top{position:absolute;top:0;left:0;right:0;padding:28px 56px 0 56px;z-index:2}
#menu .mv-logo{height:40px}
}
@media (min-width:900px){#menu .mv-main{padding-top:110px}}
@media (prefers-reduced-motion:reduce){#menu.panel,#menu.panel.open,#menu *,#menub,#menub *{transition-duration:.01s!important;transition-delay:0s!important}}

#order h2{font:700 1.75rem/1.1 var(--display)!important;margin-bottom:8px}
#list{list-style:none;padding:0}
#list li{display:flex;justify-content:space-between;align-items:center;gap:16px;min-height:56px;border-bottom:1px solid var(--ov)}
#list li button{height:40px;padding:0 12px;border-radius:20px;color:var(--primary);font-weight:600}
#list li button:hover{background:color-mix(in srgb,var(--primary) 8%,transparent)}
#total{font:700 1.125rem/3.5 var(--font)}
#copy{height:48px;padding:0 24px;border-radius:24px;background:var(--primary);color:var(--on-primary);font-weight:600}
/* hero */
.hero2{position:relative;margin:8px 16px;padding:24px 0;border-radius:28px;background:var(--green-deep);color:var(--ivory);overflow:hidden}
.hero2 .w{display:grid;gap:16px;justify-items:start}
.hero2 .stage{justify-self:center}
.hero2 h1{font:700 clamp(3rem,9vw,5.5rem)/1 var(--display);letter-spacing:0}
.hero2 h1 em{font-style:italic;font-weight:700}
.cta{display:inline-flex;align-items:center;justify-content:center;height:48px;padding:0 32px;border-radius:24px;background:var(--ivory);color:var(--primary);font:600 1rem var(--font);letter-spacing:.04em;text-decoration:none;transition:background .2s,box-shadow .2s}
.cta:hover{background:#fff;box-shadow:var(--e1)}
.hero2 .stage{position:relative;width:100%;max-width:380px;aspect-ratio:1/1.2;touch-action:pan-y;cursor:grab}
.hero2 .hd{position:absolute;left:11%;right:11%;top:0;z-index:2;transform-origin:50% 0}
.hero2 .hd svg{display:block;width:44%;height:auto;margin:0 auto -1px;stroke:var(--gold-l)}
.hero2 .hd img{display:block;width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:999px 999px 0 0;border:1px solid var(--gold-l);padding:10px;background:var(--green-lift)}
.hero2 .hd.in{animation:swingIn 1.5s cubic-bezier(.2,.7,.3,1) both,sway 6s ease-in-out 1.5s infinite}
.hero2 .hd.out{animation:swingOut .5s ease-in both;pointer-events:none}
@keyframes swingIn{0%{transform:rotate(calc(var(--dir,1)*-28deg));opacity:0}25%{opacity:1}55%{transform:rotate(calc(var(--dir,1)*10deg))}78%{transform:rotate(calc(var(--dir,1)*-4deg))}100%{transform:rotate(0)}}
@keyframes swingOut{0%{transform:rotate(0);opacity:1}100%{transform:rotate(calc(var(--dir,1)*26deg));opacity:0}}
@keyframes sway{0%,100%{transform:rotate(-1.6deg)}50%{transform:rotate(1.6deg)}}
.cap{display:flex;justify-content:space-between;align-items:baseline;gap:16px;width:100%;max-width:380px;justify-self:center}
.cap b{font:700 1.5rem/1.1 var(--display);letter-spacing:0}.cap span{font:700 1.125rem var(--font)}
.dots{display:flex;gap:8px;justify-self:center}
.dots button{position:relative;width:8px;height:8px;padding:0;border-radius:50%;background:color-mix(in srgb,var(--ivory) 35%,transparent)}
.dots button::after{content:"";position:absolute;inset:-12px}
.dots button.on{background:var(--ivory)}
.hero2 :focus-visible{outline-color:var(--ivory)}
@media(min-width:840px){
 .hero2{padding:32px 0}
 .hero2 .w{max-width:960px;grid-template-columns:1fr 380px;grid-template-areas:"col stage" "cta stage" "x cap" "x dots";column-gap:48px;align-items:start}
 .hero2 .col{grid-area:col;align-self:end}.hero2 .stage{grid-area:stage;grid-row:1/3;justify-self:end}
 .hero2 .cta{grid-area:cta}.hero2 .cap{grid-area:cap;justify-self:end}.hero2 .dots{grid-area:dots;justify-self:center;margin-left:calc(100% - 360px)}
 .hero2 .dots{justify-self:end;margin:0 178px 0 0}
}
/* name strip */
.mono{margin:8px 0;height:64px;overflow:hidden;white-space:nowrap;background:var(--sc);color:var(--osc)}
.mono .trk{display:flex;width:max-content;animation:roll 40s linear infinite}
.mono .rw{flex:none;height:64px;display:flex;align-items:center;gap:32px;padding-right:32px}
.mono .rw b{font:700 1.625rem var(--display);letter-spacing:.04em}
.mono .sym{display:block;height:32px;width:24px;flex:none;background:var(--primary);-webkit-mask:var(--sym) center/contain no-repeat;mask:var(--sym) center/contain no-repeat}
@keyframes roll{from{transform:translateX(0)}to{transform:translateX(-50%)}}
/* chips */
.cats{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding-top:8px;padding-bottom:8px;padding-right:64px}
.cats a{flex:none;display:inline-flex;align-items:center;height:32px;padding:0 16px;border:1px solid var(--outline);border-radius:8px;color:var(--onv);font:600 .9375rem var(--font);letter-spacing:.04em;text-decoration:none;transition:background .2s}
.cats a:hover{background:color-mix(in srgb,var(--onv) 8%,transparent)}
.none{display:none;text-align:center;padding:32px;color:var(--onv)}
/* collections */
.col{padding:24px 0 8px}
#occ{background:var(--s2)}
.head{display:flex;justify-content:space-between;align-items:center;gap:16px}
.va{height:40px;padding:0 24px;border:1px solid var(--outline);border-radius:20px;color:var(--primary);font:600 .9375rem var(--font);letter-spacing:.04em;white-space:nowrap;transition:background .2s}
.va:hover{background:color-mix(in srgb,var(--primary) 8%,transparent)}
.rail{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding-inline:max(16px,calc(50% - 584px));scrollbar-width:none;padding:16px max(16px,calc(50% - 584px)) 16px}
.rail article{flex:0 0 min(72vw,280px);scroll-snap-align:start;display:flex;flex-direction:column;gap:8px;padding:0 0 16px;border-radius:12px;background:var(--s1);box-shadow:var(--e1);overflow:hidden}
#occ .rail article{background:var(--surface)}
.rail article>*:not(img){margin:0 16px}
.rail article>br{display:none}
.rail .ph{display:block;width:100%;height:auto;aspect-ratio:376/509;object-fit:cover;background:var(--surface);transition:transform .4s var(--ease)}
.rail article:hover .ph{transform:scale(1.03)}
.rail article{position:relative}
.rail h3{font:700 1.375rem/1.2 var(--display);letter-spacing:0;margin-top:8px}
.rail article p{font:700 1.125rem var(--font);color:var(--primary)}
.rail label{display:grid;gap:4px;font:600 .8125rem var(--font);color:var(--onv)}
select{height:48px;width:100%;padding:0 12px;border:1px solid var(--outline);border-radius:4px;background:transparent;font-size:1rem;font-weight:500}
.add{height:40px;border-radius:20px;background:var(--sc);color:var(--osc);font:600 .9375rem var(--font);letter-spacing:.04em;transition:background .2s,box-shadow .2s}
.add:hover{background:color-mix(in srgb,var(--osc) 8%,var(--sc));box-shadow:var(--e1)}
.rail.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));overflow:visible}
.rail.grid article{flex:none}
/* contact + footer */
#contact{margin:16px;padding:32px 0;border-radius:28px;background:var(--sc);color:var(--osc)}
#contact p{margin-top:8px;font-size:1.125rem;line-height:1.6;font-weight:500}
footer{margin-top:16px;padding:32px 16px;font-weight:500;border-radius:28px 28px 0 0;background:var(--primary);color:var(--on-primary);text-align:center;font-size:.875rem}
.sig{display:block;margin:0 auto 8px;height:64px;max-width:calc(100% - 32px);width:auto;width:auto}
/* logo animation */
.bar .lg,.sig{clip-path:inset(0 100% 0 0)}
.bar .lg.rv{animation:wipe 1.3s cubic-bezier(.6,0,.2,1) .5s both}
.sig.rv{animation:wipe 1.3s cubic-bezier(.6,0,.2,1) .5s both,bob 4.5s ease-in-out 2s infinite}
@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes wipe{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
/* section drag handles */
.mv{position:relative}
.mvg{position:absolute;top:8px;right:8px;z-index:30;width:40px;height:40px;padding:0;border-radius:50%;cursor:grab;touch-action:none;display:grid;grid-template-columns:repeat(2,4px);gap:4px;align-content:center;justify-content:center;color:var(--onv);transition:background .2s}
.mvg i{width:4px;height:4px;border-radius:50%;background:currentColor;display:block}
.mvg:hover,.mvg:focus-visible,.mvd .mvg{background:color-mix(in srgb,currentColor 12%,transparent)}
.hero2 .mvg{color:var(--ivory)}footer .mvg{color:var(--on-primary)}
.mvd{z-index:60;box-shadow:var(--e3);cursor:grabbing}
/* splash + loader */
.intro{position:fixed;inset:0;z-index:99;background:var(--surface);display:grid;place-items:center}.intro.done{animation:ifade .4s ease .3s forwards}
.intro .disc{width:min(260px,66vw);aspect-ratio:1;border-radius:50%;background:var(--primary);display:grid;place-items:center;position:relative;animation:pop .8s cubic-bezier(.2,.8,.2,1) both}.intro.done .disc{animation:away .5s ease-in forwards}
.intro img{width:46%;translate:8% 5%;opacity:0;animation:fin .6s ease .5s forwards}
.intro svg,.mini svg{position:absolute;inset:-14px;width:calc(100% + 28px);height:calc(100% + 28px);transform:rotate(-90deg)}
.intro circle,.mini circle{fill:none;stroke:var(--primary);stroke-width:1;stroke-dasharray:90 224;stroke-linecap:round;transform-origin:50% 50%;animation:spin 1.2s linear infinite}
.mini{position:absolute;inset:0;display:grid;place-items:center;background:color-mix(in srgb,var(--surface) 80%,transparent);z-index:2}
.mini .disc{width:72px;aspect-ratio:1;border-radius:50%;background:var(--primary);display:grid;place-items:center;position:relative}.mini img{width:46%;translate:8% 5%}.mini svg{inset:-6px;width:calc(100% + 12px);height:calc(100% + 12px)}
@keyframes spin{to{transform:rotate(360deg)}}@keyframes pop{from{transform:scale(.2);opacity:0}to{transform:scale(1);opacity:1}}
@keyframes fin{to{opacity:1}}@keyframes away{to{transform:scale(.1);opacity:0}}@keyframes ifade{to{opacity:0;visibility:hidden}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}html{scroll-behavior:auto}.intro{display:none}.bar .lg,.sig{clip-path:none}}
/* shop layout */
[hidden]{display:none!important}
.ann{display:flex;justify-content:center;align-items:center;gap:12px;min-height:36px;padding:4px 16px;background:var(--tc);color:var(--otc);font:600 .8125rem var(--font);letter-spacing:.04em;text-align:center}
.ann a{color:var(--otc);text-decoration:underline;text-underline-offset:3px}
.cats{display:none}
.bar .in{grid-template-columns:auto 1fr auto;row-gap:0}
.bar .in>div:first-child{grid-area:1/1}.bar .lg{grid-area:1/2}.bar .r{grid-area:1/3}
.panel.sb{grid-area:2/1/3/4;display:block;max-height:none;overflow:visible;max-width:none;width:100%;margin:0;padding:0 12px 12px;background:none;border-radius:0;box-shadow:none}
.sw{position:relative}
.sw .si{position:absolute;left:16px;top:12px;color:var(--onv);pointer-events:none}
.panel.sb input{height:44px;padding:0 16px 0 48px;background:var(--surface);color:var(--on);border-radius:22px}
.panel.sb input::placeholder{color:var(--onv)}
#wlb[aria-pressed=true]{background:color-mix(in srgb,var(--on-primary) 16%,transparent)}
#wlb[aria-pressed=true] svg{fill:currentColor}
.bd,#count{position:absolute;top:4px;right:2px;min-width:16px;height:16px;padding:0 4px;border-radius:8px;background:var(--tc);color:var(--otc);font:600 .6875rem/16px var(--font);letter-spacing:0;text-align:center}
@media(min-width:840px){
 .bar .in{grid-template-columns:auto auto 1fr auto;column-gap:8px}
 .panel.sb{grid-area:1/3;justify-self:center;max-width:640px;padding:0 24px}
}
/* shop by style */
.shop{padding:16px 0 8px}
.shop .w{padding-right:56px}
.circ{display:flex;gap:16px;overflow-x:auto;scrollbar-width:none;padding:16px 4px 8px;margin-right:-56px;padding-right:56px}
.circ button{flex:none;width:80px;display:grid;justify-items:center;gap:8px;color:var(--on)}
.circ .cp{width:72px;height:72px;border-radius:50%;overflow:hidden;border:3px solid transparent;background:var(--s3);display:grid;place-items:center;outline:1px solid var(--ov);outline-offset:-1px;transition:border-color .2s,transform .3s var(--ease)}
.circ .cp img{width:100%;height:100%;object-fit:cover;object-position:50% 15%;display:block}
.circ .all{background:var(--primary);color:var(--on-primary)}
.circ button:hover .cp{transform:scale(1.05)}
.circ button.on .cp{border-color:var(--primary)}
.circ i{font:600 .8125rem/1.2 var(--font);font-style:normal;text-align:center;letter-spacing:.02em}
/* banner tiles */
.tiles{padding:8px 0}
.tiles .w{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.tile{position:relative;display:block;height:200px;border-radius:16px;overflow:hidden;text-decoration:none;color:var(--on);transition:transform .3s var(--ease),box-shadow .3s}
.tile:hover{transform:translateY(-2px);box-shadow:var(--e2)}
.tile span{position:absolute;left:20px;top:50%;transform:translateY(-50%);z-index:1;max-width:48%}
.tile b{display:block;font:700 1.5rem/1.1 var(--display)}
.tile em{display:inline-block;margin-top:12px;padding:8px 16px;border-radius:20px;background:var(--primary);color:var(--on-primary);font:600 .8125rem var(--font);font-style:normal;letter-spacing:.04em}
.tile img{position:absolute;right:0;bottom:0;width:52%;height:100%;object-fit:cover;object-position:50% 12%}
@media(max-width:839px){
 .tiles .w{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding-left:16px;scrollbar-width:none;padding-right:16px}
 .tile{flex:0 0 78%;scroll-snap-align:start}
}
/* trust strip */
.trust{margin:16px 0}
.trust .w>div.g{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;padding:20px 56px 20px 20px;border-radius:16px;background:var(--s2)}
.trust .it{display:flex;align-items:center;gap:12px}
.trust .ic{flex:none;width:44px;height:44px;border-radius:50%;background:var(--sc);color:var(--primary);display:grid;place-items:center}
.trust b{display:block;font:700 .9375rem/1.2 var(--font)}
.trust span.t{display:block;font:400 .8125rem/1.3 var(--font);color:var(--onv)}
.trust .smp{margin-top:8px;font:400 .6875rem var(--font);color:var(--onv);opacity:.7}
@media(max-width:839px){.trust .w>div.g{grid-template-columns:repeat(2,1fr)}}
/* dense product cards */
.rail article{flex:0 0 min(44vw,220px)}
.rail h3{font:700 1.0625rem/1.25 var(--display);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.5em;margin-top:4px}
.rail article p{font:700 1.125rem var(--font)}
.rail label{display:flex;align-items:center;gap:8px;font:600 .8125rem var(--font)}
.rail select{height:36px;font-size:.875rem;flex:1;min-width:0;padding:0 8px}
.add{height:40px;background:var(--primary);color:var(--on-primary)}
.add:hover{background:color-mix(in srgb,var(--on-primary) 12%,var(--primary));box-shadow:var(--e1)}
.rail .hrt,.rail .tg{margin:0!important}
.hrt{position:absolute;top:8px;right:8px;z-index:2;width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,.92);color:var(--onv);display:grid;place-items:center;box-shadow:var(--e1);transition:transform .2s var(--ease)}
.hrt:hover{transform:scale(1.08)}
.hrt.on{color:#C2185B}.hrt.on svg{fill:currentColor}
.tg{position:absolute;top:8px;left:8px;z-index:2;padding:2px 10px;border-radius:8px;background:var(--tc);color:var(--otc);font:600 .75rem/1.5 var(--font);letter-spacing:.04em}
.col{padding:16px 0 0}
.col .head{padding-right:64px}
.col h2{font-size:clamp(1.75rem,4vw,2.25rem)}
@media(min-width:840px){.rail article{flex:0 0 232px}}
/* wishlist view */
.wlh{display:none}
body.wl .wlh{display:flex;padding-top:24px}
body.wl .hero2,body.wl .mono,body.wl .shop,body.wl .tiles,body.wl .trust,body.wl #contact{display:none}
body.wl .rail{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));overflow:visible}
body.wl .rail article:not(.wished){display:none!important}
body.wl .va{display:none}
#wlnone{padding:48px 16px}
/* footer columns + bottom nav */
.fcols{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:24px;max-width:900px;margin:0 auto 32px;text-align:left;padding-right:40px}
.fcols h4{font:700 1.0625rem/1.2 var(--display);margin-bottom:8px}
.fcols a,.fcols span{display:block;padding:4px 0;color:var(--on-primary);opacity:.85;text-decoration:none;font-size:.875rem}
.fcols a:hover{opacity:1;text-decoration:underline}
.bn{position:fixed;left:0;right:0;bottom:0;z-index:25;display:grid;grid-template-columns:repeat(5,1fr);height:64px;background:var(--surface);box-shadow:0 -1px 0 var(--ov)}
.bn a,.bn button{position:relative;display:grid;place-items:center;align-content:center;gap:2px;color:var(--onv);font:600 .6875rem var(--font);letter-spacing:.04em;text-decoration:none}
.bn a:active,.bn button:active{background:color-mix(in srgb,var(--primary) 8%,transparent)}
.bn .bd{top:6px;right:calc(50% - 22px)}
.bn [aria-pressed=true]{color:var(--primary)}
.bn [aria-pressed=true] svg{fill:currentColor}
@media(min-width:840px){.bn{display:none}}
@media(max-width:839px){body{padding-bottom:72px}}

/* ===== HERDE - editorial layer (ivory, forest green, restrained) ===== */
:root{--surface:#F7F6F2;--s1:#FFFFFF;--s2:#F0EFE9;--s3:#E8E8E2;--s4:#EEEDE7;--on:#171916;--onv:#66675F;--outline:#CFCFC7;--ov:#E1E0D9;
--primary:#00450E;--sc:#E8EFE7;--osc:#00450E;--tc:#171916;--otc:#F7F6F2;--soft:#E8EFE7;--gold:#B08D3C;--lime:#C9A24D;
--font:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;--display:"Bodoni Moda",Georgia,serif;--ease:cubic-bezier(.25,.1,.25,1);
--gut:clamp(20px,5vw,72px);--sp1:4px;--sp2:8px;--sp3:16px;--sp4:24px;--sp5:32px;--sp6:48px;--sp7:64px;--sp8:96px;--sec:clamp(48px,7vw,96px)}
body{font:400 1rem/1.55 var(--font);letter-spacing:0;color:var(--on);background:var(--surface)}
h1,h2,h3,h4{font-weight:500}
:focus-visible{outline:2px solid var(--primary);outline-offset:3px}
.w{max-width:calc(1280px + 2*var(--gut));padding-inline:var(--gut)}
h2{font:500 clamp(1.875rem,4vw,3rem)/1.1 var(--display);letter-spacing:-.01em}
/* announcement */
.ann{background:var(--on);color:var(--surface);font:500 .75rem var(--font);letter-spacing:.06em;min-height:34px}
.ann a{color:var(--surface)}
/* header: flat forest green, hairline */
.bar{box-shadow:none;border-bottom:1px solid rgba(255,255,255,.08)}.bar.sc{box-shadow:none}
.bar .in{min-height:64px;max-width:calc(1280px + 2*var(--gut));padding:0 max(8px,calc(var(--gut) - 12px))}
.bar .lg .lgw{height:24px}
.bar .in button{width:44px;height:44px}
.bar .in button:hover{background:rgba(255,255,255,.1)}
#menub:hover{box-shadow:none;transform:none;background:rgba(255,255,255,.1)}
#menub:hover .hb i{background:var(--on-primary)}
.panel.sb input{background:rgba(255,255,255,.96);border-radius:999px;font:400 .9375rem var(--font)}
.bd,#count{background:var(--gold);color:#fff;font-weight:600}
/* menu: same dark overlay, gold instead of neon */
#menu .mv-vis:after{background:linear-gradient(180deg,rgba(14,16,14,.78),rgba(14,16,14,.6) 40%,rgba(14,16,14,.94))}
#menu.panel{background:#0E100E}
#menu .mv-list a{font-weight:500;letter-spacing:-.01em}
#menu .mv-list .t:after{height:2px;box-shadow:none}
#menu .mv-x:hover{box-shadow:none}
#menu .mv-promo{border-radius:8px}#menu .mv-promo:hover{box-shadow:none}
#menu .mv-promo b{font-weight:500}
@media(min-width:900px){#menu .mv-vis:after{background:linear-gradient(90deg,rgba(14,16,14,.1),rgba(14,16,14,.2) 60%,#0E100E),linear-gradient(0deg,rgba(14,16,14,.55),transparent 40%)}}
/* hero: ivory editorial, hanging dress kept */
.hero2{margin:0;border-radius:0;padding:clamp(24px,5vw,64px) 0;background:var(--soft);color:var(--on)}
.hero2 .w{max-width:calc(1280px + 2*var(--gut))}
.hero2 h1{font:500 clamp(2.5rem,7vw,5rem)/1.02 var(--display);letter-spacing:-.02em;color:var(--on)}
.hero2 h1 em{font-weight:500;color:var(--primary)}
.hero2 .lede{font:400 clamp(1rem,1.6vw,1.125rem)/1.55 var(--font);color:var(--onv);max-width:34ch;margin-top:16px}
.hero2 .hd svg{stroke:var(--gold)}
.hero2 .hd img{border:1px solid var(--gold);background:var(--surface);padding:10px}
.hero2 .cap b{font:500 1.25rem/1.2 var(--display);color:var(--on)}.hero2 .cap span{font:500 1rem var(--font);color:var(--on)}
.hero2 .dots button{background:rgba(23,25,22,.25)}.hero2 .dots button.on{background:var(--primary)}
.hero2 :focus-visible{outline-color:var(--primary)}
.cta{height:48px;padding:0 28px;border-radius:999px;background:var(--primary);color:#fff;font:500 .9375rem var(--font);letter-spacing:.01em;transition:background .18s,transform .18s}
.cta:hover{background:#0B5A19;box-shadow:none}
.cta:active{transform:scale(.98)}
.hero2 .mvg{color:var(--on)}
@media(min-width:840px){.hero2 .w{max-width:1100px}}
/* name strip */
.mono{margin:0;height:72px;background:var(--surface);color:var(--primary);border-block:1px solid var(--ov)}
.mono .rw{height:72px}.mono .rw b{font:500 1.5rem var(--display);letter-spacing:.14em}
/* sections */
.col{padding:var(--sec) 0 0}
#occ{background:var(--s2);padding-bottom:var(--sp6);margin-top:var(--sec)}
.col .head{padding-right:64px;align-items:end}
.col h2{font-size:clamp(1.875rem,4vw,3rem)}
.va{height:40px;border-radius:999px;border:1px solid var(--outline);font:500 .875rem var(--font);letter-spacing:0;color:var(--on)}
.va:hover{background:var(--s3)}
.rail{gap:var(--sp3);padding:var(--sp5) max(var(--gut),calc((100% - 1280px)/2)) var(--sp3);scroll-padding-inline:max(var(--gut),calc((100% - 1280px)/2))}
.rail article{flex:0 0 min(46vw,264px);gap:4px;padding:0;border-radius:0;background:none;box-shadow:none;overflow:visible}
#occ .rail article{background:none}
.rail article>*:not(img){margin:0}
.rail .ph{aspect-ratio:3/4;border-radius:4px;background:var(--s3);margin-bottom:var(--sp2);transition:transform .35s var(--ease)}
.rail article .imgw{overflow:hidden}
.rail article:hover .ph{transform:scale(1.02)}
.rail h3{font:500 1rem/1.35 var(--font);letter-spacing:0;min-height:2.7em;margin-top:2px;color:var(--on)}
.rail article p{font:500 1rem var(--font);color:var(--on)}
.rail label{font:400 .8125rem var(--font);color:var(--onv);margin-top:var(--sp2)}
.rail select{height:40px;border-radius:8px;border:1px solid var(--outline);background:var(--s1);font:400 .875rem var(--font)}
.add{height:44px;margin-top:var(--sp2)!important;border-radius:999px;background:var(--primary);color:#fff;font:500 .875rem var(--font);letter-spacing:0;transition:background .18s,transform .18s}
.add:hover{background:#0B5A19;box-shadow:none}.add:active{transform:scale(.98)}
.hrt{width:36px;height:36px;box-shadow:none;background:rgba(255,255,255,.9);color:var(--on)}
.hrt.on{color:var(--primary)}
.tg{border-radius:2px;background:var(--on);color:var(--surface);font:500 .6875rem/1.6 var(--font);letter-spacing:.08em;text-transform:uppercase;padding:2px 8px}
@media(min-width:840px){.rail article{flex:0 0 calc((min(100vw,1280px + 2*var(--gut)) - 2*var(--gut) - 3*16px)/4)}.rail h3{font-size:1.0625rem;min-height:1.4em}}
/* shop by style */
.shop{padding:var(--sec) 0 0}
.circ .cp{border-width:2px;outline:0;background:var(--s3)}
.circ i{font:500 .8125rem/1.2 var(--font);letter-spacing:0;color:var(--on)}
.circ .all{background:var(--primary)}
.circ button.on .cp{border-color:var(--primary)}
/* campaign tiles */
.tiles{padding:var(--sec) 0 0}
.tiles .w{gap:var(--sp3)}
.tile{height:clamp(220px,28vw,380px);border-radius:4px}
.tile:hover{transform:none;box-shadow:none}
.tile img{transition:transform .5s var(--ease)}.tile:hover img{transform:scale(1.03)}
.tile span{max-width:46%}.tile b{font:500 clamp(1.25rem,2vw,1.75rem)/1.15 var(--display)}
.tile em{border-radius:999px;background:var(--primary);font:500 .75rem var(--font);letter-spacing:.02em;padding:8px 16px}
/* trust */
.trust{margin:var(--sec) 0 0}
.trust .w>div.g{border-radius:0;background:none;border-block:1px solid var(--ov);padding:var(--sp4) 56px var(--sp4) 0}
.trust .ic{background:var(--soft)}
.trust b{font:500 .9375rem/1.3 var(--font)}
/* contact + footer */
#contact{margin:var(--sec) 0 0;padding:var(--sec) 0;border-radius:0;background:var(--soft);color:var(--on)}
#contact p{font:400 1.125rem/1.6 var(--font);color:var(--on)}
footer{margin-top:0;border-radius:0;background:var(--primary);padding:var(--sp7) var(--gut) var(--sp6);font-weight:400}
.fcols h4{font:500 .75rem var(--font);letter-spacing:.12em;text-transform:uppercase;opacity:.7}
.fcols a,.fcols span{font-size:.9375rem}
/* mobile bottom bar */
.bn{box-shadow:0 -1px 0 var(--ov);background:rgba(247,246,242,.96);backdrop-filter:saturate(1.4) blur(12px)}
.bn a,.bn button{font:500 .6875rem var(--font);letter-spacing:.02em}
/* cart panel */
#order h2{font:500 1.75rem/1.1 var(--display)!important}
.panel{background:var(--s1);border-radius:0 0 16px 16px;box-shadow:0 12px 32px rgba(0,0,0,.08)}
#copy{border-radius:999px;font-weight:500}
/* motion */
.rvl{opacity:0;transform:translateY(16px);transition:opacity .45s var(--ease),transform .45s var(--ease)}
.rvl.in{opacity:1;transform:none}
@media(prefers-reduced-motion:reduce){.rvl{opacity:1;transform:none}}
@media(max-width:839px){.col .head{padding-right:56px}.hero2 .lede{max-width:none}}
</style></head><body>
<div class="intro" id="intro" aria-hidden="true"><div class="disc"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="49.5" pathLength="314"/></svg><img id="il" alt="" src="__SYM__"></div></div>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<pattern id="pearl" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#0A5A1C"/><circle cx="4" cy="4" r="1.7" fill="#EEF5E8"/><circle cx="12" cy="12" r="1.7" fill="#EEF5E8"/></pattern>
<pattern id="tart" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#00450E"/><path d="M4 0v18M13 0v18M0 4h18M0 13h18" stroke="#C9A24D" stroke-width=".8" opacity=".75"/><path d="M9 0v18M0 9h18" stroke="#EEF5E8" stroke-width=".5" opacity=".5"/></pattern>
<pattern id="sprig" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#0A4F18"/><path d="M10 3l2 3-2 3-2-3zM0 13l2 3-2 3-2-3zM20 13l2 3-2 3-2-3z" fill="#C9A24D"/></pattern>
<pattern id="strp" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#00450E"/><rect width="1" height="10" fill="#EEF5E8" opacity=".7"/></pattern>
<pattern id="champ" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#EADFC0"/><circle cx="7" cy="7" r="1.3" fill="#B08D3C"/></pattern></defs></svg>
<header class="bar"><div class="in"><div><button id="menub" aria-expanded="false" aria-controls="menu" aria-label="Menu"><span class="hb" aria-hidden="true"><i></i><i></i><i></i></span></button></div><a href="#top" class="lg" aria-label="Herde Clothing home"><img class="lgw" src="__WORD__" alt="Herde Clothing"></a>
<div class="r"><button id="searchb" aria-expanded="false" aria-label="Search"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></button><button id="cartb" aria-label="My order"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 016 0v2"/></svg><span id="count">0</span></button></div></div>
<nav class="panel" id="menu" aria-label="Main menu" aria-hidden="true"><div class="mv-vis" aria-hidden="true"></div><div class="mv-main"><div class="mv-top"><img class="mv-logo" alt="Herde Clothing"><button class="mv-x" type="button" aria-label="Close menu"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><ul class="mv-list"><li style="--i:0"><a href="#top"><span class="n">01</span><span class="t">Home</span><svg class="ar" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></li><li style="--i:1"><a href="#collections"><span class="n">02</span><span class="t">Collections</span><svg class="ar" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></li><li style="--i:2"><a href="#new"><span class="n">03</span><span class="t">New Arrivals</span><svg class="ar" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></li><li style="--i:3"><a href="#her"><span class="n">04</span><span class="t">Kids</span><svg class="ar" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></li><li style="--i:4"><a href="#contact"><span class="n">05</span><span class="t">About Us</span><svg class="ar" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></li></ul><div class="mv-sec"><a href="#order" id="mo">My order</a><a href="#occ">Occasion wear</a></div><a class="mv-promo" href="#occ"><span class="pi"><img alt=""></span><span class="pt"><em>Kids collection</em><b>Little Style. Big Smiles.</b><u>Explore Collection <svg class="ar" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></u></span></a></div></nav>
<div class="panel" id="sp"><input id="q" type="search" placeholder="Search" aria-label="Search dresses"></div><div class="panel" id="order" aria-live="polite"><h2 style="font-size:1.8rem">My order</h2><ul id="list"></ul><p id="total">Your bag is empty.</p><button id="copy" hidden>Copy my order</button></div></header>
<div class="gl" id="top"></div>
<section class="hero2"><div class="w"><div class="col"><h1>Festive<br><em>collection</em></h1><p class="lede">Party dresses for girls in ivory, lilac, burgundy, blush and sage.</p></div><div class="stage"></div><a class="cta" href="#new">Shop now</a></div><svg class="hthread" viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 90C140 120 220 20 330 52S500 110 600 30" fill="none" stroke="#C9A24D" stroke-width="1.4" vector-effect="non-scaling-stroke"/></svg></section>
<div class="mono" aria-hidden="true"><img src="__SYM__" alt=""><b>Herde Clothing</b><img src="__SYM__" alt=""><b>Herde Clothing</b><img src="__SYM__" alt=""><b>Herde Clothing</b><img src="__SYM__" alt=""><b>Herde Clothing</b></div>
<nav class="cats w" aria-label="Collections"><a href="#new">New arrivals</a><a href="#occ">Occasion wear</a><a href="#her">For her</a></nav>
<p class="none" id="nf">No dress found.</p>
__SECS__
<svg class="orn" viewBox="0 0 600 60" aria-hidden="true"><path d="M0 34C120 34 190 30 270 24C330 18 345 56 315 57C285 58 290 24 350 14C410 4 470 34 600 30" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>
<section id="contact"><div class="w"><h2>Order or ask us</h2><p>WhatsApp: your number<br>Instagram: your page name</p></div></section>
<footer><img class="sig" src="__LOGOLINE__" alt="Herde Clothing"><br>Demo design.</footer>
<script>
const $=i=>document.getElementById(i),items=[];
const I=$('intro'),t0=performance.now(),SYM=$('il').src;let gone=0;
function leave(){if(gone)return;gone=1;I.classList.add('done');playLogo();setTimeout(()=>I.remove(),900)}
I.onclick=leave;setTimeout(leave,7000);
addEventListener('load',()=>setTimeout(leave,Math.max(0,1600-(performance.now()-t0))));

const IMG=__IMG__;document.querySelectorAll('img[data-k]').forEach(i=>{if(!i.closest('.hero2')){i.loading='lazy';i.decoding='async'}i.src=IMG[i.dataset.k]});
(function(){const st=document.querySelector('.hero2 .stage');if(!st)return;const src=[...document.querySelectorAll('#new .rail article')].map(a=>({n:a.querySelector('h3').textContent,p:a.querySelector('p').textContent,s:a.querySelector('img').src}));if(!src.length)return;
const w=st.closest('.w'),cta=w.querySelector('.cta'),cap=document.createElement('div');cap.className='cap';cap.innerHTML='<b></b><span></span>';const dots=document.createElement('div');dots.className='dots';src.forEach((_,i)=>{const b=document.createElement('button');b.setAttribute('aria-label',src[i].n);b.onclick=()=>go(i,1);dots.appendChild(b)});
const col=w.querySelector('.col');st.after(cap);cap.after(dots);let cur=-1,tm,busy=0;
function go(i,user){i=(i+src.length)%src.length;if(i===cur)return;const dir=i>cur?1:-1,old=st.querySelector('.hd:not(.out)');if(old){old.classList.remove('in');old.classList.add('out');old.style.setProperty('--dir',-dir);setTimeout(()=>old.remove(),520)}
const sv=document.createElement('div');sv.setAttribute('aria-hidden','true');sv.className='hd in';sv.innerHTML='<svg viewBox="0 0 120 54" fill="none" stroke="#C9A24D" stroke-width="1.6" stroke-linejoin="round"><path d="M60 3c9 0 8 12 0 12v8M60 23L10 52h100Z"/></svg><img alt="">';sv.lastChild.src=src[i].s;sv.style.setProperty('--dir',dir);st.appendChild(sv);cur=i;cap.firstChild.textContent=src[i].n;cap.lastChild.textContent=src[i].p;[...dots.children].forEach((b,k)=>b.classList.toggle('on',k===i));if(user)auto(12000);else auto(5800)}
function auto(ms){clearTimeout(tm);if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;tm=setTimeout(()=>{if(document.hidden)auto(2000);else go(cur+1)},ms)}
let x0=null;st.addEventListener('pointerdown',e=>{x0=e.clientX});addEventListener('pointerup',e=>{if(x0===null)return;const dx=e.clientX-x0;x0=null;if(Math.abs(dx)>40)go(cur+(dx<0?1:-1),1);else if(Math.abs(dx)<6&&e.target.closest&&e.target.closest('.stage'))go(cur+1,1)});
st.querySelectorAll('.hd').forEach(e=>e.remove());go(0,0)})();
let ly=0;document.querySelector('.bar').classList.toggle('sc',scrollY>30);addEventListener('scroll',()=>{const y=scrollY,b=document.querySelector('.bar');b.classList.toggle('sc',y>30);b.classList.toggle('slim',y>ly&&y>260&&!document.querySelector('.panel.open'));ly=y},{passive:true});
window.herdeLoading=(host,on)=>{host.style.position=host.style.position||'relative';let m=host.querySelector(':scope>.mini');if(!on){m&&m.remove();return}if(m)return;m=document.createElement('div');m.className='mini';m.setAttribute('role','status');m.setAttribute('aria-label','Loading');m.innerHTML='<div class="disc"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="49.5" pathLength="314"/></svg><img alt="" src="'+SYM+'"></div>';host.append(m)};
function toggle(b,p,o){b.onclick=()=>{const s=!p.classList.contains('open');o.classList.remove('open');o.previousElementSibling&&0;document.querySelectorAll('.panel').forEach(x=>x.classList.remove('open'));p.classList.toggle('open',s);b.setAttribute('aria-expanded',s);if(s&&p.id==='sp')$('q').focus()}}
toggle($('menub'),$('menu'),$('sp'));toggle($('searchb'),$('sp'),$('menu'));toggle($('cartb'),$('order'),$('menu'));
document.querySelectorAll('#menu a').forEach(a=>a.onclick=()=>$('menu').classList.remove('open'));
$('mo').onclick=e=>{e.preventDefault();$('menu').classList.remove('open');$('order').classList.add('open')};
$('q').oninput=()=>{const v=$('q').value.trim().toLowerCase();document.querySelectorAll('.rail').forEach(r=>r.classList.toggle('grid',!!v));let n=0;document.querySelectorAll('.rail article').forEach(a=>{const m=a.dataset.name.includes(v);a.style.display=m?'':'none';if(m)n++});document.querySelectorAll('.col').forEach(c=>c.style.display=[...c.querySelectorAll('article')].some(a=>a.style.display!=='none')?'':'none');$('nf').style.display=n?'none':'block'};
document.querySelectorAll('.va').forEach(b=>b.onclick=()=>{const r=b.closest('.col').querySelector('.rail'),on=r.classList.toggle('grid');b.textContent=on?'Show less':'View all';b.setAttribute('aria-expanded',on)});
function draw(){$('list').innerHTML='';let t=0;items.forEach((x,i)=>{t+=x.price;const li=document.createElement('li');li.textContent=x.name+', '+x.size+', ₹'+x.price.toLocaleString('en-IN');const b=document.createElement('button');b.textContent='Remove';b.onclick=()=>{items.splice(i,1);draw()};li.append(b);$('list').append(li)});$('count').textContent=items.length;$('total').textContent=items.length?'Total: ₹'+t.toLocaleString('en-IN'):'Your bag is empty.';$('copy').hidden=!items.length;$('copy').textContent='Copy my order'}
document.querySelectorAll('.add').forEach(b=>b.onclick=()=>{const a=b.closest('article');items.push({name:a.querySelector('h3').textContent,size:a.querySelector('select').value,price:+a.querySelector('p').textContent.replace(/\\D/g,'')});draw();b.textContent='Added';setTimeout(()=>b.textContent='Add',1200)});
$('copy').onclick=()=>{const m='Hello Herde, I want to order:\\n'+[...document.querySelectorAll('#list li')].map(l=>l.firstChild.textContent).join('\\n')+'\\n'+$('total').textContent;navigator.clipboard.writeText(m).then(()=>$('copy').textContent='Copied',()=>$('copy').textContent='Could not copy')};
</script><script>(function(){
var $=function(i){return document.getElementById(i)};
function ic(d,s){return '<svg width="'+(s||24)+'" height="'+(s||24)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'}
var HEART='<path d="M12 21s-8-5-10-10a5.5 5.5 0 0110-3 5.5 5.5 0 0110 3c-2 5-10 10-10 10z"/>';
var BAG='<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 016 0v2"/>';
var bar=document.querySelector('.bar'),inn=bar.querySelector('.in'),r=inn.querySelector('.r'),q=$('q'),sp=$('sp');
/* announcement */
var ann=document.createElement('div');ann.className='ann';
ann.innerHTML='New: the festive collection is here <a href="#new">Shop now</a>';
bar.parentNode.insertBefore(ann,bar);
/* always-visible search */
var sw=document.createElement('div');sw.className='sw';
sw.innerHTML=ic('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',20).replace('<svg','<svg class="si"');
sp.classList.add('sb');sp.classList.add('open');
q.placeholder='Search for dresses';
sw.appendChild(q);sp.appendChild(sw);
inn.insertBefore(sp,r);
$('searchb').hidden=true;
/* wishlist button in bar */
var wl=document.createElement('button');wl.id='wlb';wl.type='button';wl.setAttribute('aria-label','Wishlist');wl.setAttribute('aria-pressed','false');
wl.innerHTML=ic(HEART)+'<span class="bd" id="wc" hidden>0</span>';
r.insertBefore(wl,$('cartb'));
/* cards: hearts + new tag */
var wish={};try{wish=JSON.parse(localStorage.getItem('herde-wish')||'{}')||{}}catch(e){}
var arts=[].slice.call(document.querySelectorAll('.rail article'));
arts.forEach(function(a){
  var sec=a.closest('section'),b=document.createElement('button');
  b.type='button';b.className='hrt';b.setAttribute('aria-label','Save to wishlist');b.innerHTML=ic(HEART,20);
  a.insertBefore(b,a.firstChild);
  if(sec&&sec.id==='new'){var t=document.createElement('span');t.className='tg';t.textContent='New';a.insertBefore(t,a.firstChild)}
  b.addEventListener('click',function(){var n=a.dataset.name;if(wish[n])delete wish[n];else wish[n]=1;try{localStorage.setItem('herde-wish',JSON.stringify(wish))}catch(e){}sync()});
});
/* wishlist heading + empty text */
var first=document.getElementById('new');
var wh=document.createElement('div');wh.className='w head wlh';wh.innerHTML='<h2>My wishlist</h2><button class="va" id="wlx" type="button" style="display:inline-block">Back to shop</button>';
first.parentNode.insertBefore(wh,first);
var wn=document.createElement('p');wn.id='wlnone';wn.className='none';wn.textContent='No saved dresses yet. Tap the heart on a dress to save it.';wn.style.display='none';
first.parentNode.insertBefore(wn,first);
function isWl(){return document.body.classList.contains('wl')}
function sync(){
  var n=0,k;for(k in wish)n++;
  arts.forEach(function(a){var on=!!wish[a.dataset.name],b=a.querySelector('.hrt');a.classList.toggle('wished',on);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  var c=$('wc');c.textContent=n;c.hidden=!n;
  var c2=$('bwc');if(c2){c2.textContent=n;c2.hidden=!n}
  document.querySelectorAll('section.col').forEach(function(s){s.hidden=isWl()&&!s.querySelector('article.wished')});
  wn.style.display=(isWl()&&!n)?'block':'none';
  wl.setAttribute('aria-pressed',isWl());var bw=$('bw');if(bw)bw.setAttribute('aria-pressed',isWl());
}
function setWl(on){document.body.classList.toggle('wl',on);sync();scrollTo(0,0)}
wl.addEventListener('click',function(){setWl(!isWl())});
$('wlx').addEventListener('click',function(){setWl(false)});
/* shop by style circles */
var seen={},list=[];arts.forEach(function(a){if(!seen[a.dataset.name]){seen[a.dataset.name]=1;list.push(a)}});
var shop=document.createElement('section');shop.className='shop';shop.setAttribute('aria-label','Shop by style');
var h='<div class="w"><h2>Shop by style</h2><div class="circ"><button type="button" data-q="" class="on"><span class="cp all">'+ic('<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>',28)+'</span><i>All dresses</i></button>';
list.forEach(function(a){
  var im=a.querySelector('img'),src=(typeof IMG!=='undefined'&&IMG[im.dataset.k])||im.src,nm=a.querySelector('h3').textContent.split(' ');
  h+='<button type="button" data-q="'+nm[0].toLowerCase()+'"><span class="cp"><img alt="" src="'+src+'"></span><i>'+nm.slice(0,2).join(' ')+'</i></button>';
});
shop.innerHTML=h+'</div></div>';
document.querySelector('.mono').after(shop);
shop.addEventListener('click',function(e){
  var b=e.target.closest('button[data-q]');if(!b)return;
  [].forEach.call(shop.querySelectorAll('button'),function(x){x.classList.toggle('on',x===b)});
  q.value=b.dataset.q;q.dispatchEvent(new Event('input',{bubbles:true}));
  if(isWl())setWl(false);
  if(b.dataset.q)document.getElementById('new').scrollIntoView();
});
/* banner tiles */
var tiles=document.createElement('section');tiles.className='tiles';tiles.setAttribute('aria-label','Collections');
var T=[['new','New arrivals','#E9DEC8',0],['occ','Occasion wear','#D5E8CF',3],['her','For her','#F3D9DE',4]],th='<div class="w">';
T.forEach(function(t){
  var a=list[t[3]],im=a&&a.querySelector('img');if(!im)return;
  var src=(typeof IMG!=='undefined'&&IMG[im.dataset.k])||im.src;
  th+='<a class="tile" href="#'+t[0]+'" style="background:'+t[2]+'"><span><b>'+t[1]+'</b><em>Shop now</em></span><img alt="" src="'+src+'"></a>';
});
tiles.innerHTML=th+'</div>';shop.after(tiles);
/* trust strip */
var trust=document.createElement('section');trust.className='trust';
function it(d,a,b){return '<div class="it"><span class="ic">'+ic(d,22)+'</span><div><b>'+a+'</b><span class="t">'+b+'</span></div></div>'}
trust.innerHTML='<div class="w"><div class="g">'
 +it('<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.5"/><circle cx="17" cy="18" r="1.5"/>','Fast delivery','To your door')
 +it('<path d="M4 12a8 8 0 108-8H7M7 1L4 4l3 3"/>','Easy returns','If it does not fit')
 +it('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>','Secure payment','Safe and simple')
 +it('<path d="M4 5h16v11H9l-5 4z"/>','Friendly help','Ask us anything')
 +'</div><p class="smp">Sample text, replace with your real policies</p></div>';
tiles.after(trust);
/* footer columns */
var ft=document.querySelector('footer'),fc=document.createElement('div');fc.className='fcols';
fc.innerHTML='<div><h4>Shop</h4><a href="#new">New arrivals</a><a href="#occ">Occasion wear</a><a href="#her">For her</a></div><div><h4>Help</h4><a href="#contact">Order or ask us</a><a href="#top">Back to top</a></div><div><h4>About</h4><span>Herde Clothing</span><span>Dresses for little girls</span></div>';
ft.insertBefore(fc,ft.firstChild);
/* mobile bottom bar */
var bn=document.createElement('nav');bn.className='bn';bn.setAttribute('aria-label','Quick links');
bn.innerHTML='<a href="#top">'+ic('<path d="M3 11l9-8 9 8M5 10v10h14V10"/>')+'<span>Home</span></a>'
 +'<a href="#new">'+ic('<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>')+'<span>Shop</span></a>'
 +'<button type="button" id="bs">'+ic('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>')+'<span>Search</span></button>'
 +'<button type="button" id="bw" aria-pressed="false">'+ic(HEART)+'<span>Wishlist</span><b class="bd" id="bwc" hidden>0</b></button>'
 +'<button type="button" id="bb">'+ic(BAG)+'<span>Bag</span><b class="bd" id="bc" hidden>0</b></button>';
document.body.appendChild(bn);
$('bs').addEventListener('click',function(){bar.classList.remove('slim');scrollTo({top:0});setTimeout(function(){q.focus()},300)});
$('bw').addEventListener('click',function(){setWl(!isWl())});
$('bb').addEventListener('click',function(){bar.classList.remove('slim');$('cartb').click()});
var cnt=$('count');
function cb(){var v=cnt.textContent.trim();cnt.hidden=(v==='0'||v==='');var c=$('bc');c.textContent=v;c.hidden=cnt.hidden}
new MutationObserver(cb).observe(cnt,{childList:true,characterData:true,subtree:true});cb();
sync();
})();
</script><script>
(function(){
var SEL=".hero2,.mono,.shop,.tiles,.trust,section.col,#contact,footer",KEY="herde-order";
var items=[].slice.call(document.querySelectorAll(SEL));
items.forEach(function(el){
  el.dataset.mv=el.id||el.className.split(" ")[0]||el.tagName.toLowerCase();
  el.classList.add("mv");
  var b=document.createElement("button");b.className="mvg";b.type="button";b.setAttribute("aria-label","Move section");b.setAttribute("data-grip","1");
  b.innerHTML="<i></i><i></i><i></i><i></i><i></i><i></i>";
  el.insertBefore(b,el.firstChild);
});
function blocks(){return items.slice().sort(function(a,b){return a.compareDocumentPosition(b)&2?1:-1})}
function save(){try{localStorage.setItem(KEY,JSON.stringify(blocks().map(function(b){return b.dataset.mv})))}catch(e){}}
try{
  var saved=JSON.parse(localStorage.getItem(KEY)||"null");
  if(Array.isArray(saved)){
    var map={};items.forEach(function(b){map[b.dataset.mv]=b});
    var want=[];saved.forEach(function(id){if(map[id]){want.push(map[id]);delete map[id]}});
    blocks().forEach(function(b){if(map[b.dataset.mv])want.push(b)});
    var cur0=blocks();
    var marks=cur0.map(function(el){var m=document.createComment("");el.parentNode.insertBefore(m,el);return m});
    want.forEach(function(el,i){marks[i].parentNode.insertBefore(el,marks[i].nextSibling)});
    marks.forEach(function(m){m.remove()});
  }
}catch(e){}
function snap(){var m=new Map();blocks().forEach(function(b){m.set(b,b.getBoundingClientRect().top)});return m}
function flip(before,skip){
  blocks().forEach(function(b){
    if(b===skip)return;
    var d=before.get(b)-b.getBoundingClientRect().top;
    if(d&&b.animate)b.animate([{transform:"translateY("+d+"px)"},{transform:"none"}],{duration:240,easing:"ease-out"});
  });
}
var cur=null,grab=0,py=0,raf=0;
function put(desired){
  cur.style.transform="none";
  var natural=cur.getBoundingClientRect().top;
  cur.style.transform="translateY("+(desired-natural)+"px)";
}
function step(){
  if(!cur)return;
  var h=innerHeight;
  if(py<88)scrollBy({top:-Math.min(24,(88-py)/3),behavior:"instant"});
  else if(py>h-88)scrollBy({top:Math.min(24,(py-(h-88))/3),behavior:"instant"});
  var desired=py-grab;
  cur.style.transform="none";
  var center=desired+cur.offsetHeight/2,list=blocks(),i=list.indexOf(cur),prev=list[i-1],next=list[i+1],s;
  if(prev){var r=prev.getBoundingClientRect();if(center<r.top+r.height/2){s=snap();prev.parentNode.insertBefore(cur,prev);flip(s,cur)}}
  if(!s&&next){var r2=next.getBoundingClientRect();if(center>r2.top+r2.height/2){s=snap();next.parentNode.insertBefore(next,cur);flip(s,cur)}}
  put(desired);
  raf=requestAnimationFrame(step);
}
function end(){
  if(!cur)return;
  var el=cur;cur=null;cancelAnimationFrame(raf);
  var from=el.getBoundingClientRect().top;
  el.style.transform="none";
  var to=el.getBoundingClientRect().top;
  el.classList.remove("mvd");
  if(el.animate)el.animate([{transform:"translateY("+(from-to)+"px)"},{transform:"none"}],{duration:220,easing:"ease-out"});
  save();
}
document.addEventListener("pointerdown",function(e){
  var g=e.target.closest&&e.target.closest("[data-grip]");if(!g)return;
  e.preventDefault();
  cur=g.parentNode;
  try{g.setPointerCapture(e.pointerId)}catch(x){}
  grab=e.clientY-cur.getBoundingClientRect().top;py=e.clientY;
  cur.classList.add("mvd");
  step();
});
document.addEventListener("pointermove",function(e){if(cur)py=e.clientY});
document.addEventListener("pointerup",end);
document.addEventListener("pointercancel",end);
document.addEventListener("keydown",function(e){
  var g=e.target.closest&&e.target.closest("[data-grip]");if(!g)return;
  var b=g.parentNode,list=blocks(),i=list.indexOf(b),s;
  if(e.key==="ArrowUp"&&list[i-1]){e.preventDefault();s=snap();list[i-1].parentNode.insertBefore(b,list[i-1]);flip(s);save();g.focus()}
  if(e.key==="ArrowDown"&&list[i+1]){e.preventDefault();s=snap();list[i+1].parentNode.insertBefore(list[i+1],b);flip(s);save();g.focus()}
});
})();
</script><script>
function playLogo(d){
  document.querySelectorAll('.bar .lg,.sig').forEach(function(el){
    el.classList.remove('rv');void el.offsetWidth;
    if(d)el.style.animationDelay='0s';else el.style.animationDelay='';
    el.classList.add('rv');
  });
}
document.querySelector('.bar .lg').addEventListener('click',function(){playLogo(1)});
document.querySelector('.sig').addEventListener('click',function(){playLogo(1)});
if(matchMedia('(prefers-reduced-motion:reduce)').matches)playLogo(1);
</script><script>
(function(){
var m=document.querySelector('.mono');if(!m)return;
var kids=[].slice.call(m.children).filter(function(k){return !k.classList.contains('mvg')});
var first=m.querySelector('img');
if(first)m.style.setProperty('--sym','url("'+first.src+'")');
var trk=document.createElement('div');trk.className='trk';
var r1=document.createElement('div');r1.className='rw';
kids.forEach(function(k){
  if(k.tagName==='IMG'){var s=document.createElement('span');s.className='sym';r1.appendChild(s);k.remove()}
  else r1.appendChild(k);
});
for(var i=0;i<6;i++)trk.appendChild(r1.cloneNode(true));
m.appendChild(trk);
})();
</script><script>
(function(){
var m=document.getElementById('menu'),b=document.getElementById('menub');if(!m||!b)return;
document.body.appendChild(m);
var col=document.querySelector('.tiles');if(col&&!col.id)col.id='collections';
var keys=['ivory-floral-party-dress','lilac-floral-tulle-dress','burgundy-embroidered-tulle-dress','blush-pink-bow-dress','sage-green-bow-dress'];
var vis=m.querySelector('.mv-vis'),links=[].slice.call(m.querySelectorAll('.mv-list a')),imgs=[];
keys.forEach(function(k){var i=document.createElement('img');i.alt='';i.src=IMG[k];vis.appendChild(i);imgs.push(i)});
m.querySelector('.mv-promo img').src=IMG['blush-pink-bow-dress'];
var lw=document.querySelector('.lgw');if(lw)m.querySelector('.mv-logo').src=lw.src;
function act(n){imgs.forEach(function(im,j){im.classList.toggle('on',j===n)});links.forEach(function(a,j){a.classList.toggle('act',j===n)})}
links.forEach(function(a,n){a.addEventListener('mouseenter',function(){act(n)});a.addEventListener('focus',function(){act(n)});a.addEventListener('touchstart',function(){act(n)},{passive:true})});
var was=false;
function sync(){
 var o=m.classList.contains('open');
 b.setAttribute('aria-expanded',o?'true':'false');m.setAttribute('aria-hidden',o?'false':'true');
 document.documentElement.style.overflow=o?'hidden':'';document.body.style.overflow=o?'hidden':'';
 if(o&&!was){var r=b.getBoundingClientRect();m.style.setProperty('--ox',(r.left+r.width/2)+'px');m.style.setProperty('--oy',(r.top+r.height/2)+'px');act(0);setTimeout(function(){m.querySelector('.mv-x').focus()},120)}
 if(!o&&was&&m.contains(document.activeElement))b.focus();
 was=o}
new MutationObserver(sync).observe(m,{attributes:true,attributeFilter:['class']});
function close(){m.classList.remove('open')}
m.querySelector('.mv-x').addEventListener('click',close);
m.addEventListener('click',function(e){if(!e.target.closest('a,button,.mv-list'))close()});
document.addEventListener('keydown',function(e){
 if(!m.classList.contains('open'))return;
 if(e.key==='Escape'){e.preventDefault();close();return}
 if(e.key==='Tab'){var f=[].slice.call(m.querySelectorAll('a,button')).filter(function(x){return x.offsetParent!==null});if(!f.length)return;var a=f[0],z=f[f.length-1];
  if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
});
})();
</script>
<script>
(function(){
var t=document.querySelectorAll('.col .head,.col .rail,.shop .w,.tiles .w,.trust .w,#contact .w,.fcols');
if(!('IntersectionObserver' in window)){return}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
t.forEach(function(x){x.classList.add('rvl');io.observe(x)});
})();
</script>
</body></html>'''
for k,v in {'__C__':C,'__G__':G,'__LOGO__':logo,'__SYM__':'data:image/png;base64,'+open('symbol.b64').read(),'__SECS__':secs,'__TILES__':tiles,'__IMG__':json.dumps(IMG),'__LOGOLINE__':'data:image/png;base64,'+base64.b64encode(open('logo-line.png','rb').read()).decode(),'__WORD__':'data:image/svg+xml;base64,'+base64.b64encode(open('herde-logo-top.svg','rb').read()).decode()}.items(): html=html.replace(k,v)
open('index.html','w').write(html)
