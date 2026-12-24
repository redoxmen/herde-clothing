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
IMG={k:"data:image/jpeg;base64,"+base64.b64encode(open(f"/home/claude/photos/{k}.jpg","rb").read()).decode() for _,_,k in D}
def rail(ids,k): return '<div class="rail" tabindex="0">'+"".join(card(*D[j]) for j in ids)+'</div>'
cols=[("new","New arrivals",[0,1,2,3,4,5,6,7]),("occ","Occasion wear",[0,1,2,3]),("her","For her",[4,5,6,7])]
secs="".join(f'<section id="{i}" class="col"><div class="w head"><h2>{t}</h2><button class="va" aria-expanded="false">View all</button></div>{rail(ids,n)}</section>' for n,(i,t,ids) in enumerate(cols))
tiles="".join(f'<a href="#{h}" style="background:{p},#{c}"><b>{n}</b></a>' for n,h,c,p in [("New arrivals","new","F3D9D3","radial-gradient(circle,#B5484F 5px,transparent 6px) 0 0/30px 30px"),("Occasion wear","occ","CFE0C6","repeating-linear-gradient(90deg,#2F7A4555 0 12px,transparent 12px 24px),repeating-linear-gradient(0deg,#2F7A4555 0 12px,transparent 12px 24px)"),("For her","her","F2D48A","radial-gradient(circle,#FFF8E6 4px,transparent 5px) 0 0/24px 24px")])
html='''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#00450E"><link rel="icon" href="__SYM__">
<title>Herde Clothing demo</title>
<meta name="claude:search" content="A luxury demo shop home page for Herde Clothing in deep green, ivory and antique gold. A top bar has menu, logo, search and cart. Dress photos sit in three collections with sizes, an order list, delivery and contact sections still to be filled in.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Jost:wght@400;500&display=swap">
<style>:root{--green:#00450E;--green-deep:#00300A;--green-lift:#0B5A19;--ivory:#EEF5E8;--sage:#C9DCC0;--gold:#B08D3C;--gold-l:#C9A24D;--s1:8px;--s2:16px;--s3:24px;--s4:32px;--s5:48px;--s6:64px}

*{box-sizing:border-box;margin:0}html{scroll-behavior:smooth}body{background:var(--ivory);color:var(--green);font:17px/1.6 Jost,system-ui,-apple-system,"Segoe UI",sans-serif;overflow-x:hidden;-webkit-font-smoothing:antialiased}
h2,h3{font-family:"Cormorant Garamond",Georgia,serif;font-weight:500;line-height:1.1}h2{font-size:clamp(2.3rem,8vw,3.4rem);margin-bottom:10px}a{color:inherit}
:focus-visible{outline:2px solid;outline-offset:3px}.w{max-width:1100px;margin:auto;padding:0 22px}
button,select{font:inherit;color:var(--green);min-height:48px}select{background:var(--ivory);border:1px solid;border-radius:8px;padding:0 10px;margin:6px 0}
button{background:var(--green);color:var(--ivory);border:0;border-radius:40px;padding:0 24px;cursor:pointer;transition:transform .15s,filter .15s}button:hover{filter:brightness(1.15)}button:active{transform:scale(.97)}
.bar{position:sticky;top:0;z-index:9;background:color-mix(in srgb,var(--green) 90%,transparent);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:var(--ivory)}
.bar .in{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;max-width:1100px;margin:auto;padding:4px 10px}
.bar button{background:none;color:var(--ivory);border-radius:12px;padding:0 12px;min-width:48px;display:inline-flex;align-items:center;justify-content:center;gap:6px}
.bar .r{justify-self:end;display:flex}.bar .lg{background:#1F6F33;border-radius:40px;padding:4px 18px;display:block}.bar img{height:44px;display:block;translate:0 3px}
#count{background:var(--ivory);color:var(--green);border-radius:20px;font-size:.8rem;min-width:22px;padding:0 6px;line-height:22px;text-align:center}
#copy{background:var(--ivory);color:var(--green)}.panel{max-height:75vh;overflow:auto;display:none;max-width:1100px;margin:auto;padding:6px 22px 16px}.panel.open{display:block}.panel a{display:block;padding:12px 0;text-decoration:none;font-size:1.2rem;border-top:1px solid color-mix(in srgb,var(--ivory) 20%,transparent)}
.panel .x{}.panel input{width:100%;min-height:48px;border-radius:12px;border:0;padding:0 16px;font:inherit;color:var(--green);background:var(--ivory)}
.scal{height:18px;background:radial-gradient(circle at 18px 0,var(--green) 17px,transparent 18px) 0 0/36px 18px repeat-x}
.intro{padding:36px 22px 8px}.intro p{max-width:34ch}
.col{padding:28px 0 12px}#new .rail article{flex-basis:min(84%,380px)}.how{max-width:60ch}.rail{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding:0 max(0px,calc(50% - 540px));margin-top:14px;position:relative}
.rail article{flex:0 0 min(76%,320px);scroll-snap-align:center;text-align:center;padding:0 14px 20px;position:relative}
.rail article::before{content:"";position:absolute;left:0;right:0;top:0;height:14px;border-bottom:1.5px solid;border-radius:0 0 50% 50%}
.rail .ph{width:100%;display:block;margin-top:9px;background:#fff8;border-radius:200px 200px 16px 16px;padding:0 14px 14px;box-shadow:0 1px 2px color-mix(in srgb,var(--green) 20%,transparent),0 2px 6px 2px color-mix(in srgb,var(--green) 10%,transparent)}
.rail h3{font-size:1.95rem;margin-top:8px}.head{display:flex;justify-content:space-between;align-items:center;gap:12px}.head h2{margin:0}.va{background:none;color:var(--green);border:1px solid;padding:0 20px}.rail.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:18px 0;overflow:visible}.rail.grid article{flex:none}.none{padding:0 22px;display:none}
#order ul{padding:0;margin:14px 0}#order li{display:flex;min-height:48px;justify-content:space-between;align-items:center;border-bottom:1px solid;list-style:none;gap:12px}
#order li button{background:none;color:var(--ivory);text-decoration:underline;padding:0}
.tiles{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-top:14px}.tiles a{aspect-ratio:3/4;border-radius:24px;display:flex;align-items:end;justify-content:center;padding-bottom:12px;text-decoration:none}.tiles b{background:var(--ivory);padding:4px 10px;border-radius:30px;font:500 .95rem "Cormorant Garamond",Georgia,serif;text-align:center}
details{border-top:1px solid;padding:10px 0}summary{min-height:44px;cursor:pointer;font:1.5rem "Cormorant Garamond",Georgia,serif}
.pk{padding:48px 0}.pk p,details p{max-width:60ch}#contact{background:var(--sage);padding:48px 0}#contact p{font:2rem/1.5 "Cormorant Garamond",Georgia,serif}footer{text-align:center;padding:22px}
.intro{position:fixed;inset:0;z-index:99;background:var(--ivory);display:grid;place-items:center;}.intro.done{animation:ifade .4s ease .3s forwards}
.intro .disc{width:min(260px,66vw);aspect-ratio:1;border-radius:50%;background:var(--green);display:grid;place-items:center;position:relative;animation:pop .8s cubic-bezier(.2,.8,.2,1) both}.intro.done .disc{animation:away .5s ease-in forwards}
.intro img{width:46%;translate:8% 5%;opacity:0;animation:fin .6s ease .5s forwards}
.intro svg{position:absolute;inset:-14px;width:calc(100% + 28px);height:calc(100% + 28px);transform:rotate(-90deg)}
.intro circle{fill:none;stroke:var(--green);stroke-width:1;stroke-dasharray:90 224;stroke-linecap:round;transform-origin:50% 50%;animation:spin 1.2s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
@keyframes pop{from{transform:scale(.2);opacity:0}to{transform:scale(1);opacity:1}}
@keyframes fin{to{opacity:1}}@keyframes draw{to{stroke-dashoffset:0}}
@keyframes away{to{transform:scale(.1);opacity:0}}@keyframes ifade{to{opacity:0;visibility:hidden}}
.mini{position:absolute;inset:0;display:grid;place-items:center;background:color-mix(in srgb,var(--ivory) 80%,transparent);z-index:2}.mini .disc{width:72px;aspect-ratio:1;border-radius:50%;background:var(--green);display:grid;place-items:center;position:relative}.mini img{width:46%;translate:8% 5%}.mini svg{position:absolute;inset:-6px;width:calc(100% + 12px);height:calc(100% + 12px);transform:rotate(-90deg)}.rail .mini svg{background:none;padding:0;margin:0;box-shadow:none;border-radius:0}.mini circle{fill:none;stroke:var(--green);stroke-width:1.5;stroke-dasharray:90 224;stroke-linecap:round;transform-origin:50% 50%;animation:spin 1.2s linear infinite}

/* luxury layer: deep green, ivory, antique gold; square corners, hairlines, no shadows or gradients */
:root{--gl:var(--gold-l);--d:var(--green-deep)}
.gl{height:7px;border-top:1px solid var(--gl);border-bottom:1px solid var(--gl);margin:0 0 0;background:var(--ivory)}
.bar{box-shadow:0 1px 0 var(--gl)}
h2{font-size:clamp(2.3rem,9vw,4rem);font-weight:500;letter-spacing:.005em}
button,select{border-radius:0}button{letter-spacing:.06em;font-weight:500}button:hover{filter:none;background:var(--d)}
select{border:1px solid var(--gold);padding:0 12px}.bar button{border-radius:0}#count{border-radius:0}.panel input{border-radius:0}
.bar .lg{border-radius:40px}
.col{padding:48px 0 4px}.head{border-bottom:1px solid var(--gold);padding-bottom:16px}
.va{white-space:nowrap;border:1px solid var(--gold);background:none;color:var(--green);padding:0 22px}.va:hover{background:var(--green);color:var(--ivory)}
.rail{margin-top:30px;gap:6px}
.rail article{padding:0 16px 18px}
.rail article::before{border-bottom:1.5px solid var(--gl);height:16px}
.rail .ph{background:var(--d);border:1px solid var(--gold);border-radius:240px 240px 0 0;box-shadow:inset 0 0 0 7px var(--d),inset 0 0 0 8px color-mix(in srgb,var(--gold) 60%,transparent);padding:22px 24px 18px;margin-top:12px}
.rail h3{font-size:2.15rem;margin-top:16px;letter-spacing:.01em}
.rail article p{letter-spacing:.08em;font-size:.98rem;margin:2px 0 10px}
.rail label{font-size:.9rem;letter-spacing:.04em}
#occ{background:var(--d);color:var(--ivory);margin-top:32px;padding-bottom:40px}
#occ .head{border-bottom-color:var(--gl)}#occ .va{color:var(--ivory);border-color:var(--gl)}#occ .va:hover{background:var(--ivory);color:var(--green)}
#occ select{background:var(--d);color:var(--ivory);border-color:var(--gl)}#occ label{color:var(--ivory)}
#occ .add{background:var(--ivory);color:var(--green)}#occ .add:hover{background:#fff}
#occ .rail .ph{background:var(--green);box-shadow:inset 0 0 0 7px var(--green),inset 0 0 0 8px color-mix(in srgb,var(--gold-l) 60%,transparent);border-color:var(--gl)}
.orn{display:block;width:min(360px,70%);margin:56px auto 0;color:var(--gold)}
#contact{background:var(--d);color:var(--ivory);padding:64px 0 56px;border-top:1px solid var(--gl)}#contact h2{color:var(--ivory)}#contact p{color:var(--ivory);letter-spacing:.02em}
footer{background:var(--d);color:color-mix(in srgb,var(--ivory) 80%,transparent);font-size:.9rem;letter-spacing:.06em;padding:18px;border-top:1px solid color-mix(in srgb,var(--gold-l) 33%,transparent)}

/* sport-site layout: full-screen hero, tight product grids */
.hero2{position:relative;background:var(--d);color:var(--ivory);min-height:min(86vh,720px);overflow:hidden;display:flex;align-items:flex-end;padding:0 0 56px}
.hero2 .w{position:relative;z-index:2;width:100%}
.hero2 h1{font:500 clamp(4.2rem,21vw,10.5rem)/.88 "Cormorant Garamond",Georgia,serif;letter-spacing:-.01em;margin-bottom:28px}
.cta{display:inline-flex;align-items:center;min-height:52px;padding:0 34px;background:var(--ivory);color:var(--green);text-decoration:none;font-weight:500;letter-spacing:.08em}
.cta:hover{background:#fff}
.hd{position:absolute;right:-14%;top:2%;width:96%;max-width:640px;z-index:1;opacity:.96}
.hthread{position:absolute;left:0;right:0;top:36%;width:100%;height:120px;z-index:1;pointer-events:none}
.cats{display:flex;gap:0;padding:0;border-bottom:1px solid var(--gold);overflow-x:auto;scrollbar-width:none}
.cats a{flex:1 0 auto;padding:0 26px;min-height:60px;display:flex;align-items:center;text-decoration:none;font:500 1.5rem "Cormorant Garamond",Georgia,serif;white-space:nowrap}
.cats a+a{border-left:1px solid var(--gold)}.cats a:hover{background:var(--green);color:var(--ivory)}
.rail{display:grid!important;grid-template-columns:1fr 1fr;gap:34px 4px;overflow:visible!important;padding:0 4px!important;margin-top:28px}
.rail article{flex:none!important;text-align:left;padding:0 0 4px!important}.rail article::before{display:none}
.rail:not(.grid) article:nth-child(n+5){display:none}
.rail .ph{padding:14px 12px 12px!important;border-radius:200px 200px 0 0!important;margin-top:0!important}
.rail h3{font-size:1.55rem!important;padding:0 10px;margin-top:12px!important;line-height:1.05}
.rail article p{padding:0 10px;margin:4px 0 10px!important}
.rail label{display:block;padding:0 10px}.rail label select{width:100%;margin:0 0 8px}
.rail article>br{display:none}.rail .add{width:calc(100% - 20px);margin:0 10px}
@media(min-width:760px){.rail{grid-template-columns:repeat(4,1fr);gap:48px 10px}.hero2 h1{font-size:clamp(7rem,13vw,12rem)}.hd{right:2%;top:-2%;width:46%}.rail h3{font-size:1.8rem!important}}

/* dress-first hero */
.hero2{display:block;padding:20px 0 40px;min-height:0}
.hero2 .w{display:flex;flex-direction:column;align-items:flex-start}
.hero2 h1{font-size:clamp(3.6rem,17vw,8rem);margin-bottom:0;position:relative;z-index:3}
.hero2 .stage{position:relative;width:100%;max-width:520px;margin:-6px auto 18px;aspect-ratio:1/1.12}
.hero2 .stage::before{content:"";position:absolute;left:8%;right:8%;top:14%;bottom:2%;border-radius:50%;background:var(--green-lift);border:1px solid var(--gold)}
.hero2 .stage::after{content:"";position:absolute;left:3%;right:3%;top:9%;bottom:-3%;border-radius:50%;border:1px solid rgba(201,162,77,.45)}
.hero2 .hd{position:absolute;inset:0;width:100%;height:100%;max-width:none;right:auto;top:auto;transform-origin:50% 2%;animation:sway 6s ease-in-out infinite}
@keyframes sway{0%,100%{transform:rotate(-1.6deg)}50%{transform:rotate(1.6deg)}}
.hero2 .hthread{top:auto;bottom:90px}
.hero2 .cta{align-self:stretch;justify-content:center}
.rail .ph{width:100%;display:block;aspect-ratio:3/4;object-fit:cover;transition:transform .5s}.rail article:hover .ph{transform:scale(1.03)}
@media(min-width:760px){.hero2 .w{flex-direction:row;align-items:center;justify-content:space-between;gap:40px}.hero2 .stage{margin:0;max-width:560px}.hero2 .cta{align-self:flex-start}.hero2 .col{flex:1}}
@media(prefers-reduced-motion:reduce){.hero2 .hd{animation:none}}

/* brand layer: symbol monogram pattern, name band, signature footer */
:root{--sym:url(__SYM__)}
.hero2::before,#contact::before,.col:nth-of-type(even)::before{content:"";position:absolute;inset:0;background:var(--sym) 0 0/46px auto repeat;opacity:.06;pointer-events:none;z-index:0}
#contact{position:relative;overflow:hidden}#contact .w{position:relative;z-index:1}
.col:nth-of-type(even){position:relative}.col:nth-of-type(even)>*{position:relative;z-index:1}
.mono{background:var(--sage);color:var(--green);border-block:1px solid var(--gold);overflow:hidden;white-space:nowrap;padding:14px 0;display:flex;align-items:center;gap:26px;justify-content:center}
.mono img{height:34px;width:auto;filter:invert(1) brightness(.25) sepia(1) hue-rotate(60deg) saturate(3)}
.mono b{font:500 1.7rem "Cormorant Garamond",Georgia,serif;letter-spacing:.04em}
.sig{display:block;margin:0 auto 26px;height:86px;width:auto}
.hang{position:absolute;left:50%;bottom:10px;width:20px;height:auto;translate:-50% 0;opacity:.9}

/* brand details: scroll-away bar that leaves the logo, staggered grid, branded selection */
::selection{background:var(--gold-l);color:var(--green-deep)}
html{scrollbar-color:var(--gold-l) var(--green-deep);scrollbar-width:thin}
.bar .in>div{transition:opacity .3s}
.bar.slim .in>div{opacity:0;pointer-events:none}
.bar{transition:transform .35s}
.bar.slim{transform:translateY(-8px)}
.bar.slim .in>*:nth-child(2){pointer-events:auto}
.rail article:nth-child(even){margin-top:44px}
@media(min-width:760px){.rail article:nth-child(even){margin-top:64px}}
.rail.grid article:nth-child(even){margin-top:44px}

/* logo: large and free at the top, folds into the pill once you scroll */
.bar .lg,.bar img,.bar{transition:all .35s ease}
.bar:not(.sc){background:var(--d);box-shadow:none}
.bar:not(.sc) .lg{background:transparent;padding:2px 0}
.bar:not(.sc) img{height:74px;translate:0 0}.bar:not(.sc) .in{padding-top:12px}

/* hero dress carousel: dresses swing in and out on the hanger */
.hero2 .stage{touch-action:pan-y;cursor:grab}
.hero2 .hd{stroke-width:1.1}
.hero2 .hd.in{animation:swingIn 1.5s cubic-bezier(.2,.7,.3,1) both,sway 6s ease-in-out 1.5s infinite}
.hero2 .hd.out{animation:swingOut .5s ease-in both;pointer-events:none}
.hero2 .hd.l{--dir:-1}.hero2 .hd.r{--dir:1}
@keyframes swingIn{0%{transform:rotate(calc(var(--dir,1)*-28deg));opacity:0}25%{opacity:1}55%{transform:rotate(calc(var(--dir,1)*10deg))}78%{transform:rotate(calc(var(--dir,1)*-4deg))}100%{transform:rotate(0)}}
@keyframes swingOut{0%{transform:rotate(0);opacity:1}100%{transform:rotate(calc(var(--dir,1)*26deg));opacity:0}}
.cap{display:flex;align-items:baseline;justify-content:space-between;gap:16px;width:100%;max-width:520px;margin:0 auto 16px}
.cap b{font:500 1.9rem/1 "Cormorant Garamond",Georgia,serif}.cap span{font-weight:500;letter-spacing:.04em}
.dots{display:flex;gap:8px;justify-content:center;margin:0 auto 24px}
.dots button{width:10px;height:10px;min-width:0;min-height:0;flex:none;padding:0;border-radius:50%;border:1px solid var(--gold-l);background:transparent;cursor:pointer}
.dots button.on{background:var(--gold-l)}
@media(min-width:760px){.cap,.dots{margin-left:0}.hero2 .stage+*{}}
@media(prefers-reduced-motion:reduce){.hero2 .hd.in,.hero2 .hd.out{animation:none}}

/* photo hero: framed photo hangs from a gold hanger and swings */
.hero2 .stage{aspect-ratio:1/1.2;max-width:380px}
.hero2 .stage::before{display:none}
.hero2 .stage::after{display:none}
.hero2 .hd{position:absolute;left:11%;right:11%;top:0;width:auto;height:auto;inset:auto;left:11%;right:11%;top:0;z-index:2;transform-origin:50% 0;stroke-width:1}
.hero2 .hd svg{display:block;width:44%;height:auto;margin:0 auto -1px}
.hero2 .hd img{display:block;width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:999px 999px 0 0;border:1px solid var(--gold-l);padding:10px;background:var(--green-deep)}

/* tiles show the whole photo: plain frame, no arch crop */
.rail .ph{border-radius:0!important;padding:8px!important;height:auto;aspect-ratio:376/509;object-fit:contain}
#occ .rail .ph{background:var(--green)}
@media(prefers-reduced-motion:reduce){.intro{display:none}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}html{scroll-behavior:auto}}
</style></head><body>
<div class="intro" id="intro" aria-hidden="true"><div class="disc"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="49.5" pathLength="314"/></svg><img id="il" alt="" src="__SYM__"></div></div>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<pattern id="pearl" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#0A5A1C"/><circle cx="4" cy="4" r="1.7" fill="#EEF5E8"/><circle cx="12" cy="12" r="1.7" fill="#EEF5E8"/></pattern>
<pattern id="tart" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#00450E"/><path d="M4 0v18M13 0v18M0 4h18M0 13h18" stroke="#C9A24D" stroke-width=".8" opacity=".75"/><path d="M9 0v18M0 9h18" stroke="#EEF5E8" stroke-width=".5" opacity=".5"/></pattern>
<pattern id="sprig" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#0A4F18"/><path d="M10 3l2 3-2 3-2-3zM0 13l2 3-2 3-2-3zM20 13l2 3-2 3-2-3z" fill="#C9A24D"/></pattern>
<pattern id="strp" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#00450E"/><rect width="1" height="10" fill="#EEF5E8" opacity=".7"/></pattern>
<pattern id="champ" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#EADFC0"/><circle cx="7" cy="7" r="1.3" fill="#B08D3C"/></pattern></defs></svg>
<header class="bar"><div class="in"><div><button id="menub" aria-expanded="false" aria-label="Menu"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div><a href="#top" class="lg" aria-label="Herde Clothing home"><img src="__LOGO__" alt="Herde Clothing"></a>
<div class="r"><button id="searchb" aria-expanded="false" aria-label="Search"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></button><button id="cartb" aria-label="My order"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 016 0v2"/></svg><span id="count">0</span></button></div></div>
<nav class="panel" id="menu"><a href="#order" id="mo">My order</a><a href="#new">New arrivals</a><a href="#occ">Occasion wear</a><a href="#her">For her</a><a href="#contact">Contact</a></nav>
<div class="panel" id="sp"><input id="q" type="search" placeholder="Search" aria-label="Search dresses"></div><div class="panel" id="order" aria-live="polite"><h2 style="font-size:1.8rem">My order</h2><ul id="list"></ul><p id="total">Your bag is empty.</p><button id="copy" hidden>Copy my order</button></div></header>
<div class="gl" id="top"></div>
<section class="hero2"><div class="w"><div class="col"><h1>Festive<br>collection</h1></div><div class="stage"></div><a class="cta" href="#new">Shop now</a></div><svg class="hthread" viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 90C140 120 220 20 330 52S500 110 600 30" fill="none" stroke="#C9A24D" stroke-width="1.4" vector-effect="non-scaling-stroke"/></svg></section>
<div class="mono" aria-hidden="true"><img src="__SYM__" alt=""><b>Herde Clothing</b><img src="__SYM__" alt=""><b>Herde Clothing</b><img src="__SYM__" alt=""><b>Herde Clothing</b><img src="__SYM__" alt=""><b>Herde Clothing</b></div>
<nav class="cats w" aria-label="Collections"><a href="#new">New arrivals</a><a href="#occ">Occasion wear</a><a href="#her">For her</a></nav>
<p class="none" id="nf">No dress found.</p>
__SECS__
<svg class="orn" viewBox="0 0 600 60" aria-hidden="true"><path d="M0 34C120 34 190 30 270 24C330 18 345 56 315 57C285 58 290 24 350 14C410 4 470 34 600 30" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>
<section id="contact"><div class="w"><h2>Order or ask us</h2><p>WhatsApp: your number<br>Instagram: your page name</p></div></section>
<footer><img class="sig" src="__LOGO__" alt="Herde Clothing"><br>Demo design.</footer>
<script>
const $=i=>document.getElementById(i),items=[];
const I=$('intro'),t0=performance.now(),SYM=$('il').src;let gone=0;
function leave(){if(gone)return;gone=1;I.classList.add('done');setTimeout(()=>I.remove(),900)}
I.onclick=leave;setTimeout(leave,7000);
addEventListener('load',()=>setTimeout(leave,Math.max(0,1600-(performance.now()-t0))));

const IMG=__IMG__;document.querySelectorAll('img[data-k]').forEach(i=>{i.src=IMG[i.dataset.k]});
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
</script></body></html>'''
for k,v in {'__C__':C,'__G__':G,'__LOGO__':logo,'__SYM__':'data:image/png;base64,'+open('symbol.b64').read(),'__SECS__':secs,'__TILES__':tiles,'__IMG__':json.dumps(IMG)}.items(): html=html.replace(k,v)
open('index.html','w').write(html)
