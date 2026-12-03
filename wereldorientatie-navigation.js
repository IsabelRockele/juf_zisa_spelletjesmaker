/* Shared navigation uses a fixed allowlist; never redirects to a supplied URL. */
(()=>{
 const menu='../index.html#wereld';
 const nav=document.createElement('nav');nav.setAttribute('aria-label','Wereldoriëntatie');nav.style.cssText='display:flex;flex-wrap:wrap;gap:12px;max-width:1530px;margin:auto;padding:14px 28px;font:16px Arial';
 const items=[['Wereldoriëntatie',menu],['Onze wereldbol','../wereldbol/index.html'],['Zon en planeten','../zon-en-planeten/index.html']];
 for(const [text,href] of items){const a=document.createElement('a');a.textContent=text;a.href=href;a.style.cssText='color:inherit;padding:9px 12px;border:1px solid #8da7b866;border-radius:10px;text-decoration:none';nav.append(a);}
 document.body.prepend(nav);
})();
