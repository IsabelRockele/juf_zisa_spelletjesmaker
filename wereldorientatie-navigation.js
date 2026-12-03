/* Shared navigation uses a fixed allowlist; never redirects to a supplied URL. */
(()=>{
 const menu='../index.html#wereld';
 const nav=document.createElement('nav');nav.setAttribute('aria-label','Wereldoriëntatie');nav.style.cssText='display:flex;flex-wrap:wrap;gap:12px;max-width:1530px;margin:auto;padding:14px 28px;font:16px Arial';
 const items=[['← Terug naar de spelletjesmaker',menu],['Onze wereldbol','../wereldbol/index.html'],['Zon en planeten','../zon-en-planeten/index.html']];
 for(const [text,href] of items){const a=document.createElement('a');a.textContent=text;a.href=href;a.style.cssText='color:inherit;padding:12px 16px;border:1px solid #8da7b866;border-radius:12px;text-decoration:none;line-height:1.4';if(href===menu){a.style.cssText+=';background:#ffcf56;color:#302600;border:2px solid #d5a121;font-weight:700;box-shadow:0 3px 8px #0002';}nav.append(a);}
 document.body.prepend(nav);
})();
