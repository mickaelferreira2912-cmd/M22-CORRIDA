function exportResultsJsonForSite(){
  const source=state.history[state.history.length-1]||{runners:state.runners,results:state.results,config:state.config};
  const results=source.results||[];
  const rows=source.runners.filter(r=>results.some(z=>z.runnerId===r.id))
    .sort((a,b)=>results.find(z=>z.runnerId===a.id).time-results.find(z=>z.runnerId===b.id).time)
    .map((r,i)=>{const z=results.find(x=>x.runnerId===r.id);return {
      id:'m22-'+String(r.bib).padStart(3,'0'), nome:r.name, peito:String(r.bib).padStart(3,'0'), sexo:r.sex,
      categoria:`${r.sex==='M'?'Masculino':'Feminino'} ${r.age==='30orless'?'até 30 anos':'acima de 30 anos'}`,
      tempo:short(z.time), ritmo:paceFmt(z.time/1000/source.config.distance), posicao:i+1
    }});
  download('m22-resultados.json',JSON.stringify(rows,null,2),'application/json');
  toast('Resultados JSON exportados para o site.');
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b?.dataset.action==='resultsJson')exportResultsJsonForSite()});
