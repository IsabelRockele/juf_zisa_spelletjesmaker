/* Shared navigation uses a fixed allowlist; never redirects to a supplied URL. */
(()=>{
 const requested=new URLSearchParams(location.search).get('edition');
 const edition=['pro','ontdek'].includes(requested)?requested:'';
 const menu=edition?'../'+edition+'/app.html#wereld':'../index.html#wereld';
 const nav=document.createElement('nav');nav.setAttribute('aria-label','Wereldoriëntatie');nav.style.cssText='display:flex;flex-wrap:wrap;gap:8px;max-width:1530px;margin:auto;padding:8px 24px;font:16px Arial';
 const items=[['← Terug naar keuzemenu',menu],['Onze wereldbol','../wereldbol/index.html?v=20261205-7'],['Binnen in de aarde','../wereldbol/aardlagen.html?v=20261205-4'],['Zon en planeten','../zon-en-planeten/index.html?v=20261203-6'],['☀ Zon, aarde en maan','../zon-en-planeten/aarde-en-maan.html?v=20261203-6']];
 for(const [text,href] of items){const a=document.createElement('a');a.textContent=text;a.href=href;if(edition&&href!==menu){const url=new URL(href,location.href);url.searchParams.set('edition',edition);a.href=url.href;}a.style.cssText='color:inherit;padding:9px 12px;border:1px solid #8da7b866;border-radius:12px;text-decoration:none;line-height:1.4';if(href===menu){a.style.cssText+=';background:#0C447C;color:#fff;border:1px solid #0C447C;border-radius:8px;padding:8px 14px;font-size:14px;font-weight:600;display:inline-flex;align-items:center';}if(href.includes('aarde-en-maan.html')){a.style.cssText+=';background:#ffcf56;color:#302600;border:2px solid #d5a121;font-weight:700';}nav.append(a);}
 document.body.prepend(nav);
})();
