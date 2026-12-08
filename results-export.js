async function exportResultsJsonForSite(){
  const source=state.history[state.history.length-1]||{runners:state.runners,results:state.results,config:state.config};
  const results=source.results||[];
  const rows=source.runners.filter(r=>results.some(z=>z.runnerId===r.id))
    .sort((a,b)=>results.find(z=>z.runnerId===a.id).time-results.find(z=>z.runnerId===b.id).time)
    .map((r,i)=>{const z=results.find(x=>x.runnerId===r.id);return {
      id:'m22-'+String(r.bib).padStart(3,'0'), nome:r.name, peito:String(r.bib).padStart(3,'0'), sexo:r.sex,
      categoria:`${r.sex==='M'?'Masculino':'Feminino'} ${r.age==='30orless'?'até 30 anos':'acima de 30 anos'}`,
      tempo:short(z.time), ritmo:paceFmt(z.time/1000/source.config.distance), posicao:i+1
    }});
  const json=JSON.stringify(rows,null,2),name='m22-resultados.json';
  const file=new File([json],name,{type:'application/json'});
  try{
    if(navigator.share&&(!navigator.canShare||navigator.canShare({files:[file]}))){
      await navigator.share({title:'Resultados M22 RUN',text:'Arquivo de resultados da corrida.',files:[file]});
      toast('Arquivo JSON pronto para salvar ou enviar.');
      return;
    }
  }catch(e){if(e.name==='AbortError')return}
  const url=URL.createObjectURL(file),a=document.createElement('a');
  a.href=url;a.download=name;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(url);a.remove()},3000);
  toast('Se não baixar, toque no menu do navegador e escolha Baixar.');
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b?.dataset.action==='resultsJson')exportResultsJsonForSite()});

const SUPABASE_URL='https://xhdmobgwjokaqkwsxwdz.supabase.co';
const SUPABASE_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhoZG1vYmd3am9rYXFrd3N4d2R6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY3MjQ4OTIsImV4cCI6MjExMjMwMDg5Mn0.TN9YL8uFYkf3OIYtoZCdbyShUm2-QTXN2Yr6RevtnOk';
async function syncResultsToSupabase(){
  const source=state.history[state.history.length-1]||{runners:state.runners,results:state.results,config:state.config};
  const results=source.results||[];
  const session=authUser?.(),user_id=session?.user?.id;
  const rows=source.runners.filter(r=>results.some(z=>z.runnerId===r.id)).sort((a,b)=>results.find(z=>z.runnerId===a.id).time-results.find(z=>z.runnerId===b.id).time).map((r,i)=>{const z=results.find(x=>x.runnerId===r.id);return {id:'m22-'+String(r.bib).padStart(3,'0'),user_id,nome:r.name,peito:String(r.bib).padStart(3,'0'),sexo:r.sex,categoria:`${r.sex==='M'?'Masculino':'Feminino'} ${r.age==='30orless'?'até 30 anos':'acima de 30 anos'}`,tempo:short(z.time),ritmo:paceFmt(z.time/1000/source.config.distance),posicao:i+1}});
  if(!rows.length){toast('Nenhum resultado finalizado para enviar.');return}
  if(!session?.access_token){toast('Faça login para sincronizar os dados.');return}try{const headers={apikey:SUPABASE_KEY,Authorization:`Bearer ${session.access_token}`,Prefer:'resolution=merge-duplicates,return=minimal','Content-Type':'application/json'};const response=await fetch(`${SUPABASE_URL}/rest/v1/resultados_m22`,{method:'POST',headers,body:JSON.stringify(rows)});if(!response.ok)throw new Error(await response.text());const payload={user_id:session.user.id,dados:{config:state.config,runners:state.runners,results:state.results,history:state.history},atualizado_em:new Date().toISOString()};const saved=await fetch(`${SUPABASE_URL}/rest/v1/m22_app_data`,{method:'POST',headers,body:JSON.stringify(payload)});if(!saved.ok)throw new Error(await saved.text());toast('Corredores, ranking e histórico sincronizados.')}catch(e){toast('Não foi possível sincronizar. Verifique a conexão.');console.error(e)}
}
function addSupabaseButton(){document.querySelectorAll('[data-action="resultsJson"]').forEach(old=>{if(old.parentElement.querySelector('[data-action="syncSupabase"]'))return;const b=old.cloneNode(true);b.dataset.action='syncSupabase';b.textContent='Enviar resultados ao site';old.parentElement.appendChild(b)})}
new MutationObserver(addSupabaseButton).observe(document.body,{childList:true,subtree:true});addSupabaseButton();
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b?.dataset.action==='syncSupabase')syncResultsToSupabase()});

async function syncResultsToSupabase(){let session=authUser?.();if(!session?.access_token){toast('Faça login para sincronizar os dados.');return}try{if(session.refresh_token){const refreshed=await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`,{method:'POST',headers:{apikey:SUPABASE_KEY,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:session.refresh_token})});if(refreshed.ok){session=await refreshed.json();localStorage.setItem(AUTH_TOKEN_KEY,JSON.stringify(session))}}const headers={apikey:SUPABASE_KEY,Authorization:`Bearer ${session.access_token}`,Prefer:'resolution=merge-duplicates,return=minimal','Content-Type':'application/json'};const payload={user_id:session.user.id,dados:{config:state.config,runners:state.runners,results:state.results,history:state.history},atualizado_em:new Date().toISOString()};const response=await fetch(`${SUPABASE_URL}/rest/v1/m22_app_data`,{method:'POST',headers,body:JSON.stringify(payload)});if(!response.ok)throw new Error(await response.text());toast('Corredores, ranking e histórico sincronizados.')}catch(e){toast('Erro Supabase: '+String(e.message).slice(0,80));console.error(e)}}
