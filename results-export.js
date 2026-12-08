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
  const dataUrl='data:application/json;charset=utf-8,'+encodeURIComponent(json);
  const a=document.createElement('a');a.href=dataUrl;a.download=name;a.target='_blank';a.rel='noopener';
  document.body.appendChild(a);a.click();setTimeout(()=>a.remove(),3000);
  const box=document.createElement('div');box.className='json-export-box';box.innerHTML=`<h3>Resultados prontos</h3><p>Se o download não aparecer, copie o conteúdo abaixo e salve como <b>${name}</b>.</p><textarea readonly>${esc(json)}</textarea><div class="actions"><button class="btn lime" id="copyResultsJson">Copiar JSON</button><button class="btn outline" id="openResultsJson">Abrir arquivo</button></div>`;
  const modalEl=$('#modal');modalEl.innerHTML='<div class="modal-card"><div class="modal-head"><h2>Exportar resultados</h2><button class="close" data-action="close">×</button></div></div>';modalEl.querySelector('.modal-card').appendChild(box);modalEl.classList.remove('hidden');
  $('#copyResultsJson').onclick=async()=>{try{await navigator.clipboard.writeText(json);toast('JSON copiado.');}catch(e){const t=box.querySelector('textarea');t.focus();t.select();document.execCommand('copy');toast('JSON copiado.')}};
  $('#openResultsJson').onclick=()=>window.open(dataUrl,'_blank');
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b?.dataset.action==='resultsJson')exportResultsJsonForSite()});
