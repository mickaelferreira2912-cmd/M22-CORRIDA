const SYNC_URL='https://xhdmobgwjokaqkwsxwdz.supabase.co';
const SYNC_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhoZG1vYmd3am9rYXFrd3N4d2R6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY3MjQ4OTIsImV4cCI6MjExMjMwMDg5Mn0.TN9YL8uFYkf3OIYtoZCdbyShUm2-QTXN2Yr6RevtnOk';
async function loadSyncedResults(){
  const session=authUser?.();if(!session?.access_token||!session.user?.id)return;
  try{const r=await fetch(`${SYNC_URL}/rest/v1/resultados_m22?select=*&user_id=eq.${encodeURIComponent(session.user.id)}&order=posicao.asc`,{headers:{apikey:SYNC_KEY,Authorization:`Bearer ${session.access_token}`}});if(!r.ok)return;const remote=await r.json();if(!remote.length)return;
    const remoteRunners=remote.map(x=>({id:'remote-'+x.id,name:x.nome,bib:x.peito,sex:x.sexo,age:x.categoria.includes('acima')?'over30':'30orless'}));
    state.runners=state.runners.filter(r=>!remote.some(x=>String(x.peito)===String(r.bib))).concat(remoteRunners);
    state.results=state.results.filter(z=>state.runners.some(r=>r.id===z.runnerId&&!String(r.id).startsWith('remote-')));
    remote.forEach(x=>{const r=remoteRunners.find(a=>a.bib===x.peito);const p=x.tempo.split(':').map(Number);const time=((p[0]*60+p[1])*60+p[2])*1000;state.results.push({runnerId:r.id,time,order:x.posicao})});state.seq=state.results.length;save();render();toast('Dados sincronizados.');
  }catch(e){console.warn('Sincronização indisponível',e)}
}
setTimeout(loadSyncedResults,500);
