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
const SUPABASE_KEY='sb_publishable_EzTEfQvSDK0K_JuA20O6Tg_SUoWZRuk';
async function syncResultsToSupabase(){
  const source=state.history[state.history.length-1]||{runners:state.runners,results:state.results,config:state.config};
  const results=source.results||[];
  const rows=source.runners.filter(r=>results.some(z=>z.runnerId===r.id)).sort((a,b)=>results.find(z=>z.runnerId===a.id).time-results.find(z=>z.runnerId===b.id).time).map((r,i)=>{const z=results.find(x=>x.runnerId===r.id);return {id:'m22-'+String(r.bib).padStart(3,'0'),nome:r.name,peito:String(r.bib).padStart(3,'0'),sexo:r.sex,categoria:`${r.sex==='M'?'Masculino':'Feminino'} ${r.age==='30orless'?'até 30 anos':'acima de 30 anos'}`,tempo:short(z.time),ritmo:paceFmt(z.time/1000/source.config.distance),posicao:i+1}});
  if(!rows.length){toast('Nenhum resultado finalizado para enviar.');return}
  try{const response=await fetch(`${SUPABASE_URL}/rest/v1/resultados_m22`,{method:'POST',headers:{apikey:SUPABASE_KEY,Authorization:`Bearer ${SUPABASE_KEY}`,Prefer:'resolution=merge-duplicates,return=minimal','Content-Type':'application/json'},body:JSON.stringify(rows)});if(!response.ok)throw new Error(await response.text());toast('Resultados enviados ao site.')}catch(e){toast('Não foi possível enviar ao site. Verifique a conexão.');console.error(e)}
}
function addSupabaseButton(){document.querySelectorAll('[data-action="resultsJson"]').forEach(old=>{if(old.parentElement.querySelector('[data-action="syncSupabase"]'))return;const b=old.cloneNode(true);b.dataset.action='syncSupabase';b.textContent='Enviar resultados ao site';old.parentElement.appendChild(b)})}
new MutationObserver(addSupabaseButton).observe(document.body,{childList:true,subtree:true});addSupabaseButton();
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b?.dataset.action==='syncSupabase')syncResultsToSupabase()});
