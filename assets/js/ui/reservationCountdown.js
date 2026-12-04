export function startCountdown(el, expiresAt, demoNow=()=>Date.now()){
  const tick=()=>{ const ms=expiresAt-demoNow(); if(ms<=0){ el.textContent='Expired'; return; }
    const h=Math.floor(ms/3600000), m=Math.floor((ms%3600000)/60000), s=Math.floor((ms%60000)/1000);
    el.textContent=`${h}h ${m}m ${s}s`;
  };
  tick(); const id=setInterval(tick,1000); return ()=>clearInterval(id);
}
export function isExpired(expiresAt, now=Date.now()){ return now>=expiresAt; }
