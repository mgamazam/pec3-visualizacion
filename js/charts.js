// Primeras escenas: reservas y antelación.
const grupos=['0–7 días','8–30 días','31–90 días','91–180 días','Más de 180 días'];
const nf=new Intl.NumberFormat('es-ES');
const decimal=(n,d=1)=>n.toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d});
const pct=(a,b)=>decimal(100*a/b)+' %';
const city=DATOS.filter(d=>d.hotel==='City Hotel'),resort=DATOS.filter(d=>d.hotel==='Resort Hotel');
const get=(h,g)=>DATOS.find(d=>d.hotel===h&&d.grupo===g),c=get('City Hotel',5);
// Los textos de apoyo pueden eliminarse del HTML sin detener los gráficos.
const put=(id,t)=>{const elemento=document.getElementById(id);if(elemento)elemento.textContent=t;};
document.querySelectorAll('[data-total]').forEach(e=>e.textContent=nf.format(INFO.total));
put('excluidas',nf.format(INFO.excluidas));put('sensibilidad',decimal(INFO.maxDelta,2));put('sensibilidad-tardia',decimal(INFO.maxDeltaTardia,2));
const estados=[['canceladas','Canceladas','Canceled','Se utilizan para calcular la tasa de cancelación y el margen.'],['no_show','No presentados','No-Show','Se incluyen en el total, pero no se consideran cancelaciones explícitas.'],['completadas','Estancias completadas','Check-Out','El cliente llegó y finalizó su estancia.']];
const suma=k=>DATOS.reduce((a,d)=>a+d[k],0);
document.getElementById('estados').innerHTML=estados.map(([k,l,s,t])=>`<div><dt>${nf.format(suma(k))} · ${l}</dt><dd><code>${s}</code>. ${t}</dd></div>`).join('');
put('validacion-fechas',`En las ${nf.format(suma('canceladas'))} cancelaciones del conjunto filtrado no hay fechas ausentes, márgenes negativos ni superiores a la antelación registrada. Se ha comprobado también en los datos originales.`);
const redondeo=Math.round(100*c.canceladas/c.n);
document.getElementById('waffle').innerHTML=Array.from({length:100},(_,i)=>`<span class="${i<redondeo?'c':'e'}" style="--i:${i}"></span>`).join('');
document.getElementById('waffle-relato').innerHTML=`Aproximadamente <strong>${redondeo} se cancelaron</strong> y <strong>${100-redondeo} terminaron en una estancia</strong>.`;
document.getElementById('exactos').innerHTML=`<p class="nota">Cifras exactas · ${nf.format(c.n)} reservas</p><dl class="exactos-grid">${estados.map(([k,l])=>`<div><dt>${l}</dt><dd>${decimal(100*c[k]/c.n,2)} %</dd><small>${nf.format(c[k])} reservas</small></div>`).join('')}</dl>`;
for(const [id,d] of [['corta',city[0]],['larga',c],['rcorta',resort[0]],['rlarga',resort[4]]])put(id,pct(d.canceladas,d.n));
put('diferencia',`${decimal(100*c.canceladas/c.n-100*city[0].canceladas/city[0].n)} puntos porcentuales de diferencia entre los grupos extremos.`);
document.getElementById('bars').innerHTML=city.map(d=>`<div class="fila"><div class="fila-label"><span>${grupos[d.grupo-1]}</span><strong>${pct(d.canceladas,d.n)}</strong></div><div class="track" aria-hidden="true"><div class="bar" style="width:${100*d.canceladas/d.n}%"></div></div></div>`).join('');
document.getElementById('counts').innerHTML='<table><caption>City Hotel: cancelaciones explícitas por antelación</caption><thead><tr><th scope="col">Antelación</th><th scope="col">Canceladas</th><th scope="col">Total</th></tr></thead><tbody>'+city.map(d=>`<tr><th scope="row">${grupos[d.grupo-1]}</th><td>${nf.format(d.canceladas)}</td><td>${nf.format(d.n)}</td></tr>`).join('')+'</tbody></table>';
const scene=document.getElementById('s1'),replay=document.getElementById('replay');let replayTimer;
function repetirTransformacion(){
 clearTimeout(replayTimer);
 const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const finish=()=>{scene.classList.remove('reiniciando');scene.classList.add('revelada');replay.textContent='Volver a ver la transformación ↻';replay.removeAttribute('aria-busy');put('replay-status',`${redondeo} de cada 100 reservas se cancelaron, aproximadamente. Los resultados están visibles.`);};
 if(reduced){finish();return;}
 scene.classList.add('reiniciando');scene.classList.remove('revelada');
 replay.textContent='Reservas registradas…';replay.setAttribute('aria-busy','true');put('replay-status','Mostrando primero las reservas y después su resultado.');
 replayTimer=setTimeout(finish,650);
}
replay.addEventListener('click',repetirTransformacion);
if('IntersectionObserver' in window){const obs=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){if(e.target.id==='s1')e.target.classList.add('revelada');document.querySelectorAll('nav a').forEach(a=>{if(a.getAttribute('href')==='#'+e.target.id)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current')})}})},{threshold:0.15});document.querySelectorAll('.scene').forEach(e=>obs.observe(e))}else scene.classList.add('revelada');

;

// Escena 3: comparación de hoteles. La comparación temporal se presenta en escena 4.
(() => {
 const host=document.getElementById('compare');
 let selected={hotel:'City Hotel',grupo:5};
 const categories=[['canceladas','Canceladas','var(--cancel)'],['no_show','No presentados','var(--noshow)'],['completadas','Estancias completadas','var(--complete)']];
 host.innerHTML='<p class="nota">Pasa el ratón o enfoca una barra para consultar sus cifras. Selecciónala para ver los tres resultados de ese grupo.</p><div id="interactive-bars"></div><div id="bar-info" class="bar-info" role="status" aria-live="polite"></div><div id="linked-result" aria-live="polite"></div>';
 const chart=host.querySelector('#interactive-bars'),info=host.querySelector('#bar-info'),detail=host.querySelector('#linked-result');
 function inspect(d){info.innerHTML=`<strong>${d.hotel} · ${grupos[d.grupo-1]}</strong><br>Canceladas: <strong>${pct(d.canceladas,d.n)}</strong><br>${nf.format(d.canceladas)} de ${nf.format(d.n)} reservas.`;}
 function drawDetail(){const d=get(selected.hotel,selected.grupo);
 detail.innerHTML=`<div class="selected-caption">GRUPO SELECCIONADO</div><h3>${d.hotel} - ${grupos[d.grupo-1]}</h3><p class="nota">${nf.format(d.n)} reservas. Este total es el denominador de los tres resultados.</p><div class="outcome-stack" aria-hidden="true">${categories.map(([k,l,color])=>`<span style="width:${100*d[k]/d.n}%;background:${color}"></span>`).join('')}</div><dl class="outcome-values">${categories.map(([k,l,color])=>`<div><dt><i style="background:${color}" aria-hidden="true"></i>${l}</dt><dd><strong>${pct(d[k],d.n)}</strong><span>${nf.format(d[k])} reservas</span></dd></div>`).join('')}</dl>`;
 }
 chart.innerHTML='<p class="metric-title">Canceladas / todas las reservas</p><div class="chart-axis" aria-hidden="true"><span>0 %</span><span>50 %</span><span>100 %</span></div>'+grupos.map((label,i)=>`<div class="interactive-group"><div class="fila-label">${label}</div>${['City Hotel','Resort Hotel'].map((h,j)=>{const d=get(h,i+1);return `<button type="button" class="interactive-bar" data-hotel="${h}" data-grupo="${i+1}" aria-pressed="${selected.hotel===h&&selected.grupo===i+1}" aria-label="${h}, ${label}: ${pct(d.canceladas,d.n)}. Seleccionar grupo"><span class="hotel-short">${j?'Resort':'City'}</span><span class="interactive-track" aria-hidden="true"><span style="width:${100*d.canceladas/d.n}%;background:var(--${j?'resort':'city'})"></span></span><strong>${pct(d.canceladas,d.n)}</strong></button>`}).join('')}</div>`).join('');
 chart.querySelectorAll('button').forEach(button=>{
 const d=get(button.dataset.hotel,Number(button.dataset.grupo));
 button.addEventListener('pointerenter',()=>inspect(d));button.addEventListener('focus',()=>inspect(d));
 button.addEventListener('click',()=>{selected={hotel:d.hotel,grupo:d.grupo};chart.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));inspect(d);drawDetail();});
 });
 inspect(get(selected.hotel,selected.grupo));drawDetail();
})();

;

// Escena 4: mismo denominador en el contraste; solo canceladas en la distribución.
(() => {
 const host=document.getElementById('contrastes');
 const corto=['0–7','8–30','31–90','91–180','>180'];
 host.innerHTML=['City Hotel','Resort Hotel'].map((h,i)=>`<article class="visual contrast-card"><h3 class="hotel-title ${i?'resort-text':'city-text'}">${h}</h3><p class="nota">Porcentaje sobre todas las reservas de cada intervalo</p><p class="series-legend"><span><i class="total-key"></i>Todas las cancelaciones</span><span><i class="late-key"></i>Cancelaciones de última semana</span></p><p id="anotacion-${i}" class="climax-annotation"></p><div class="chart-scroll" role="region" aria-label="Gráfico de ${h}" tabindex="0"><svg id="contrast-${i}" viewBox="0 0 510 350" aria-labelledby="title-${i} desc-${i}"></svg></div><p class="nota axis-caption">Antelación registrada (días)</p><div id="contrast-info-${i}" class="contrast-info" role="status" aria-live="polite"></div></article>`).join('');
 ['City Hotel','Resort Hotel'].forEach((h,index)=>{
  const rows=DATOS.filter(d=>d.hotel===h),svg=document.getElementById(`contrast-${index}`),box=document.getElementById(`contrast-info-${index}`);
  const extremo=rows[4];document.getElementById('anotacion-'+index).innerHTML=`<strong>Más de 180 días de antelación</strong><br><span>${pct(extremo.canceladas,extremo.n)} canceladas</span> · <span>${pct(extremo.tardias,extremo.n)} en la última semana</span>`;
  const xx=i=>55+i*104, yy=v=>290-v*2.5;
  const points=k=>rows.map((d,i)=>`${xx(i)},${yy(100*d[k]/d.n)}`).join(' ');
  svg.innerHTML=`<title id="title-${index}">${h}: cancelaciones totales y de última semana</title><desc id="desc-${index}">Cinco intervalos ordenados con escala común de cero a cien por ciento. Las cancelaciones totales aumentan y las de última semana disminuyen. Cada grupo permite consultar porcentajes y recuentos.</desc>`+
   [0,20,40,60,80,100].map(v=>`<line x1="55" x2="471" y1="${yy(v)}" y2="${yy(v)}" class="grid-line"/><text x="45" y="${yy(v)+5}" text-anchor="end" class="svg-tick">${v}%</text>`).join('')+
   `<polyline points="${points('canceladas')}" class="total-line"/><polyline points="${points('tardias')}" class="late-line"/>`+
   rows.map((d,i)=>`<g class="contrast-point" data-index="${i}" tabindex="0" role="button" aria-pressed="${i===4}" aria-label="${grupos[i]}. Todas: ${pct(d.canceladas,d.n)}; última semana: ${pct(d.tardias,d.n)}. Seleccionar"><rect x="${xx(i)-25}" y="24" width="50" height="280" rx="8" class="point-hit"/><circle cx="${xx(i)}" cy="${yy(100*d.canceladas/d.n)}" r="5" class="total-dot"/><rect x="${xx(i)-4}" y="${yy(100*d.tardias/d.n)-4}" width="8" height="8" class="late-dot"/><text x="${xx(i)}" y="330" text-anchor="middle" class="svg-tick">${corto[i]}</text></g>`).join('');
  const buttons=[...svg.querySelectorAll('.contrast-point')];
  function show(i){const d=rows[i];buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
   box.innerHTML=`<strong>${grupos[i]} · ${nf.format(d.n)} reservas</strong><dl><div><dt>Todas las cancelaciones</dt><dd>${pct(d.canceladas,d.n)} <small>(${nf.format(d.canceladas)})</small></dd></div><div><dt>De última semana</dt><dd>${pct(d.tardias,d.n)} <small>(${nf.format(d.tardias)})</small></dd></div></dl>`;
  }
  buttons.forEach((b,i)=>{['pointerenter','focus','click'].forEach(event=>b.addEventListener(event,()=>show(i)));b.addEventListener('keydown',e=>{
   if(['ArrowRight','ArrowLeft','Home','End'].includes(e.key)){e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?4:(i+(e.key==='ArrowRight'?1:4))%5;buttons[next].focus();}
   if(e.key==='Enter'||e.key===' '){e.preventDefault();show(i);}
  });});show(4);
 });
 const selector=document.getElementById('grupo');
 function drawMargins(){const g=Number(selector.value);
  document.getElementById('margenes').innerHTML=['City Hotel','Resort Hotel'].map((h,j)=>{
   const d=get(h,g),parts=[['0–7 días',d.tardias,'var(--late)'],['8–30 días',d.canceladas-d.tardias-d.mas30,'var(--middle)'],['Más de 30 días',d.mas30,'var(--early)']];
   const principal=g<=2?`${d.mediana} ${d.mediana===1?'día':'días'}`:pct(d.mas30,d.canceladas);
   return `<article class="visual margin-card"><h4 class="hotel-title ${j?'resort-text':'city-text'}">${h}</h4><p class="nota">Antelación: ${grupos[g-1]} · ${nf.format(d.canceladas)} cancelaciones</p><div class="margin-stat">${principal}</div><p>${g<=2?'de margen mediano hasta la llegada.':'de las canceladas deja más de 30 días de margen.'}</p><div class="margin-stack" aria-hidden="true">${parts.map(([l,n,color])=>`<span style="width:${100*n/d.canceladas}%;background:${color}"></span>`).join('')}</div><dl class="margin-legend">${parts.map(([l,n,color])=>`<div><dt><i style="background:${color}" aria-hidden="true"></i>${l}</dt><dd>${pct(n,d.canceladas)} <small>(${nf.format(n)})</small></dd></div>`).join('')}</dl>${g>2?`<p class="nota">Mediana del margen: <strong>${d.mediana} días</strong>.</p>`:`<p class="nota"><strong>${pct(d.mas30,d.canceladas)}</strong> de las canceladas deja más de 30 días de margen. En este intervalo no es posible superar ese plazo.</p>`}</article>`;
  }).join('');
  document.getElementById('limite-grupo').textContent=g<=2?'En estos plazos cortos destacamos la mediana: una reserva registrada con 30 días o menos no puede dejar más de 30 días de margen.':'Los tres tramos cubren todas las cancelaciones del grupo. El día de llegada se incluye en 0–7 días. El margen no mide si se recuperó la venta.';
 }
 selector.addEventListener('change',drawMargins);drawMargins();
})();

;

// Textos cuantitativos de metodología derivados de las comprobaciones en R.
(() => {
 document.querySelectorAll('[data-original]').forEach(e=>e.textContent=nf.format(INFO.original));
 document.getElementById('filtros-aplicados').innerHTML=ROBUSTEZ.filtros.map(f=>`<li>${f.criterio}: ${nf.format(f.excluidas)} reservas.</li>`).join('');
 const rows=ROBUSTEZ.excepcion;
 document.getElementById('excepcion-periodo').innerHTML='<p>En las reservas con llegada prevista en julio–septiembre de 2016 y antelación de 31–90 días, la tasa de cancelación explícita fue:</p><ul>'+rows.map(d=>`<li><strong>${d.hotel}: ${pct(d.canceladas,d.n)}</strong> (${nf.format(d.canceladas)} canceladas de ${nf.format(d.n)} reservas).</li>`).join('')+'</ul><p>En este grupo, Resort presenta una tasa superior a City, al contrario que en la comparación agregada.</p>';
 document.getElementById('sensibilidad-margen').innerHTML=ROBUSTEZ.sensibilidad180.map(d=>`<p><strong>${d.hotel}, más de 180 días:</strong> el porcentaje de canceladas con más de 30 días de margen pasa del ${decimal(d.margen_mas30_original)} % al ${decimal(d.margen_mas30_limpio)} %. La mediana pasa de ${d.mediana_original} a ${d.mediana_limpio} días (original → filtrado).</p>`).join('');
 const esquemas=[...new Set(ROBUSTEZ.alternativas.map(d=>d.esquema))];
 document.getElementById('otros-intervalos').innerHTML='<p>Se probaron también los cortes '+esquemas.map(s=>s.split('_').join(', ')+' días').join(' y ')+'. En ambos hoteles aumenta la tasa total en todos los pasos de esas dos agrupaciones. La tasa de última semana es menor en el extremo de mayor antelación, pero no disminuye en cada paso.</p><ul>'+esquemas.map(s=>{const r=ROBUSTEZ.alternativas.filter(d=>d.esquema===s);return `<li>Cortes ${s.split('_').join(' / ')}: grupo más pequeño de ${nf.format(Math.min(...r.map(d=>d.min_n)))} reservas. Descenso en todos los pasos de la tasa tardía: ${r.map(d=>`${d.hotel}, ${d.tardia_decreciente?'sí':'no'}`).join('; ')}.</li>`;}).join('')+'</ul>';
 document.getElementById('tasa-condicional').innerHTML='<p>En las reservas de más de 180 días:</p><ul>'+ROBUSTEZ.condicional.filter(d=>d.grupo===5).map(d=>`<li><strong>${d.hotel}:</strong> ${nf.format(d.tardias)} cancelaciones tardías entre ${nf.format(d.denominador_restante)} reservas restantes: ${decimal(d.tasa_tardia_restante)} %. Sobre todas las ${nf.format(d.n)} reservas, la tasa es ${decimal(d.tasa_tardia_total)} %.</li>`).join('')+'</ul><p>Con este denominador, la tasa sube de 0–7 a 8–30 días de antelación y después baja en ambos hoteles. El descenso no es uniforme en todos los intervalos.</p>';
})();
