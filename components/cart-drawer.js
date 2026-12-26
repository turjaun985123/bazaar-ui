/* bz-cart-drawer: modal cart review; host owns open + integer-poisha figures; parcel subtotals host-supplied, never pooled/derived. variant: loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay; absent/unknown = default design. Slotted line items keep their own design. */
/* bz-num v1: numerals/locale pattern, copy verbatim, hash-checked. */
const BZ_BENG = "০১২৩৪৫৬৭৮৯";
const bzDig = (s, sys) => sys === "beng"
  ? String(s).replace(/[0-9]/g, (d) => BZ_BENG[d]) : String(s);
const bzGroup = (s) => {
  s = String(s);
  if (s.length <= 3) return s;
  const tail = s.slice(-3);
  let head = s.slice(0, -3), out = "";
  while (head.length > 2) { out = "," + head.slice(-2) + out; head = head.slice(0, -2); }
  return head + out + "," + tail;
};
const bzMoney = (poisha, sys, colDecimals) => {
  const taka = Math.floor(poisha / 100), rest = poisha % 100;
  let s = bzGroup(taka);
  if (rest !== 0 || colDecimals) s += "." + String(rest).padStart(2, "0");
  return bzDig(s, sys);
};
const bzCount = (n, sys) => bzDig(bzGroup(n), sys);
const bzPct = (reference, amount) =>
  Math.min(99, Number((BigInt(reference) - BigInt(amount)) * 100n / BigInt(reference)));
const bzFold = (s) => String(s).replace(/[\u09E6-\u09EF\u0660-\u0669\u06F0-\u06F9\uFF10-\uFF19]/g, (c) => {
  const n = c.codePointAt(0);
  const base = n >= 0x9E6 && n <= 0x9EF ? 0x9E6
    : n >= 0x660 && n <= 0x669 ? 0x660
    : n >= 0x6F0 && n <= 0x6F9 ? 0x6F0 : 0xFF10;
  return String(n - base);
});
const bzLocale = (el) => {
  const norm = (v) => {
    if (!v) return null;
    const p = String(v).trim().toLowerCase().split(/[-_]/)[0];
    return p === "bn" ? "bn" : p === "en" ? "en" : null;
  };
  return norm(el.getAttribute("locale"))
    || norm(el.closest("[lang]")?.getAttribute("lang"))
    || norm(document.documentElement.getAttribute("lang"))
    || "en";
};
const bzSys = (el, cls, locale) => {
  if (cls === "C") return "latn";
  const n = el.getAttribute("numerals");
  if (n === "latn" || n === "beng") return n;
  return cls === "P" && locale === "bn" ? "beng" : "latn";
};
/* /bz-num v1 */
/* bz.overlay-stack.v1: canonical overlay registry, copy verbatim. */
const bzStack=()=>{const k=Symbol.for("bz.overlay-stack.v1");
 return globalThis[k]??={entries:[],subscribers:new Set(),lock:null}};
const bzNotify=s=>{for(const f of[...s.subscribers])f()};
const bzRegister=e=>{const s=bzStack(),d=document.documentElement,b=document.body;
 if(!s.entries.length){s.lock=[d.style.overflow,b.style.overflow,b.style.paddingInlineEnd];
  const w=innerWidth-d.clientWidth;d.style.overflow=b.style.overflow="hidden";
  if(w>0)b.style.paddingInlineEnd=w+"px"}
 s.entries.push(e);bzNotify(s)};
const bzRemove=id=>{const s=bzStack(),i=s.entries.findIndex(e=>e.id===id);
 if(i<0)return;s.entries.splice(i,1);
 if(!s.entries.length&&s.lock){document.documentElement.style.overflow=s.lock[0];
  document.body.style.overflow=s.lock[1];document.body.style.paddingInlineEnd=s.lock[2];
  s.lock=null}bzNotify(s)};
/* /bz.overlay-stack.v1 */
const ICONS={close:'<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
truck:'<path d="M3.4 6h10.8v9.8H3.4Z"/><path d="M14.2 9.8h3.2l3.2 3.6v2.4h-6.4"/><circle cx="7.4" cy="18.4" r="1.5" fill="currentColor" stroke="none"/><circle cx="17" cy="18.4" r="1.5" fill="currentColor" stroke="none"/>',
"warning-triangle":'<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
"error-cross":'<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
"spinner-arc":'<path d="M12 4.4A7.6 7.6 0 1 1 4.4 12"/>'};
const SCENE={"empty-cart":'<path d="M28 102V58c0-20 14-30 32-44 18 14 32 24 32 44v44Z" fill="var(--bz-primary-soft,#DCEEE9)" stroke="none"/><rect x="50" y="24" width="20" height="16" rx="3" fill="none" stroke="var(--bz-border-strong,#776F5C)" stroke-width="2.4" stroke-dasharray="6 5"/><path d="M34 44h6l4 26a6 6 0 0 0 6 5h22a6 6 0 0 0 6-5l4-18H44" fill="none" stroke="var(--bz-primary,#09555B)" stroke-width="3.2"/><path class="bz-scene-detail" d="M54 52v16M66 52v16" fill="none" stroke="var(--bz-text-muted,#4C5A50)" stroke-width="2.4"/><circle cx="51" cy="86" r="4" fill="var(--bz-primary,#09555B)" stroke="none"/><circle cx="71" cy="86" r="4" fill="var(--bz-primary,#09555B)" stroke="none"/><path class="bz-scene-detail" d="M24 108q9-5 18 0t18 0 18 0 18 0" fill="none" stroke="var(--bz-text-muted,#4C5A50)" stroke-width="2.4"/>'};
/* bz-strings:begin */
const STRINGS={en:{
"label-heading":"Your cart","label-heading-count-one":"Your cart · {count} item",
"label-heading-count-other":"Your cart · {count} items","label-close":"Close cart",
"label-checkout":"Checkout","label-checkout-total":"Checkout · Total {amount}",
"label-checkout-subtotal":"Checkout · Subtotal {amount}","label-continue":"Continue shopping",
"label-empty-heading":"Your cart is empty","label-empty-first":"Items you add will appear here.",
"label-empty-cleared":"You removed everything.","label-empty-wishlist":"Your saved items are still in your wishlist.",
"label-subtotal":"Subtotal","label-subtotal-before":"Subtotal (before delivery)",
"label-subtotal-after":"Subtotal after item discounts","label-savings":"Total savings on items",
"label-delivery":"Delivery","label-delivery-parcels":"Delivery ({count} parcels)",
"label-delivery-pending":"Calculated at checkout","label-delivery-confirm":"To be confirmed",
"label-free":"Free","label-total":"Total",
"label-not-included-one":"Not included: {count} unavailable item",
"label-not-included-other":"Not included: {count} unavailable items",
"label-parcels":"{count} parcels from {sellers} sellers · delivery charged per parcel",
"label-items-one":"{count} item","label-items-other":"{count} items",
"label-items-unavailable":"{count} items · {unavailable} unavailable, not included in subtotal",
"label-parcel-savings":"You save {amount} on these items",
"label-delivery-free":"Free delivery — {reason}","label-taka":"{amount} taka",
"label-blocked-unavailable-one":"Remove or save the unavailable item to continue",
"label-blocked-unavailable-other":"Remove or save the unavailable items to continue",
"label-blocked-price":"A price changed since you added it. Review the highlighted item to continue",
"label-blocked-delivery":"Delivery is not available for one parcel to your area",
"label-blocked-minimum":"Add more items to reach the minimum order to continue",
"label-blocked-total":"Total unavailable. Refresh the cart to continue",
"label-blocked-mismatch":"Cart totals could not be verified. Refresh the cart to continue",
"label-loading":"Loading your cart","label-already-open":"Another cart is already open.",
"label-stale":"Prices and availability last checked {time}"}};
const BN_REVIEWED=false;/* draft Bangla never renders: labelled English fallback */
/* bz-strings:end */
const LABELS={"label-heading":"heading-label","label-close":"close-label",
"label-checkout":"checkout-label","label-continue":"continue-label",
"label-empty-heading":"empty-heading-label"};
const DESIGN_VARIANTS=["loud-bazaar","premium-river","neo-brutal",
"rickshaw-art","swiss-grid","night-market","deal-machine","soft-clay"];
const ATTRS=["open","variant","item-count","subtotal-poisha","savings-poisha","delivery-poisha",
"total-poisha","checkout-state","blocked-reason","empty-reason","has-wishlist",
"hide-single-parcel-header","loading","stale","checked-at","heading-level","locale",
"numerals","motion","theme","parcels","heading-label","close-label","checkout-label",
"continue-label","empty-heading-label"];
const REASONS=["escape","backdrop","close-button","continue","swipe"];
const BLOCKED=["unavailable-items","price-changed","delivery-unavailable",
"minimum-order","total-unavailable","summary-mismatch"];
let SEQ=0;
const icon=(k,n)=>`<svg class="ic${k==="truck"?" flip":""}" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[k]}</svg>`;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const IA=v=>v!=null&&/^(0|[1-9][0-9]*)$/.test(v)&&Number.isSafeInteger(+v)?+v:null;
const M=v=>Number.isSafeInteger(v)&&v>=0;
class BzCartDrawer extends HTMLElement{
 static observedAttributes=ATTRS;
 constructor(){super();const s=this;s.attachShadow({mode:"open"});
  s._id="bz-cart-"+(++SEQ);s._st="closed";s._in=[];s._org="host";
  s.shadowRoot.innerHTML=`<style>${CSS}</style><dialog aria-labelledby="h"><div class="w">
<header><span class="hd" id="h" tabindex="-1"></span><button class="x" type="button" aria-label="${STRINGS.en["label-close"]}">${icon("close",20)}</button></header>
<div class="prog"><slot name="free-delivery"></slot></div><div class="notice"><slot name="notice"></slot></div>
<div class="sc"><p class="multi" hidden></p><div class="plist"></div>
<div class="ung"><slot name="items"></slot></div><div class="coupon"><slot name="coupon"></slot></div>
<div class="empty" hidden><svg class="scene" viewBox="0 0 120 120" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${SCENE["empty-cart"]}</svg>
<p class="eh" role="heading"></p><p class="cause"></p><button class="cta eact" type="button"></button>
<div><slot name="empty-actions"></slot></div></div></div>
<footer><p class="blocked" hidden></p><p class="stale" hidden></p><dl class="sum"></dl><p class="serr" hidden></p>
<button class="cta co" type="button"><span class="spin" hidden>${icon("spinner-arc",20)}</span><span class="clab">${STRINGS.en["label-checkout"]}</span></button>
<button class="cont" type="button"></button><div class="assure"><slot name="assurance"></slot></div></footer>
<div class="strip" aria-hidden="true"><span class="handle"></span></div>
<p class="vh" role="status" aria-live="polite"></p></div></dialog><p class="already" hidden></p>`;
  const q=x=>s.shadowRoot.querySelector(x);
  for(const[k,x]of Object.entries({_dlg:"dialog",_w:".w",_hd:".hd",_x:".x",_prog:".prog",_sc:".sc",
   _multi:".multi",_plist:".plist",_ung:".ung",_coupon:".coupon",_empty:".empty",_eh:".eh",
   _cause:".cause",_eact:".eact",_foot:"footer",_blocked:".blocked",_stale:".stale",_sum:".sum",_serr:".serr",
   _co:".co",_spin:".spin",_clab:".clab",_cont:".cont",_status:".vh",_already:".already",
   _strip:".strip"}))s[k]=q(x);
  s._x.onclick=()=>s._req("close-button");
  s._cont.onclick=()=>s._cont2(false);s._eact.onclick=()=>s._cont2(true);
  s._co.onclick=()=>s._checkout();
  s._dlg.addEventListener("cancel",e=>{e.preventDefault();if(s._top())s._req("escape")});
  s._dlg.addEventListener("keydown",e=>s._tab(e));
  let dn=false;
  s._dlg.addEventListener("pointerdown",e=>dn=e.target===s._dlg);
  s._dlg.addEventListener("pointerup",e=>{if(dn&&e.target===s._dlg&&s._top())s._req("backdrop");dn=false});
  s.shadowRoot.addEventListener("slotchange",e=>{const sl=e.target;
   if(/prog|notice|coupon|assure/.test(sl.parentElement.className))
    sl.parentElement.style.paddingBlock=sl.assignedElements().length?"var(--_sp4)":"";
   s._patch();s._guard()});
  s._swipe(q("header"));s._swipe(s._strip);
  const P={itemCount:"item-count",subtotalPoisha:"subtotal-poisha",savingsPoisha:"savings-poisha",
   deliveryPoisha:"delivery-poisha",totalPoisha:"total-poisha",checkoutState:"checkout-state",
   blockedReason:"blocked-reason",emptyReason:"empty-reason",checkedAt:"checked-at",
   headingLevel:"heading-level",locale:"locale",numerals:"numerals",motion:"motion",theme:"theme",variant:"variant",
   headingLabel:"heading-label",closeLabel:"close-label",checkoutLabel:"checkout-label",
   continueLabel:"continue-label",emptyHeadingLabel:"empty-heading-label"};
  for(const[p,a]of Object.entries(P))Object.defineProperty(s,p,{
   get:()=>/count|Poisha/.test(p)?IA(s.getAttribute(a)):s.getAttribute(a),
   set:v=>v==null?s.removeAttribute(a):s.setAttribute(a,v)});
  for(const[p,a]of Object.entries({hasWishlist:"has-wishlist",
   hideSingleParcelHeader:"hide-single-parcel-header",loading:"loading",stale:"stale"}))
   Object.defineProperty(s,p,{get:()=>s.hasAttribute(a),
    set:v=>v?s.setAttribute(a,""):s.removeAttribute(a)});
  s._sub=()=>{if(s._st==="error"&&s.open&&
   !bzStack().entries.some(e=>e.kind==="cart-drawer"))s._open()};
  s._off=false;s._docHidden=false;
  s._onVis=()=>{s._docHidden=document.hidden;s._pauseSpin()};
 }
 get open(){return this.hasAttribute("open")}
 set open(v){v?this.setAttribute("open",""):this.removeAttribute("open")}
 get parcels(){return this._P}
 set parcels(v){this._P=v??null;this._pProp=true;this._patch()}
 get strings(){return this._S}
 set strings(v){this._S=v&&typeof v==="object"?v:null;this._patch()}
 get returnFocus(){return this._rf}
 set returnFocus(v){this._rf=v??null}
 show(){if(!this.open){this._org="host";this.open=true}}
 close(){if(this.open){this._ci={reason:"host",origin:"host"};this.open=false}}
 toggle(){this._org="toggle";this.open=!this.open}
 connectedCallback(){const s=this;
  for(const p of["parcels","strings","returnFocus"])
   if(Object.hasOwn(s,p)){const v=s[p];delete s[p];s[p]=v}
  bzStack().subscribers.add(s._sub);s._watchSpin();
  if(s.hasAttribute("parcels"))s._parseP();
  s._patch();if(s.open)s._open()}
 disconnectedCallback(){const s=this;s._unwatchSpin();bzStack().subscribers.delete(s._sub);
  if(s._st==="open"||s._st==="closing"){clearTimeout(s._tm);bzRemove(s._id);
   s._restore();if(s._dlg.open)s._dlg.close();s._st="closed";s._ret()}}
 attributeChangedCallback(n,o,v){const s=this;if(o===v)return;
  if(n==="parcels")s._parseP();
  if(n==="open"){if(v!=null)s._open();
   else if(s._st==="open"||s._st==="closing")s._beginClose(s._ci||{reason:"host",origin:"host"});
   else{s._st="closed";s._already.hidden=true}
   s._ci=null;return}
  s._patch()}
 _parseP(){const s=this,v=s.getAttribute("parcels");
  if(v==null){if(!s._pProp)s._P=null;return}
  s._pProp=false;try{s._P=JSON.parse(v)}catch{s._P="invalid"}}
 _loc(){return bzLocale(this)}
 _t(k,vars={}){const s=this,v=(LABELS[k]&&s.getAttribute(LABELS[k]))||
   ((typeof s._S?.[k]==="string"?s._S[k]:null)??STRINGS.en[k]??k);
  return v.replace(/\{(\w+)\}/g,(_,x)=>vars[x]??"")}
 _pl(base,n){return this._t(`label-${base}-${n===1?"one":"other"}`,{count:this._cnt(n)})}
 _cnt(n){return bzCount(n,bzSys(this,"P",this._loc()))}
 _amt(p){return bzMoney(p,bzSys(this,"M",this._loc()))}
 _ah(p,sign=""){const a=this._amt(p);
  return`<bdi class="amt"><span aria-hidden="true">${sign}<span class="tk">\u09F3</span>${a}</span><span class="vh">${esc(this._t("label-taka",{amount:sign+a}))}</span></bdi>`}
 _assigned(){let n=0;for(const sl of this.shadowRoot.querySelectorAll('slot[name="items"],slot[name^="items-"]'))
  n+=sl.assignedElements().length;return n}
 _derive(){const s=this,d={err:null,parcels:null,empty:false,blocked:null,pending:false,
   delivery:"unknown",totalKnown:false,unavailable:0,unavailablePoisha:null,
   sub:IA(s.getAttribute("subtotal-poisha")),del:IA(s.getAttribute("delivery-poisha")),
   tot:IA(s.getAttribute("total-poisha")),sav:IA(s.getAttribute("savings-poisha")),
   count:IA(s.getAttribute("item-count"))};
  if(s._P!=null){if(!Array.isArray(s._P))d.err="invalid-parcels";
   else{const ids=new Set();d.parcels=[];
    for(const p of s._P){const bad=!p||typeof p!=="object"||typeof p.id!=="string"||!p.id||
      /\s/.test(p.id)||ids.has(p.id)||typeof p.sellerId!=="string"||!p.sellerId||
      typeof p.sellerName!=="string"||!p.sellerName||!M(p.itemCount)||!M(p.subtotalPoisha)||
      (p.savingsPoisha!=null&&!M(p.savingsPoisha))||(p.unavailableCount!=null&&!M(p.unavailableCount))||
      (p.unavailablePoisha!=null&&!M(p.unavailablePoisha))||
      !["pending","exact","free","unavailable"].includes(p.deliveryState)||
      ((p.deliveryState==="pending"||p.deliveryState==="unavailable")&&p.deliveryPoisha!=null)||
      (p.deliveryPoisha!=null&&!M(p.deliveryPoisha));
     if(bad){d.err="invalid-parcels";break}
     ids.add(p.id);let st=p.deliveryState;
     if(st==="free"&&(!p.deliveryReason||(p.deliveryPoisha??0)!==0))st="pending";
     if(st==="exact"&&p.deliveryPoisha==null)st="pending";
     d.parcels.push({...p,state:st});d.unavailable+=p.unavailableCount||0;
     if(p.unavailablePoisha!=null)d.unavailablePoisha=(d.unavailablePoisha||0)+p.unavailablePoisha}
    if(d.err)d.parcels=null}}
  d.empty=!s.hasAttribute("loading")&&((d.parcels&&!d.parcels.length)||
   (!d.parcels&&!s._assigned()&&(d.count===0||d.count==null)));
  if(d.parcels?.length&&d.sub!=null&&d.parcels.reduce((a,p)=>a+p.subtotalPoisha,0)!==d.sub)
   d.err="summary-mismatch";
  if(d.parcels?.length){const sts=d.parcels.map(p=>p.state);
   d.delivery=sts.includes("unavailable")?"unavailable":sts.includes("pending")?"pending":
    sts.every(x=>x==="free")?"free":sts.includes("free")?"mixed":"exact";
   if(["exact","free","mixed"].includes(d.delivery)&&d.del!=null&&
    d.parcels.reduce((a,p)=>a+(p.deliveryPoisha||0),0)!==d.del)d.err="summary-mismatch"}
  else if(!d.parcels&&d.del>0)d.delivery="exact";
  if(d.tot!=null&&d.sub!=null&&d.del!=null&&d.sub+d.del!==d.tot&&!d.err)d.err="summary-mismatch";
  d.totalKnown=d.tot!=null&&d.sub!=null&&d.del!=null&&!d.err&&
   ["exact","free","mixed"].includes(d.delivery);
  const cs=s.getAttribute("checkout-state")||"ready";
  if(s.hasAttribute("loading"))d.blocked="loading";
  else if(d.err)d.blocked="summary-mismatch";
  else if(cs==="pending")d.pending=true;
  else if(cs==="blocked"){const r=s.getAttribute("blocked-reason");
   d.blocked=BLOCKED.includes(r)?r:"total-unavailable"}
  else if(cs!=="ready")d.blocked="total-unavailable";
  else if(d.sub==null&&!d.empty)d.blocked="total-unavailable";
  else if(d.delivery==="unavailable")d.blocked="delivery-unavailable";
  return d}
 _design(){const v=this.getAttribute("variant");
  return DESIGN_VARIANTS.includes(v)?v:null}
 _patch(){const s=this;if(!s._dlg)return;
  const dv=s._design();s._dlg.dataset.variant=dv??"default";
  s._dlg.className=(dv?`dv dv-${dv}`:"")+(s._dlg.classList.contains("on")?" on":"");
  const d=s._derive(),loc=s._loc(),loading=s.hasAttribute("loading");
  s._dlg.lang=loc==="bn"&&(BN_REVIEWED||(s._S&&Object.keys(s._S).length))?"bn":"en";
  const lvl=s.getAttribute("heading-level"),
   tag=lvl==="none"?"div":"h"+(["2","3","4","5","6"].includes(lvl)?lvl:"2");
  if(s._hd.tagName.toLowerCase()!==tag){const h=document.createElement(tag);
   h.className="hd";h.id="h";h.tabIndex=-1;s._hd.replaceWith(h);s._hd=h}
  s._hd.textContent=d.count!=null&&!(d.count===0&&s._assigned())
   ?s.getAttribute("heading-label")?`${s._t("label-heading")} · ${s._pl("items",d.count)}`
    :s._pl("heading-count",d.count):s._t("label-heading");
  s._x.setAttribute("aria-label",s._t("label-close"));
  s._prog.hidden=d.empty||loading;s._empty.hidden=!d.empty;
  s._sc.setAttribute("aria-busy",loading?"true":"false");
  s._foot.hidden=d.empty;s._coupon.hidden=d.empty||loading;
  s._ung.hidden=!!d.parcels||d.empty||loading;
  s._plist.hidden=!d.parcels||d.empty||loading;
  s._multi.hidden=!(d.parcels?.length>1)||d.empty||loading;
  if(!s._multi.hidden)s._multi.textContent=s._t("label-parcels",
   {count:s._cnt(d.parcels.length),sellers:s._cnt(new Set(d.parcels.map(p=>p.sellerId)).size)});
  if(d.parcels)s._parcels2(d);
  if(d.empty){s._eh.textContent=s._t("label-empty-heading");
   const cl=s.getAttribute("empty-reason")==="cleared";
   s._cause.textContent=cl?s._t("label-empty-cleared")+
    (s.hasAttribute("has-wishlist")?" "+s._t("label-empty-wishlist"):"")
    :s._t("label-empty-first");
   s._eh.setAttribute("aria-level",["2","3","4","5","6"].includes(lvl)?Math.min(6,+lvl+1):3);
   s._eact.textContent=s._t("label-continue")}
  s._footer(d);
  if(s._st==="open"&&s._prev&&!s._prev.empty&&d.empty)s._say(s._t("label-empty-heading"));
  s._prev=d;
  if(d.err&&d.err!==s._err&&s._st==="open")s._error(d.err);
  s._err=d.err;s._v=d}
 _say(v){const s=this;if(v){s._status.textContent="";
  requestAnimationFrame(()=>s._status.textContent=v)}}
 _parcels2(d){const s=this,
  single=d.parcels.length===1&&s.hasAttribute("hide-single-parcel-header");
  const html=d.parcels.map(p=>{const hid=`${s._id}-${p.id}`;
   const del=p.state==="exact"?`${esc(s._t("label-delivery"))} ${s._ah(p.deliveryPoisha)}`+
     (p.etaLabel?` <span aria-hidden="true">·</span> <bdi>${esc(p.etaLabel)}</bdi>`:"")
    :esc(p.state==="free"?s._t("label-delivery-free",{reason:p.deliveryReason})
     :p.state==="unavailable"?(p.deliveryReason||s._t("label-blocked-delivery"))
     :s._t(p.deliveryState==="pending"?"label-delivery-pending":"label-delivery-confirm"));
   return`<section class="parcel" aria-labelledby="${hid}">
${single?"":`<div class="ph"><span class="seller" id="${hid}"><bdi title="${esc(p.sellerName)}">${esc(p.sellerName)}</bdi></span><span class="pamt">${s._ah(p.subtotalPoisha)}</span></div>`}
<p class="pcount">${esc(p.unavailableCount?s._t("label-items-unavailable",
 {count:s._cnt(p.itemCount),unavailable:s._cnt(p.unavailableCount)}):s._pl("items",p.itemCount))}</p>
<slot name="items-${esc(p.id)}"></slot><p class="pdel">${icon("truck",16)}<span>${del}</span></p>
${p.savingsPoisha>0?`<p class="psave">${esc(s._t("label-parcel-savings",{amount:"\u0001"})).replace("\u0001",s._ah(p.savingsPoisha))}</p>`:""}</section>`}).join("");
  if(html!==s._pHtml){s._plist.innerHTML=html;s._pHtml=html}}
 _footer(d){const s=this,rows=[],row=(l,v,c="")=>rows.push(
   `<div class="r ${c}"><dt>${esc(l)}</dt><dd>${v}</dd></div>`);
  const chk=s.getAttribute("checked-at"),chkMs=chk&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:\d{2})$/.test(chk)?Date.parse(chk):NaN;
  s._stale.hidden=!(s.hasAttribute("stale")&&Number.isFinite(chkMs));
  if(!s._stale.hidden){const P={};for(const x of new Intl.DateTimeFormat("en-GB-u-nu-latn",{timeZone:"Asia/Dhaka",year:"numeric",month:"short",day:"numeric",hour:"numeric",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date(chkMs)))P[x.type]=x.value;
   const h=+P.hour%12===0?12:+P.hour%12;
   s._stale.textContent=s._t("label-stale",{time:`${bzDig(+P.day,bzSys(s,"P",s._loc()))} ${P.month} ${bzDig(P.year,bzSys(s,"P",s._loc()))}, ${bzDig(h,bzSys(s,"P",s._loc()))}:${bzDig(P.minute,bzSys(s,"P",s._loc()))} ${+P.hour<12?"am":"pm"} (Asia/Dhaka)`})}
  if(!d.err&&!s.hasAttribute("loading")){
   if(d.sub!=null)row(s._t(d.sav>0?"label-subtotal-after":d.totalKnown?
    "label-subtotal":"label-subtotal-before"),s._ah(d.sub));
   if(d.sav>0)row(s._t("label-savings"),s._ah(d.sav,"\u2212"),"save");
   if(d.parcels?.length||d.del!=null||d.delivery!=="unknown"){
    const lab=d.parcels?.length>1?s._t("label-delivery-parcels",
     {count:s._cnt(d.parcels.length)}):s._t("label-delivery");
    if(["exact","mixed"].includes(d.delivery)&&d.del!=null)
     row(lab,d.del===0?esc(s._t("label-free")):s._ah(d.del));
    else if(d.delivery==="free"&&d.del!=null)row(lab,esc(s._t("label-free")));
    else if(d.delivery==="pending")row(lab,esc(s._t("label-delivery-pending")),"muted");
    else if(d.delivery!=="unavailable")row(lab,esc(s._t("label-delivery-confirm")),"muted")}
   if(d.unavailable>0)row(s._pl("not-included",d.unavailable),
    d.unavailablePoisha!=null?s._ah(d.unavailablePoisha):"");
   if(d.totalKnown)row(s._t("label-total"),s._ah(d.tot),"tot")}
  s._sum.innerHTML=rows.join("");
  s._serr.hidden=!d.err;
  if(d.err){s._serr.innerHTML=`${icon("error-cross",16)}<span></span>`;
   s._serr.querySelector("span").textContent=s._t("label-blocked-mismatch");
   if(s._st==="open"&&s._prev&&!s._prev.err)s._serr.setAttribute("role","alert");
   else s._serr.removeAttribute("role")}
  const bl=d.blocked;s._blocked.hidden=!bl||!!d.err;
  if(bl&&!d.err){const key=bl==="loading"?"label-loading":bl==="unavailable-items"?
     `label-blocked-unavailable-${d.unavailable===1?"one":"other"}`:"label-blocked-"+
     ({"price-changed":"price","delivery-unavailable":"delivery","minimum-order":"minimum",
     "total-unavailable":"total"}[bl]||"total");
   s._blocked.innerHTML=`${icon("warning-triangle",16)}<span></span>`;
   s._blocked.querySelector("span").textContent=s._t(key);
   s._blocked.className="blocked "+(["unavailable-items","price-changed","minimum-order"]
    .includes(bl)?"warn":"danger")}
  const verb=s._t("label-checkout");
  s._clab.innerHTML=d.totalKnown?esc(s._t("label-checkout-total",{amount:"\u0001"}))
    .replace("\u0001",s._ah(d.tot)):d.sub!=null&&!d.err?
    esc(s._t("label-checkout-subtotal",{amount:"\u0001"})).replace("\u0001",s._ah(d.sub)):esc(verb);
  if(s.getAttribute("checkout-label")&&(d.totalKnown||d.sub!=null)&&!d.err)
   s._clab.innerHTML=`${esc(verb)} · ${esc(s._t(d.totalKnown?"label-total":
    "label-subtotal"))} ${s._ah(d.totalKnown?d.tot:d.sub)}`;
  s._spin.hidden=!d.pending;
  s._co.setAttribute("aria-disabled",bl||d.pending?"true":"false");
  s._co.setAttribute("aria-busy",d.pending?"true":"false");
  s._cont.textContent=s._t("label-continue")}
 _watchSpin(){const s=this;document.addEventListener("visibilitychange",s._onVis);
  s._docHidden=document.hidden;
  if(!s._spinIo&&typeof IntersectionObserver!=="undefined"){
   s._off=true;/* paused until the observer first reports */
   s._spinIo=new IntersectionObserver(es=>{
    s._off=!es[0]?.isIntersecting;s._pauseSpin()});
   s._spinIo.observe(s._spin)}
  s._pauseSpin()}
 _unwatchSpin(){const s=this;document.removeEventListener("visibilitychange",s._onVis);
  s._spinIo?.disconnect();s._spinIo=null}
 _pauseSpin(){this._w.dataset.paused=String(this._off||this._docHidden)}
 _top(){const e=bzStack().entries;return e[e.length-1]?.id===this._id}
 _deep(){let el=document.activeElement;
  while(el?.shadowRoot?.activeElement)el=el.shadowRoot.activeElement;return el}
 _reduced(){return this.getAttribute("motion")==="reduce"||
  matchMedia("(prefers-reduced-motion: reduce)").matches}
 _open(){const s=this;if(!s.isConnected||s._st==="open")return;
  if(s._st==="closing"){clearTimeout(s._tm);s._st="open";s._w.inert=false;
   s._dlg.classList.add("on");s._hd.focus();s._patch();return}
  if(bzStack().entries.some(e=>e.kind==="cart-drawer"&&e.id!==s._id)){
   s._st="error";s._already.hidden=false;
   s._already.textContent=s._t("label-already-open");s._error("already-open");return}
  s._already.hidden=true;s._invoker=s._deep();s._entered=false;s._prev=null;
  const origin=s._org;s._org="host";
  bzRegister({id:s._id,kind:"cart-drawer",
   close:r=>REASONS.includes(r)?s._req(r):s.close(),isTop:()=>s._top()});
  s._inert();s._st="open";s._patch();
  if(!s._dlg.open)s._dlg.showModal();
  s._w.inert=false;s._hd.setAttribute("data-bz-focus-ring","");s._hd.focus();
  requestAnimationFrame(()=>s._dlg.classList.add("on"));
  const done=()=>{if(s._st==="open"&&!s._entered){s._entered=true;
   s.dispatchEvent(new CustomEvent("bz-cart-open",{bubbles:true,composed:true,detail:{origin}}))}};
  if(s._reduced())done();else s._tm=setTimeout(done,320)}
 _inert(){const s=this;s._in=[];let node=s;
  while(node&&node!==document.body){
   const parent=node.parentElement||node.getRootNode()?.host;if(!parent)break;
   for(const sib of parent.children)if(sib!==node){s._in.push([sib,sib.inert]);sib.inert=true}
   node=parent}}
 _restore(){for(const[el,v]of this._in)el.inert=v;this._in=[]}
 _req(reason){const s=this;if(s._st!=="open")return;
  const ev=new CustomEvent("bz-cart-close-request",{bubbles:true,composed:true,
   cancelable:true,detail:{reason}});
  if(!s.dispatchEvent(ev)){s._dlg.style.transform="";return}
  s._ci={reason,origin:"gesture"};s.removeAttribute("open")}
 _beginClose(info){const s=this;if(s._st!=="open")return;
  s._st="closing";clearTimeout(s._tm);s._w.inert=true;
  /* Background stays inert and focus stays inside until the dialog
     has actually closed and left the overlay stack; returning focus
     earlier strands it on a still-inert trigger. */
  s._dlg.classList.remove("on");s._dlg.style.transform="";
  const finish=()=>{if(s._st!=="closing")return;
   if(s._dlg.open)s._dlg.close();
   bzRemove(s._id);s._st="closed";s._err=null;
   s._restore();s._ret();
   if(s._entered)s.dispatchEvent(new CustomEvent("bz-cart-close",
    {bubbles:true,composed:true,detail:{reason:info.reason,origin:info.origin}}));
   s._entered=false};
  if(s._reduced())finish();else s._tm=setTimeout(finish,260)}
 _ret(){const s=this;let t=s._rf;if(typeof t==="string")t=document.querySelector(t);
  if(!t||!t.isConnected)t=s._invoker;
  if(!t||!t.isConnected||t===document.body)t=document.querySelector("[data-bz-cart-trigger]");
  if(!t)t=[...document.querySelectorAll("main h1[tabindex],h1[tabindex]")].find(el=>el.tabIndex===-1);
  if(t?.isConnected&&typeof t.focus==="function"){t.setAttribute?.("data-bz-focus-ring","");t.focus();t.addEventListener?.("blur",()=>t.removeAttribute?.("data-bz-focus-ring"),{once:true})}}
 _focusables(root){const out=[],sel="a[href],button,input,select,textarea,[tabindex]";
  const walk=n=>{for(const el of n.querySelectorAll?.(sel)||[]){
    if(el.tabIndex<0||el.disabled||el.closest("[hidden]"))continue;
    if(el.getClientRects().length)out.push(el);if(el.shadowRoot)walk(el.shadowRoot)}
   for(const el of n.querySelectorAll?.("*")||[])
    if(el.shadowRoot&&!out.includes(el))walk(el.shadowRoot)};
  if(root.nodeType===1&&root.matches?.(sel)&&root.tabIndex>=0&&!root.disabled)out.push(root);
  walk(root);return[...new Set(out)]}
 _guard(){const s=this;if(s._st!=="open")return;const a=s._deep();
  if(a&&a!==document.body&&(s.contains(a)||s.shadowRoot.contains(a)))return;
  const undo=s.shadowRoot.querySelector('slot[name="notice"]')
   .assignedElements().flatMap(el=>s._focusables(el))[0];
  (undo||s._focusables(s.shadowRoot)[0]||s._hd).focus()}
 _tab(e){const s=this;if(e.key!=="Tab"||s._st!=="open")return;const items=[];
  for(const el of s._w.querySelectorAll("*")){
   if(el.tagName==="SLOT")for(const a of el.assignedElements())items.push(...s._focusables(a));
   else if(el.matches("button")&&!el.disabled&&!el.closest("[hidden]")&&
    el.getClientRects().length)items.push(el)}
  if(!items.length){e.preventDefault();s._hd.focus();return}
  const i=items.indexOf(s._deep());
  if(e.shiftKey&&i<=0){e.preventDefault();items.at(-1).focus()}
  else if(!e.shiftKey&&(i===items.length-1||i<0)){e.preventDefault();items[0].focus()}}
 _swipe(el){const s=this;let x0=null,w=0;
  el.addEventListener("pointerdown",e=>{if(e.target.closest("button")||s._st!=="open")return;
   x0=e.clientX;w=s._dlg.clientWidth;el.setPointerCapture?.(e.pointerId)});
  el.addEventListener("pointermove",e=>{if(x0==null)return;
   const sign=getComputedStyle(s).direction==="rtl"?-1:1,dx=Math.max(0,(e.clientX-x0)*sign);
   s._dlg.style.transition="none";s._dlg.style.transform=`translateX(${sign*dx}px)`;
   s._dlg.style.setProperty("--_so",String(1-dx/w));s._dx=dx});
  const end=()=>{if(x0==null)return;x0=null;s._dlg.style.transition="";
   s._dlg.style.removeProperty("--_so");
   if(s._dx>w*.4&&s._top())s._req("swipe");else s._dlg.style.transform="";s._dx=0};
  el.addEventListener("pointerup",end);el.addEventListener("pointercancel",end)}
 _cont2(fromEmpty){const s=this;s.dispatchEvent(new CustomEvent("bz-cart-continue",
   {bubbles:true,composed:true,detail:{fromEmpty}}));s._req("continue")}
 _checkout(){const s=this,d=s._v||s._derive();if(d.blocked||d.pending||d.empty)return;
  s.dispatchEvent(new CustomEvent("bz-cart-checkout",{bubbles:true,composed:true,
   detail:{subtotalPoisha:d.sub,totalPoisha:d.totalKnown?d.tot:null,deliveryState:d.delivery,
   itemCount:d.count,parcelIds:(d.parcels||[]).map(p=>p.id),currency:"BDT"}}))}
 _error(code){this.dispatchEvent(new CustomEvent("bz-cart-error",
  {bubbles:true,composed:true,detail:{code}}))}
}
const CSS=`:host{color-scheme:light;--_dir:1;container-type:inline-size;container-name:bz-panel;
--_o:var(--bz-surface-overlay,light-dark(#FFFFFF,#373431));--_m:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));
--_t:var(--bz-text,light-dark(#1D2A23,#F7ECDE));--_u:var(--bz-text-muted,light-dark(#4C5A50,#CDBFAC));
--_b:var(--bz-border,light-dark(#D9CFB8,#4B463F));--_p:var(--bz-primary,light-dark(#09555B,#1DA3C2));
--_op:var(--bz-on-primary,light-dark(#FFFFFF,#04262B));--_pt:var(--bz-primary-text,light-dark(#06444A,#41CBEB));
--_ok:var(--bz-success-text,light-dark(#2F611F,#8BFD40));--_wt:var(--bz-warning-text,light-dark(#7A4703,#FFBD54));
--_wi:var(--bz-warning-tint,light-dark(#F6E7C8,#3B2E19));--_dt:var(--bz-danger-text,light-dark(#9C1F18,#FF8E80));
--_di:var(--bz-danger-tint,light-dark(#F9E3DE,#4E251E));--_fr:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));
--_fi:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));--_sc:var(--bz-scrim,light-dark(rgb(23 32 27/.56),rgb(5 4 3/.76)));
--_d3:var(--bz-duration-3,240ms);--_d4:var(--bz-duration-4,300ms);
--_period-spinner:var(--bz-period-spinner,900ms);--_ease-enter:var(--bz-ease-enter,cubic-bezier(0.2,0,0,1));--_ease-exit:var(--bz-ease-exit,cubic-bezier(0.4,0,1,1));
--_sh:var(--bz-shadow-4,0 8px 16px rgb(23 32 28/.1),0 24px 64px rgb(23 32 28/.2));
--_f:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;
--_ctl:var(--bz-control-h-primary,max(44px,3.5rem));--_sp2:var(--bz-space-2,0.25rem);--_sp3:var(--bz-space-3,0.375rem);--_sp4:var(--bz-space-4,0.5rem);--_sp5:var(--bz-space-5,0.75rem);--_sp6:var(--bz-space-6,1rem);--_sp7:var(--bz-space-7,1.25rem);--_sp8:var(--bz-space-8,1.5rem);--_sp10:var(--bz-space-10,2.5rem);--_tk-gap:.06em;--_v-white:#FFFFFF;--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;
--_v-pink:#FF3D71;--_v-yellow:#FFD23F;
--_v-blue-soft:#A2D8FF;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;
--_v-gold-pale:#FFF3CF;--_v-swiss:#E30613;--_v-grey:#F2F2F2;
--_v-night:#0D0F1C;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;
--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-sand:#FFE7CF;
--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;
--_v-clay-pale:#FFE0CF;;--_accent:var(--bz-accent,#F0A202)}
:host(:dir(rtl)){--_dir:-1}
@media(prefers-color-scheme:dark){:host{color-scheme:dark;--_sh:none}}
:host([theme=dark]){color-scheme:dark;--_sh:none}:host([theme=light]){color-scheme:light}
*{box-sizing:border-box}
dialog{--_g:max(var(--_sp6),env(safe-area-inset-left),env(safe-area-inset-right));position:fixed;inset-block:0;inset-inline-end:0;inset-inline-start:auto;margin:0;
inline-size:min(420px,100dvw);block-size:100dvh;max-inline-size:none;max-block-size:none;padding:0;
border:0;background:var(--_o);color:var(--_t);font-family:var(--_f);box-shadow:var(--_sh);
transform:translateX(calc(var(--_dir)*100%));transition:transform var(--_d3) var(--_ease-exit)}
dialog.on{transform:none;transition-duration:var(--_d4);transition-timing-function:var(--_ease-enter)}
dialog::backdrop{background:var(--_sc);opacity:var(--_so,0);transition:opacity var(--_d3)}
dialog.on::backdrop{opacity:var(--_so,1)}
@container bz-panel (min-width:420px){dialog{border-start-start-radius:24px;border-end-start-radius:24px}}
@container bz-panel (min-width:768px){dialog{--_g:max(var(--_sp7),env(safe-area-inset-left),env(safe-area-inset-right))}.handle{display:none}}
@container bz-panel (max-width:359px){dialog{--_g:max(var(--_sp5),env(safe-area-inset-left),env(safe-area-inset-right))}}
.w{display:flex;flex-direction:column;block-size:100%}
header{display:flex;align-items:center;gap:var(--_sp4);min-block-size:64px;user-select:none;touch-action:pan-y;
padding-block-start:max(var(--_sp5),env(safe-area-inset-top));padding-inline:var(--_g)}
.hd{flex:1;margin:0;font-size:1.25rem;line-height:1.75rem;font-weight:700}
dialog:lang(bn) .hd,dialog:lang(bn) button{line-height:1.55}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
.x{inline-size:44px;block-size:44px;flex:none;display:grid;place-items:center;border-radius:50%;background:var(--_m)}
:focus-visible,[data-bz-focus-ring]:focus{outline:3px solid var(--_fr);outline-offset:2px;box-shadow:0 0 0 2px var(--_fi)}
.prog,.notice{padding-inline:var(--_g)}slot{display:block}
.sc{flex:1;overflow-y:auto;overscroll-behavior:contain;scroll-padding-block:var(--_sp5);padding:var(--_sp5) var(--_g) var(--_sp6)}
.multi{font-size:0.8125rem;color:var(--_u);margin:0 0 var(--_sp5)}.parcel{margin-block-end:var(--_sp8)}
.parcel+.parcel{border-block-start:1px solid var(--_b);padding-block-start:var(--_sp5)}
.ph{display:flex;justify-content:space-between;align-items:center;gap:var(--_sp4);min-block-size:44px}
.seller{font-size:0.9375rem;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pamt{font-size:0.9375rem;font-weight:700;min-inline-size:112px;text-align:end}
.pcount,.pdel,.psave{font-size:0.8125rem;color:var(--_u);margin:var(--_sp2) 0}
.pdel{display:flex;gap:var(--_sp3);align-items:center}.psave{color:var(--_ok)}
::slotted(*){margin-block-end:var(--_sp5)}.ic{flex:none}
:host(:dir(rtl)) .flip,:host(:dir(rtl)) .scene{transform:scaleX(-1)}
.amt{font-variant-numeric:tabular-nums;white-space:nowrap;direction:ltr;unicode-bidi:isolate}
.tk{font-size:.82em;margin-inline-end:var(--_tk-gap)}
.vh{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
footer{border-block-start:1px solid var(--_b);padding:var(--_sp5) var(--_g) max(var(--_sp6),env(safe-area-inset-bottom))}
.stale{font-size:0.8125rem;color:var(--_u);margin:0 0 var(--_sp4)}.sum{margin:0 0 var(--_sp5)}.r{display:flex;justify-content:space-between;gap:var(--_sp4);font-size:0.875rem;margin-block-end:var(--_sp3)}
.r dd{margin:0;min-inline-size:112px;text-align:end;font-variant-numeric:tabular-nums}
.r.save{color:var(--_ok)}.r.muted dd{color:var(--_u)}.r.tot{font-size:1.0625rem;font-weight:700}
.blocked,.serr{display:flex;gap:var(--_sp3);align-items:center;font-size:0.875rem;padding:var(--_sp4);border-radius:12px;margin:0 0 var(--_sp5)}
.blocked.warn{color:var(--_wt);background:var(--_wi)}.blocked.danger,.serr{color:var(--_dt);background:var(--_di)}
.cta{display:flex;align-items:center;justify-content:center;gap:var(--_sp4);inline-size:100%;min-block-size:var(--_ctl);
border-radius:12px;background:var(--_p);color:var(--_op);font-size:1rem;font-weight:700;padding:var(--_sp4) var(--_sp6)}
.cta[aria-disabled=true]{background:var(--_m);color:var(--_u);cursor:not-allowed}
.spin{display:grid;place-items:center;inline-size:20px;block-size:20px;animation:bzspin var(--_period-spinner) linear infinite}
.spin[hidden]{display:none}.w[data-paused="true"] .spin{animation-play-state:paused}@keyframes bzspin{to{transform:rotate(360deg)}}
.cont{display:block;margin:var(--_sp3) auto 0;min-block-size:44px;padding:0 var(--_sp5);font-size:0.9375rem;font-weight:600;color:var(--_pt)}
.cont:hover{text-decoration:underline}.cont:focus-visible{text-decoration:underline;outline:3px solid var(--_fr);outline-offset:2px;box-shadow:0 0 0 2px var(--_fi)}
.empty{text-align:center;padding-block-start:var(--_sp10)}.scene{inline-size:144px;block-size:144px}
.eh{font-size:1.0625rem;font-weight:700;margin:var(--_sp5) 0 var(--_sp3)}.cause{font-size:0.875rem;color:var(--_u);margin:0 0 var(--_sp6)}
.eact{inline-size:auto;min-inline-size:160px;min-block-size:48px;margin-inline:auto}
.strip{position:absolute;inset-block:0;inset-inline-start:0;inline-size:24px;touch-action:pan-y}
.handle{position:absolute;inset-block-start:50%;inset-inline-start:var(--_sp4);inline-size:4px;block-size:48px;
border-radius:999px;background:var(--_u);transform:translateY(-50%)}
.already{color:var(--_dt);background:var(--_di);padding:var(--_sp4);border-radius:12px;font-family:var(--_f)}
[hidden]{display:none!important}
@media(max-height:479px){header{min-block-size:56px}.assure{display:none}footer{max-block-size:45dvh;overflow-y:auto}}
@media(prefers-reduced-motion:reduce){:host{--_d3:0ms;--_d4:0ms}.spin{animation:none}}
:host([motion="reduce"]){--_d3:0ms;--_d4:0ms}:host([motion="reduce"]) .spin{animation:none}
@media(forced-colors:active){dialog{background:Canvas;color:CanvasText;border-inline-start:2px solid CanvasText}
dialog::backdrop{background:transparent}.cta,.x{border:1px solid ButtonText}.cont{color:LinkText}
.blocked,.serr,.already{border:1px solid CanvasText;background:Canvas;color:CanvasText}
.handle{background:CanvasText}:focus-visible,[data-bz-focus-ring]:focus{outline:3px solid Highlight;box-shadow:none}}
/* Design variants: dialog[data-variant] marker; default design
   above is unchanged. Variant rules restyle drawer chrome,
   header, parcels, summary footer, checkout and empty state;
   slotted line items keep their own component design. */
dialog.dv .hd{letter-spacing:-.02em}
dialog.dv .cta:hover{filter:brightness(1.08)}
dialog.dv-loud-bazaar{background:var(--_v-cream);border-start-start-radius:34px;border-end-start-radius:24px}
dialog.dv-loud-bazaar header{background:linear-gradient(120deg,var(--_p),var(--_pt));color:var(--_v-white);border-end-start-radius:28px;border-end-end-radius:28px}
dialog.dv-loud-bazaar .x{background:color-mix(in srgb,var(--_v-white) 16%,transparent);color:var(--_v-white)}
dialog.dv-loud-bazaar .parcel{border-radius:16px}
dialog.dv-loud-bazaar footer{background:var(--_v-white);border-block-start:2px dashed var(--_b)}
dialog.dv-loud-bazaar .r.tot{color:var(--_dt);font-size:1.1875rem}
dialog.dv-loud-bazaar .cta{border-radius:999px;background:linear-gradient(135deg,var(--_p),var(--_pt));color:var(--_v-white);box-shadow:0 12px 24px color-mix(in srgb,var(--_p) 38%,transparent)}
dialog.dv-premium-river{background:color-mix(in srgb,var(--_p) 72%,var(--_v-night));color:var(--_v-cream);border-radius:8px}
dialog.dv-premium-river .hd{font-family:serif;font-weight:400;font-size:1.5rem}
dialog.dv-premium-river .x{background:transparent;border:1px solid color-mix(in srgb,var(--_accent) 48%,transparent);color:var(--_accent)}
dialog.dv-premium-river .parcel{border:1px solid color-mix(in srgb,var(--_accent) 30%,transparent);padding:var(--_sp5)}
dialog.dv-premium-river .seller,dialog.dv-premium-river .pcount,dialog.dv-premium-river .pdel{color:color-mix(in srgb,var(--_v-cream) 78%,var(--_p))}
dialog.dv-premium-river footer{border-block-start:1px solid color-mix(in srgb,var(--_accent) 36%,transparent)}
dialog.dv-premium-river .r.tot{font-family:serif;font-weight:400;font-size:1.5rem;color:var(--_accent)}
dialog.dv-premium-river .cta{background:var(--_accent);color:var(--_v-ink);border-radius:0;letter-spacing:.13em;text-transform:uppercase;font-size:.8125rem}
dialog.dv-premium-river .cont{color:var(--_accent)}
dialog.dv-neo-brutal{background:var(--_v-white);color:var(--_v-ink);border-inline-start:3px solid var(--_v-ink);border-radius:0;box-shadow:-10px 0 0 var(--_v-ink)}
dialog.dv-neo-brutal header{background:var(--_v-yellow);border-block-end:3px solid var(--_v-ink)}
dialog.dv-neo-brutal .hd{text-transform:uppercase;font-weight:900}
dialog.dv-neo-brutal .x{background:var(--_v-pink);color:var(--_v-white);border:3px solid var(--_v-ink);border-radius:0;box-shadow:3px 3px 0 var(--_v-ink)}
dialog.dv-neo-brutal .parcel{border:3px solid var(--_v-ink);box-shadow:5px 5px 0 var(--_v-ink);padding:var(--_sp5);background:var(--_v-blue-soft)}
dialog.dv-neo-brutal footer{border-block-start:3px solid var(--_v-ink)}
dialog.dv-neo-brutal .cta{background:var(--_v-ink);color:var(--_v-yellow);border-radius:0;text-transform:uppercase;letter-spacing:.07em}
dialog.dv-rickshaw-art{background:var(--_v-paper);border-radius:20px}
dialog.dv-rickshaw-art .w::before{content:"";flex:none;block-size:14px;background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_p) 78px 104px)}
dialog.dv-rickshaw-art .x{background:color-mix(in srgb,var(--_v-green) 12%,var(--_v-white));color:var(--_v-green)}
dialog.dv-rickshaw-art .parcel{border:3px dashed color-mix(in srgb,var(--_v-green) 45%,transparent);border-radius:20px;padding:var(--_sp5);background:radial-gradient(circle at 50% 0,var(--_v-gold-pale),transparent 70%)}
dialog.dv-rickshaw-art footer{border-block-start:3px dashed var(--_b)}
dialog.dv-rickshaw-art .r.tot{color:var(--_v-red);font-size:1.1875rem}
dialog.dv-rickshaw-art .cta{background:linear-gradient(135deg,var(--_v-green),var(--_v-green-dark));color:var(--_v-white);border-radius:13px;box-shadow:0 5px 0 var(--_v-green-dark)}
dialog.dv-swiss-grid{background:var(--_v-white);color:var(--_v-ink);border-radius:0}
dialog.dv-swiss-grid header{border-block-end:4px solid var(--_v-ink)}
dialog.dv-swiss-grid .hd{font-size:1.375rem;letter-spacing:-.03em}
dialog.dv-swiss-grid .x{background:var(--_v-grey);border-radius:0;color:var(--_v-ink)}
dialog.dv-swiss-grid .parcel{border-block-end:2px solid var(--_v-grey);padding-block-end:var(--_sp5)}
dialog.dv-swiss-grid footer{border-block-start:2px solid var(--_v-ink)}
dialog.dv-swiss-grid .cta{background:var(--_v-swiss);color:var(--_v-white);border-radius:0}
dialog.dv-night-market{background:var(--_v-night);color:var(--_v-cream);border-radius:26px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 42%,transparent),0 24px 52px color-mix(in srgb,var(--_v-ink) 72%,transparent)}
dialog.dv-night-market .hd{background:linear-gradient(90deg,var(--_pt),var(--_v-lilac),var(--_v-magenta));-webkit-background-clip:text;background-clip:text;color:transparent}
dialog.dv-night-market .x{background:color-mix(in srgb,var(--_v-white) 9%,transparent);border-radius:12px;color:var(--_v-white)}
dialog.dv-night-market .parcel{border:1px solid color-mix(in srgb,var(--_v-white) 13%,transparent);border-radius:18px;padding:var(--_sp5);background:color-mix(in srgb,var(--_v-white) 5%,transparent)}
dialog.dv-night-market .pcount,dialog.dv-night-market .pdel,dialog.dv-night-market .stale{color:color-mix(in srgb,var(--_v-cream) 68%,var(--_v-violet))}
dialog.dv-night-market footer{border-block-start:1px solid color-mix(in srgb,var(--_v-white) 13%,transparent)}
dialog.dv-night-market .r.tot{background:linear-gradient(90deg,var(--_pt),var(--_v-magenta));-webkit-background-clip:text;background-clip:text;color:transparent;font-size:1.1875rem}
dialog.dv-night-market .cta{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-white);border-radius:15px;box-shadow:0 14px 28px color-mix(in srgb,var(--_v-magenta) 34%,transparent)}
dialog.dv-night-market .cont{color:var(--_pt)}
dialog.dv-deal-machine{background:var(--_v-white);color:var(--_v-ink);border-radius:12px}
dialog.dv-deal-machine header{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));color:var(--_v-white)}
dialog.dv-deal-machine .x{background:color-mix(in srgb,var(--_v-white) 20%,transparent);border-radius:10px;color:var(--_v-white)}
dialog.dv-deal-machine .parcel{border-radius:14px;background:linear-gradient(160deg,var(--_v-cream2),var(--_v-sand));padding:var(--_sp5)}
dialog.dv-deal-machine footer{background:var(--_v-cream2);border-block-start:1px solid var(--_v-sand)}
dialog.dv-deal-machine .r.tot{color:var(--_v-orange);font-size:1.1875rem}
dialog.dv-deal-machine .cta{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));color:var(--_v-white);border-radius:9px}
dialog.dv-soft-clay{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border-radius:34px}
dialog.dv-soft-clay .x{background:var(--_v-white);color:var(--_v-clay);box-shadow:0 8px 18px color-mix(in srgb,var(--_v-clay) 20%,transparent)}
dialog.dv-soft-clay .parcel{border-radius:24px;background:linear-gradient(150deg,var(--_v-clay-pale),color-mix(in srgb,var(--_v-clay-soft) 55%,var(--_v-white)));padding:var(--_sp5);box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-white) 62%,transparent)}
dialog.dv-soft-clay footer{background:var(--_v-white);border-block-start:0;border-start-start-radius:28px;border-start-end-radius:28px}
dialog.dv-soft-clay .r.tot{color:var(--_v-clay);font-size:1.1875rem}
dialog.dv-soft-clay .cta{background:var(--_v-clay-ink);color:var(--_v-clay-bg);border-radius:999px;box-shadow:0 14px 26px color-mix(in srgb,var(--_v-clay-ink) 34%,transparent)}
@media(forced-colors:active){dialog.dv{background:Canvas;color:CanvasText}dialog.dv header,dialog.dv footer,dialog.dv .parcel{background:Canvas;color:CanvasText;border-color:CanvasText}dialog.dv .hd,dialog.dv .r.tot{background:none;color:CanvasText}dialog.dv .cta{background:ButtonFace;color:ButtonText;border:1px solid ButtonText}}
`;
if(!customElements.get("bz-cart-drawer"))customElements.define("bz-cart-drawer",BzCartDrawer);
export{BzCartDrawer};
