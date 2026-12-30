// Bewaar de keuzes als klikken op de oorspronkelijke tabs, ook bij het heropenen.
function toonGetalmenu(doc,session){
  const list=document.getElementById('getalOnderdeel');
  const bar=doc.getElementById(session.part.startsWith('g')?'vakken':'sidebarTabs');
  const palette=['#dff4e9 #155443','#f3dfeb #7a3b63','#fce4d2 #804220','#eee4fb #5b3685','#fff0c7 #795419','#d7eff8 #205870','#f9deda #823c3b','#e8f4cd #416124','#ffe6b6 #754914','#dfefff #275d85','#f9d7bb #733c1e','#cbefe9 #135e58','#f7dbf7 #713774','#e0e2fc #43427e','#e8dcfa #5b3685','#ffefb9 #795419'];
  function sync(){
    if(!session.frame.isConnected)return;
    const entries=[];
    Array.from(bar.children).forEach((tab,i)=>{
      if(!tab.matches('.sidebar-tab,#vakken button')||tab.hidden||tab.style.display==='none')return;
      const title=Array.from(tab.childNodes,n=>n.textContent).join(' ').trim().replace(/^[^\p{L}\d]+/u,'').replace(/\s+/g,' ');
      const opt=new Option(title,String(i),false,tab.matches('.active,[aria-pressed=true]'));
      const [bg,fg]=palette[i%palette.length].split(' ');
      opt.style.backgroundColor=bg;
      opt.style.color=fg;
      entries.push(opt);
    });
    list.replaceChildren(...entries);
    list.disabled=!entries.length;
    const active=list.selectedOptions[0];
    if(active){
      list.style.backgroundColor=active.style.backgroundColor;
      list.style.color=active.style.color;
    }
  }
  list.onchange=()=>{
    if(!session.frame.isConnected||session.busy)return;
    const tab=bar.children[list.value];
    if(!tab||tab.hidden)return;
    session.steps.push({id:bar.id,path:[Number(list.value)],event:'click'});
    tab.click();
    const panel=doc.querySelector('.sidebar-content');
    if(panel)panel.scrollTop=0;
    sync();
  };
  new MutationObserver(sync).observe(bar,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','aria-pressed']});
  sync();
}
