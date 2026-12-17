const copy={
en:{workspace:'WORKSPACE',overview:'Overview',liveMap:'Live map',traffic:'Congestion probability',parking:'Parking analytics',weather:'Weather intelligence',events:'Events & football',simulator:'Scenario simulator',data:'Data analytics',notifications:'Notifications',settings:'Settings',overviewTitle:'Mobility overview',overviewDesc:'A transparent view of the current demo model and its limitations.',mapTitle:'Location map',mapDesc:'Explore illustrative locations. Marker positions are schematic, not geographic coordinates.',trafficTitle:'Congestion probability',trafficDesc:'Explore transparent, hypothetical congestion probabilities by location, weather, date, and time.',parkingTitle:'Parking analytics',parkingDesc:'Compare simulated outcomes for the listed demo facilities.',weatherTitle:'Weather intelligence',weatherDesc:'Weather controls are hypothetical scenario inputs, not a weather forecast.',eventsTitle:'Events & football',eventsDesc:'No verified event calendar or venue feed is connected.',simulatorTitle:'Scenario simulator',simulatorDesc:'Compare the current assumptions with a baseline scenario.',dataTitle:'Data analytics',dataDesc:'Review registered sources and validate a CSV locally before any future import.',settingsTitle:'Workspace settings',settingsDesc:'Display preferences for this local demo workspace.',analyze:'Analyze scenario',noLive:'SIMULATED DEMO · NOT LIVE',unavailable:'Unavailable'},
az:{workspace:'İŞ SAHƏSİ',overview:'İcmal',liveMap:'Xəritə',traffic:'Tıxac ehtimalı',parking:'Dayanacaq təhlili',weather:'Hava təhlili',events:'Tədbirlər və futbol',simulator:'Ssenari simulyatoru',data:'Məlumat təhlili',notifications:'Bildirişlər',settings:'Parametrlər',overviewTitle:'Şəhər mobilliyinə ümumi baxış',overviewDesc:'Cari demo modelinin və məhdudiyyətlərinin şəffaf icmalı.',mapTitle:'Məkan xəritəsi',mapDesc:'Nümunə məkanlara baxın. Marker mövqeləri coğrafi koordinatlar deyil.',trafficTitle:'Tıxac ehtimalı',trafficDesc:'Məkan, hava, tarix və vaxta görə şəffaf, hipotetik tıxac ehtimalları.',parkingTitle:'Dayanacaq təhlili',parkingDesc:'Demo dayanacaqları üçün simulyasiya nəticələrini müqayisə edin.',weatherTitle:'Hava təhlili',weatherDesc:'Hava parametrləri fərziyyə ssenarisidir, proqnoz deyil.',eventsTitle:'Tədbirlər və futbol',eventsDesc:'Təsdiqlənmiş tədbir təqvimi və məkan məlumatı qoşulmayıb.',simulatorTitle:'Ssenari simulyatoru',simulatorDesc:'Cari fərziyyələri baza ssenarisi ilə müqayisə edin.',dataTitle:'Məlumat təhlili',dataDesc:'Qeydə alınmış mənbələri nəzərdən keçirin və CSV-ni lokal yoxlayın.',settingsTitle:'İş sahəsinin parametrləri',settingsDesc:'Lokal demo iş sahəsinin görünüş seçimləri.',analyze:'Ssenarini təhlil et',noLive:'SİMULYASİYA · CANLI DEYİL',unavailable:'Mövcud deyil'},
ru:{workspace:'РАБОЧАЯ ОБЛАСТЬ',overview:'Обзор',liveMap:'Карта',traffic:'Вероятность пробок',parking:'Анализ парковок',weather:'Анализ погоды',events:'События и футбол',simulator:'Симулятор сценариев',data:'Анализ данных',notifications:'Уведомления',settings:'Настройки',overviewTitle:'Обзор городской мобильности',overviewDesc:'Прозрачный обзор демо-модели и её ограничений.',mapTitle:'Карта объектов',mapDesc:'Иллюстративные объекты. Положения маркеров не являются координатами.',trafficTitle:'Вероятность пробок',trafficDesc:'Прозрачные гипотетические вероятности пробок по месту, погоде, дате и времени.',parkingTitle:'Анализ парковок',parkingDesc:'Сравнение симуляций для демонстрационных парковок.',weatherTitle:'Анализ погоды',weatherDesc:'Погодные параметры — гипотетические сценарии, а не прогноз.',eventsTitle:'События и футбол',eventsDesc:'Проверенный календарь событий или данные о площадках не подключены.',simulatorTitle:'Симулятор сценариев',simulatorDesc:'Сравните текущие параметры с базовым сценарием.',dataTitle:'Анализ данных',dataDesc:'Источники и локальная проверка CSV перед возможным импортом.',settingsTitle:'Настройки рабочей области',settingsDesc:'Настройки отображения локальной демо-среды.',analyze:'Рассчитать сценарий',noLive:'СИМУЛЯЦИЯ · НЕ В РЕАЛЬНОМ ВРЕМЕНИ',unavailable:'Недоступно'}
};
const pageMeta={overview:['overviewTitle','overviewDesc'],map:['mapTitle','mapDesc'],traffic:['trafficTitle','trafficDesc'],parking:['parkingTitle','parkingDesc'],weather:['weatherTitle','weatherDesc'],events:['eventsTitle','eventsDesc'],simulator:['simulatorTitle','simulatorDesc'],data:['dataTitle','dataDesc'],settings:['settingsTitle','settingsDesc']};
const navNames={overview:'overview',map:'liveMap',traffic:'traffic',parking:'parking',weather:'weather',events:'events',simulator:'simulator',data:'data',settings:'settings'};
const state={page:'traffic',language:'en',theme:'dark',collapsed:false,locations:[],sources:[],selected:0,date:'',time:'18:00',traffic:1,weather:0,eventType:0,day:0,horizon:15,layers:{parking:true,traffic:false,events:false,transit:false,weather:false},forecast:null,compare:[0,1,2],compareData:{},weatherData:null,baseline:null,custom:null,search:'',parkingSearch:'',capacityFilter:0,notificationsOpen:false,importResult:null,recent:[],loading:false,congestionInput:{location:'Baku, Azerbaijan',date:'',time:'08:00',fullDay:false,temperatureC:15,weather:'sunny',rainfallMm:null,windSpeedKph:null,eventType:'none',eventDistanceKm:null,latitude:null,longitude:null,hourlyWeather:[],weatherSource:'manual_hypothetical'},congestionResult:null,congestionComparisons:[],congestionBusy:false,congestionError:'',congestionRequestId:0,congestionTimer:null};
const $=selector=>document.querySelector(selector);
const t=key=>(copy[state.language]||copy.en)[key]||copy.en[key]||key;
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const pct=value=>`${Math.round(value*100)}%`;
const hourFromTime=()=>Number((state.time||'18:00').slice(0,2));
const selectedSite=()=>state.locations[state.selected];
const api={
  async get(path){const response=await fetch(path);if(!response.ok)throw new Error(`Request failed (${response.status})`);return response.json()},
  async forecast(payload){const response=await fetch('/api/v1/forecasts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});if(!response.ok){const detail=await response.json().catch(()=>({}));throw new Error(detail.error||`Forecast failed (${response.status})`)}return response.json()},
  async congestion(payload){const response=await fetch('/api/v1/congestion-probability',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});if(!response.ok){const detail=await response.json().catch(()=>({}));throw new Error(detail.error||`Probability calculation failed (${response.status})`)}return response.json()}
};
function bakuDateParts(){
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Baku',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
  const values=Object.fromEntries(parts.map(part=>[part.type,part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}
function bakuTime(){
  return new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Baku',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date());
}
function scenarioPayload(overrides={}){
  const date=new Date(`${state.date||bakuDateParts()}T12:00:00Z`);
  const day=date.getUTCDay()===0||date.getUTCDay()===6?1:0;
  return {i:state.selected,h:hourFromTime(),day,traffic:state.traffic,weather:state.weather,eventType:state.eventType,...overrides};
}
function basePayload(index=state.selected){
  const payload=scenarioPayload({i:index,traffic:1,weather:0,eventType:0});
  return payload;
}
function setTheme(){
  document.body.dataset.theme=state.theme;
  document.querySelector('[data-action="theme"]').setAttribute('aria-label',state.theme==='dark'?'Switch to light theme':'Switch to dark theme');
}
function applyLanguage(){
  document.documentElement.lang=state.language;
  document.querySelectorAll('[data-i18n]').forEach(node=>{node.textContent=t(node.dataset.i18n)});
  $('#globalSearch').placeholder=state.language==='az'?'Nümunə məkanları axtar…':state.language==='ru'?'Поиск демонстрационных объектов…':'Search demo locations…';
  $('#languageSelect').value=state.language;
}
function pageHeading(page,actions=''){
  const [title,description]=pageMeta[page]||pageMeta.overview;
  return `<div class="page-heading"><div><div class="eyebrow">${escapeHtml(t('noLive'))}</div><h1>${escapeHtml(t(title))}</h1><p class="page-description">${escapeHtml(t(description))}</p></div><div class="page-actions">${actions}</div></div>`;
}
function panel(title,body,sub=''){
  return `<section class="panel"><div class="section-title"><h2>${escapeHtml(title)}</h2>${sub?`<p>${escapeHtml(sub)}</p>`:''}</div>${body}</section>`;
}
function metric(title,value,foot,tone=''){
  return `<article class="metric-card"><div class="metric-label">${escapeHtml(title)} <span class="info-tip" title="${escapeHtml(foot)}" aria-label="${escapeHtml(foot)}">ⓘ</span></div><div class="metric-value ${value==='Unavailable'?'unavailable':''}">${escapeHtml(value)}</div><div class="metric-foot">${escapeHtml(foot)}</div>${tone?`<span class="badge ${tone}">${tone==='simulated'?'SIMULATED':tone.toUpperCase()}</span>`:''}</article>`;
}
function empty(title,description){
  return `<div class="empty-state"><span class="nav-icon">⌁</span><strong>${escapeHtml(title)}</strong><p>${escapeHtml(description)}</p></div>`;
}
function forecastHorizonCards(forecast=state.forecast){
  if(!forecast)return empty('Forecast not loaded','Select a demo location and run a scenario to calculate estimates.');
  return `<div class="horizon-grid">${forecast.horizons.map(item=>`<div class="horizon-card"><small>${item.minutes}-minute scenario</small><strong>${pct(item.probabilityAvailable)}</strong><small>At least one space · full ${pct(item.probabilityFull)}</small><small>Expected occupancy ${pct(item.expectedOccupancyRate)}</small><small>95% sampling interval ${pct(item.availabilityInterval95.lower)}–${pct(item.availabilityInterval95.upper)}</small></div>`).join('')}</div>`;
}
function chartBars(values,selectedHour=hourFromTime()){
  return `<div class="chart-bars" role="group" aria-label="Simulated availability by arrival hour">${values.map((value,index)=>`<button class="chart-bar ${index===selectedHour?'selected':''}" style="height:${Math.max(3,Math.round(value*100))}%" title="${String(index).padStart(2,'0')}:00 · ${pct(value)} simulated" aria-label="Set arrival time to ${String(index).padStart(2,'0')}:00, simulated probability ${pct(value)}" data-action="hour" data-hour="${index}">${index%3===0?`<span>${String(index).padStart(2,'0')}</span>`:''}</button>`).join('')}</div>`;
}
const mapSvg=`<svg class="map-art" viewBox="0 0 700 460" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="roads" width="98" height="75" patternUnits="userSpaceOnUse" patternTransform="rotate(-19)"><rect width="98" height="75" fill="#101c2c"/><path d="M0 0H98V75H0Z M40 0V75M0 35H98" fill="none" stroke="#273951" stroke-width="5"/><path d="M9 11H28V25H9ZM52 45H85V65H52Z" fill="#182a3e"/></pattern></defs><rect width="700" height="460" fill="url(#roads)"/><path d="M15 140L105 112L128 180L45 208Z M410 40L520 12L533 60L430 90Z M22 370L125 325L143 390L46 430Z" fill="#123d3b"/><path d="M0 305L310 198L700 59M138 0L238 260L340 460M0 109L195 90L421 210L700 122M360 0L406 162L540 280" fill="none" stroke="#344963" stroke-width="12"/><path d="M700 184Q440 227 320 335T244 480H710Z" fill="#092b43" stroke="#175267" stroke-width="19"/><g fill="#91a9c2" font-size="14" letter-spacing="2"><text x="90" y="220">YASAMAL</text><text x="305" y="135">NASIMI</text><text x="112" y="365">OLD CITY</text><text x="486" y="361" fill="#5eb1d9">CASPIAN SEA</text></g></svg>`;
function mapMarkup(full=false){
  if(!state.locations.length)return empty('Locations unavailable','The API did not return demo locations.');
  const markers=state.layers.parking?state.locations.map((site,index)=>`<button class="map-marker ${index===state.selected?'selected':''}" style="left:${site[1]}%;top:${site[2]}%" data-action="select-site" data-index="${index}" aria-label="Select ${escapeHtml(site[0])}, illustrative availability">${state.forecast&&index===state.selected?pct(state.forecast.probability):'P'}</button>`).join(''):'';
  const layerButtons=[['parking','Parking availability'],['traffic','Traffic risk'],['events','Events'],['transit','Public transport'],['weather','Weather']].map(([key,label])=>`<button class="button ${state.layers[key]?'active':''}" data-action="layer" data-layer="${key}" aria-pressed="${state.layers[key]}">${escapeHtml(label)}</button>`).join('');
  return `<div class="map-canvas ${full?'map-full':''}">${mapSvg}<div class="map-caption">Schematic overview · marker positions are not geographic coordinates</div>${markers}<div class="map-overlay">${layerButtons}<button class="button" data-action="map-search">Open Google Maps search ↗</button></div></div><p class="metric-foot">${['traffic','events','transit','weather'].filter(layer=>state.layers[layer]).length?`Enabled overlays without verified data: ${['traffic','events','transit','weather'].filter(layer=>state.layers[layer]).join(', ')}.`:'Only simulated parking markers are available.'} No real-time layers are connected.</p>`;
}
function locationRows(){
  return state.locations.map((site,index)=>`<button class="site-row ${index===state.selected?'selected':''}" data-action="select-site" data-index="${index}"><span class="status-dot ${index===state.selected?'':'amber'}"></span><span><strong>${escapeHtml(site[0])}</strong><small>Illustrative capacity · ${site[3]} spaces</small></span><span class="row-end">${index===state.selected&&state.forecast?pct(state.forecast.probability):'DEMO'}</span></button>`).join('');
}
function overviewPage(){
  const f=state.forecast;
  const actions=`<span class="badge simulated">ASSUMPTIONS ONLY</span><button class="button primary" data-action="navigate" data-page="traffic">Calculate congestion probability ↗</button>`;
  const metrics=`<div class="grid overview-kpis">${metric('Traffic risk','Unavailable','No road speed or flow observations connected')}${metric('Parking availability',f?pct(f.probability):'Loading…','Monte Carlo scenario; not observed availability','simulated')}${metric('Expected occupancy',f?pct(f.expectedOccupancyRate):'Loading…','From synthetic demand assumptions','simulated')}${metric('Listed facilities',String(state.locations.length||'—'),'Illustrative sites; verified proximity is unavailable')}${metric('Prediction confidence','Not evaluated','No real labels or model validation metrics')}</div>`;
  const mapPanel=panel('Baku · illustrative location overview',mapMarkup(), 'Click a marker to inspect the selected demo facility.');
  const selected=selectedSite();
  const side=panel('Selected facility',selected?`<div class="metric-value">${escapeHtml(selected[0])}</div><p class="metric-foot">Capacity assumption: ${selected[3]} · current spaces: unavailable</p><div class="notice info"><strong>Demo</strong><span>Availability shown below is generated by a scenario simulator, not a live sensor.</span></div>${f?forecastHorizonCards(f):''}<div class="action-row"><button class="button" data-action="open-site" data-index="${state.selected}">Facility details</button><button class="button" data-action="navigate" data-page="parking">Compare facilities</button></div>`:empty('No facility selected','Select a location on the schematic map.'));
  const chart=panel('Hourly parking scenario',f?`${chartBars(f.hourly)}<div class="chart-legend"><span><i class="swatch"></i>Simulated probability of at least one space</span><span>Not a traffic or occupancy history</span></div>`:empty('Waiting for scenario','Forecast values load from the local simulator.'));
  const recent=state.recent.length?`<div class="site-list">${state.recent.map(item=>`<div class="site-row"><span class="status-dot amber"></span><span><strong>${escapeHtml(item.site)}</strong><small>${new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Baku',hour:'2-digit',minute:'2-digit'}).format(new Date(item.time))} · simulated run</small></span><span class="row-end">${pct(item.probability)}</span></div>`).join('')}</div>`:empty('No scenario runs yet','Run a scenario to record a session-only result.');
  const lower=`<div class="grid grid-2">${panel('Upcoming events',empty('No verified event feed','Event dates, venues, attendance, and match schedules are not connected.'))}${panel('Weather impact',empty('No weather forecast','Weather controls are hypothetical inputs in the scenario simulator.'))}${panel('Recent scenario runs',recent)}${panel('Data source health',`<div class="bar-list"><div class="switch-row"><span>Parking occupancy observations</span><span class="badge warning">Not connected</span></div><div class="switch-row"><span>Traffic observations</span><span class="badge warning">Not connected</span></div><div class="switch-row"><span>Registered public datasets</span><span class="badge simulated">${state.sources.length} metadata records</span></div></div>`)}</div>`;
  return `${pageHeading('overview',actions)}${metrics}<div class="notice"><strong>Data integrity</strong><span>All parking locations, capacities, and demand curves are illustrative. No live parking, road traffic, weather, event, or transport feed is available.</span></div><div class="overview-layout">${mapPanel}<div class="stack">${side}</div></div><div class="stack" style="margin-top:14px">${chart}${lower}</div>`;
}
function mapPage(){
  return `${pageHeading('map',`<button class="button" data-action="map-search">Open Google Maps search ↗</button>`)}<div class="notice info"><strong>Not a live map</strong><span>Parking markers use schematic x/y positions. Traffic, event, transit, and weather layers remain unavailable until verified sources are integrated.</span></div><div class="grid grid-2" style="margin-top:14px">${panel('Layer controls',mapMarkup(true))}${panel('Demo locations',`<div class="site-list">${locationRows()}</div>`)}</div>`;
}
function allocateShares(values,total=100){
  const raw=values.map(value=>value*total),shares=raw.map(Math.floor);
  let remainder=total-shares.reduce((sum,value)=>sum+value,0);
  const order=raw.map((value,index)=>({index,remainder:value-shares[index]})).sort((a,b)=>b.remainder-a.remainder);
  for(let index=0;index<remainder;index++)shares[order[index%order.length].index]++;
  return shares;
}
function displayedCategoryShares(probabilities){
  const grouped=allocateShares([probabilities.low,probabilities.moderate,probabilities.heavy+probabilities.severe]);
  const [heavy,severe]=allocateShares([probabilities.heavy,probabilities.severe],grouped[2]);
  return {low:grouped[0],moderate:grouped[1],heavy,severe,congestion:grouped[2]};
}
function weekdayForDate(date){
  if(!date)return '—';
  return new Intl.DateTimeFormat('en',{weekday:'long',timeZone:'Asia/Baku'}).format(new Date(`${date}T12:00:00Z`));
}
function weatherSourceMarkup(source){
  return source==='open_meteo'?'Open-Meteo hourly forecast · <a href="https://open-meteo.com/en/docs" target="_blank" rel="noopener noreferrer">provider</a>':'manual hypothetical input';
}
function hourLabel(hour){return `${String(hour).padStart(2,'0')}:00`}
function signed(value){return `${value>0?'+':''}${value.toFixed(2)}`}
function probabilityGauge(result){
  const shares=displayedCategoryShares(result.probabilities);
  const probability=shares.congestion;
  return `<section class="probability-hero" aria-live="polite"><div class="probability-gauge" style="--congestion-angle:${probability*3.6}deg" role="img" aria-label="${probability}% hypothetical probability of heavy or severe traffic"><div><strong>${probability}%</strong><span>Heavy + severe</span></div></div><div class="probability-readout"><div class="eyebrow">PRIMARY OUTPUT · ${result.fullDay?'24-HOUR AVERAGE':escapeHtml(result.time||'')}</div><h2>Probability of Traffic Congestion</h2><p><strong>P(congestion) = P(heavy) + P(severe)</strong></p><p class="metric-foot">${escapeHtml(result.congestionDefinition)} ${result.fullDay?'Full-day value is the unweighted mean of 24 hourly scenarios.':''}</p><div class="probability-status"><span class="badge simulated">HYPOTHETICAL · NOT A TRAFFIC MODEL</span><span class="metric-foot">Location-specific observations: none</span></div><div class="notice info uncertainty-note"><strong>Scenario sensitivity ${Math.round(result.uncertainty.lower*100)}–${Math.round(result.uncertainty.upper*100)}%</strong><span>This is a sensitivity envelope from changing assumed model score, not a statistical confidence interval.</span></div></div></section>`;
}
function categoryDistribution(result){
  const shares=displayedCategoryShares(result.probabilities);
  const items=[['low','Low traffic'],['moderate','Moderate traffic'],['heavy','Heavy traffic'],['severe','Severe congestion']];
  return `<div class="category-stack" aria-label="Traffic category probabilities sum to 100 percent">${items.map(([key,label])=>`<div class="category-segment ${key}" style="width:${shares[key]}%" title="${label}: ${shares[key]}%" aria-label="${label}: ${shares[key]}%"></div>`).join('')}</div><div class="category-legend">${items.map(([key,label])=>`<div class="category-legend-item"><span class="category-dot ${key}"></span><span>${label}</span><strong>${shares[key]}%</strong></div>`).join('')}<p class="metric-foot">Exclusive categories; displayed shares total 100%. Congestion equals heavy + severe (${shares.congestion}%). Severity cut points are assumptions, not measured road-speed thresholds.</p></div>`;
}
function probabilityBars(items,{label,value='congestionProbability',selected=null}={}){
  if(!items?.length)return empty('No probability results','Calculate a scenario to populate this visualization.');
  return `<div class="probability-bars">${items.map(item=>{const amount=Math.round(item[value]*100),title=label(item);return `<div class="probability-bar-column"><span class="probability-bar-value">${amount}%</span><div class="probability-bar-track"><span class="probability-bar-fill ${item.key||''}" style="height:${Math.max(3,amount)}%"></span></div><span class="probability-bar-label" title="${escapeHtml(title)}">${escapeHtml(title)}</span></div>`}).join('')}</div>`;
}
function hourlyProbabilityChart(result){
  return `<div class="congestion-hours" role="group" aria-label="Hypothetical congestion probability by hour">${result.hourly.map(item=>`<button class="congestion-hour ${item.hour===result.selectedHour?.hour?'selected':''}" data-action="select-congestion-hour" data-hour="${item.hour}" title="${hourLabel(item.hour)} · ${Math.round(item.congestionProbability*100)}% · ${item.weatherLabel}" aria-label="Inspect ${hourLabel(item.hour)}, ${Math.round(item.congestionProbability*100)}% congestion probability, ${item.weatherLabel}"><span class="congestion-hour-fill" style="height:${Math.max(3,item.congestionProbability*100)}%"></span><span class="congestion-hour-label">${item.hour%3===0?String(item.hour).padStart(2,'0'):''}</span></button>`).join('')}</div>`;
}
function probabilityHeatmap(result){
  return `<div class="probability-heatmap" role="group" aria-label="Hypothetical weekday and hourly congestion probability">${result.weeklyHeatmap.map(row=>`<div class="heatmap-row"><strong>${row.day.slice(0,3)}</strong>${row.hours.map(item=>{const value=item.congestionProbability,level=value<.15?1:value<.3?2:value<.45?3:4;return `<span class="heatmap-cell level-${level}" role="img" title="${row.day} ${hourLabel(item.hour)} · ${Math.round(value*100)}% · ${item.weatherLabel}" aria-label="${row.day} ${hourLabel(item.hour)}: ${Math.round(value*100)}% hypothetical congestion"></span>`}).join('')}</div>`).join('')}<div class="heatmap-axis"><span>00</span><span>06</span><span>12</span><span>18</span><span>23</span></div></div><p class="metric-foot">Each row applies weekday/weekend assumptions to the selected weather inputs; it is not historical traffic.</p>`;
}
function tomorrowHourlyTable(result){
  if(!result.fullDay)return '';
  return `<div class="table-wrap tomorrow-table"><table><thead><tr><th>Hour</th><th>P(congestion)</th><th>Weather</th><th>Temp.</th><th>Rain</th><th>Wind</th><th>Rush</th></tr></thead><tbody>${result.hourly.map(item=>`<tr><td><button class="hour-table-link" data-action="select-congestion-hour" data-hour="${item.hour}">${hourLabel(item.hour)}</button></td><td>${Math.round(item.congestionProbability*100)}%</td><td>${escapeHtml(item.weatherLabel)}</td><td>${item.temperatureC}°C</td><td>${item.rainfallMm===null?'—':`${item.rainfallMm} mm`}</td><td>${item.windSpeedKph===null?'—':`${item.windSpeedKph} km/h`}</td><td>${item.rushHour?'Assumed':'—'}</td></tr>`).join('')}</tbody></table></div>`;
}
function factorRows(factors){
  return `<div class="factor-list">${factors.map(factor=>`<div class="factor-item"><div><strong>${escapeHtml(factor.label)}</strong><small>${escapeHtml(factor.explanation)}</small></div><span class="factor-value ${factor.logit>0?'risk-up':factor.logit<0?'risk-down':''}">${signed(factor.logit)}</span></div>`).join('')}</div><p class="metric-foot">Relative scenario-score contributions only; they are not learned coefficients or causal effects.</p>`;
}
function comparisonMarkup(){
  if(!state.congestionComparisons.length)return empty('No saved scenarios','Calculate a condition set, then save it to compare weather, temperature, or time changes.');
  const sorted=[...state.congestionComparisons].sort((a,b)=>b.result.congestionProbability-a.result.congestionProbability);
  const high=sorted[0],low=sorted[sorted.length-1],difference=(high.result.congestionProbability-low.result.congestionProbability)*100;
  const scenarios=state.congestionComparisons;
  const weatherPair=scenarios.flatMap((first,index)=>scenarios.slice(index+1).map(second=>({first,second}))).find(({first,second})=>first.input.date===second.input.date&&first.input.time===second.input.time&&first.input.temperatureC===second.input.temperatureC&&first.input.eventType===second.input.eventType&&first.input.eventDistanceKm===second.input.eventDistanceKm&&first.input.weather!==second.input.weather);
  const timePair=scenarios.flatMap((first,index)=>scenarios.slice(index+1).map(second=>({first,second}))).find(({first,second})=>first.input.date===second.input.date&&first.input.temperatureC===second.input.temperatureC&&first.input.weather===second.input.weather&&first.input.eventType===second.input.eventType&&first.input.eventDistanceKm===second.input.eventDistanceKm&&(first.input.time!==second.input.time||first.input.fullDay!==second.input.fullDay));
  const impact=(label,pair)=>pair?`<span>${label}: <strong>${escapeHtml(pair.first.label)} → ${escapeHtml(pair.second.label)} · ${((pair.second.result.congestionProbability-pair.first.result.congestionProbability)*100>0?'+':'')}${((pair.second.result.congestionProbability-pair.first.result.congestionProbability)*100).toFixed(1)} pp</strong></span>`:`<span>${label}: save a matched pair to isolate this input.</span>`;
  return `<div class="comparison-probability-bars">${scenarios.map(item=>{const share=displayedCategoryShares(item.result.probabilities);return `<div class="comparison-row"><div><strong>${escapeHtml(item.label)}</strong><small>${escapeHtml(item.input.temperatureC)}°C · ${escapeHtml(item.input.weather)} · ${escapeHtml(item.input.fullDay?'Full day':item.input.time)} · ${escapeHtml(item.input.date)}</small></div><div class="comparison-track"><span style="width:${share.congestion}%"></span></div><strong>${share.congestion}%</strong></div>`}).join('')}</div><div class="comparison-summary"><span>Highest: <strong>${escapeHtml(high.label)} · ${Math.round(high.result.congestionProbability*100)}%</strong></span><span>Lowest: <strong>${escapeHtml(low.label)} · ${Math.round(low.result.congestionProbability*100)}%</strong></span><span>Range: <strong>${difference.toFixed(1)} percentage points</strong></span>${impact('Weather change',weatherPair)}${impact('Time change',timePair)}</div>`;
}
function congestionAnalytics(result){
  const temperature=result.analytics.temperature.map(item=>({...item,key:'temperature'}));
  const weather=result.analytics.weather.map(item=>({...item,key:item.weather}));
  const dayType=result.analytics.dayType.map(item=>({...item,key:item.dayType}));
  const hours=result.hourly.map(item=>({...item,key:item.weather}));
  const current=result.selectedHour;
  const tomorrowLabel=result.fullDay?(result.date===tomorrowDate(bakuDateParts())?"Tomorrow's hourly outlook":"Selected date · 24 hours"):"Tomorrow's hourly outlook";
  return `<div class="grid grid-2 congestion-analytics"><section class="panel"><div class="section-title"><h2>${result.fullDay?'Selected-day':'Hourly'} congestion probability</h2><span class="badge simulated">SCENARIO OUTPUTS</span></div><p class="metric-foot">Select “Tomorrow · all hours” to forecast tomorrow · click any hour to inspect its conditions.</p>${hourlyProbabilityChart(result)}${current?`<div class="selected-hour-detail"><strong>${hourLabel(current.hour)} · ${Math.round(current.congestionProbability*100)}% congestion</strong><span>${escapeHtml(current.weatherLabel)} · ${current.temperatureC}°C · ${current.rushHour?'assumed rush hour':'outside assumed rush hour'}</span></div>`:''}</section><section class="panel"><div class="section-title"><h2>${tomorrowLabel}</h2><span class="badge simulated">HYPOTHETICAL UNLESS WEATHER LOADED</span></div><p class="metric-foot">Weather is repeated from manual inputs unless an hourly Open-Meteo forecast is fetched for coordinates.</p><button class="button" data-action="tomorrow-congestion">Tomorrow · all 24 hours</button>${result.fullDay?`<div class="tomorrow-summary"><span>Highest: <strong>${hourLabel(result.mostLikelyCongestedHour.hour)} · ${Math.round(result.mostLikelyCongestedHour.congestionProbability*100)}%</strong></span><span>Lowest: <strong>${hourLabel(result.lowestRiskHour.hour)} · ${Math.round(result.lowestRiskHour.congestionProbability*100)}%</strong></span></div>${tomorrowHourlyTable(result)}`:''}</section><section class="panel heatmap-panel"><div class="section-title"><h2>Hourly probability heatmap</h2><span class="badge simulated">SCENARIO OUTPUTS</span></div>${probabilityHeatmap(result)}</section><section class="panel"><div class="section-title"><h2>Temperature sensitivity</h2><span class="metric-foot">°C · same remaining assumptions</span></div>${probabilityBars(temperature,{label:item=>`${item.temperatureC}°C`})}<p class="metric-foot">Hypothetical model outputs; no local historical relationship was fitted.</p></section><section class="panel"><div class="section-title"><h2>Weather comparison</h2><span class="metric-foot">Same date, time, and event</span></div>${probabilityBars(weather,{label:item=>item.weatherLabel})}<p class="metric-foot">Rain effects can differ by day and hour; these are scenario modifiers, not estimated causal effects.</p></section><section class="panel"><div class="section-title"><h2>Weekday vs weekend</h2><span class="metric-foot">Same selected conditions</span></div>${probabilityBars(dayType,{label:item=>item.dayType==='weekday'?'Weekday assumption':'Weekend assumption'})}<p class="metric-foot">No Baku holiday calendar or observed day-type traffic data is connected.</p></section><section class="panel"><div class="section-title"><h2>Probability distribution</h2><span class="badge simulated">EXCLUSIVE CLASSES</span></div>${categoryDistribution(result)}</section><section class="panel"><div class="section-title"><h2>Baseline vs custom scenarios</h2><button class="button" data-action="save-congestion-scenario">Save current</button></div><p class="metric-foot">Save a result, change an input, and calculate again to build a condition comparison.</p>${comparisonMarkup()}${state.congestionComparisons.length?`<button class="button subtle" data-action="clear-congestion-comparisons">Clear comparisons</button>`:''}</section><section class="panel"><div class="section-title"><h2>What changed the estimate?</h2><span class="badge simulated">ASSUMPTIONS</span></div>${factorRows(result.factors)}</section><section class="panel"><div class="section-title"><h2>Selected-area context</h2><span class="badge warning">NO LIVE TRAFFIC LAYER</span></div><p><strong>${escapeHtml(result.location)}</strong></p><p class="metric-foot">${state.congestionInput.latitude===null?'No coordinates supplied.':'Coordinates '+state.congestionInput.latitude+', '+state.congestionInput.longitude+'; no location-specific traffic observations are available.'}</p><button class="button" data-action="traffic-map-search">Search area in Google Maps ↗</button><p class="metric-foot" style="margin-top:10px">Google Maps API is not configured. This opens a search in a new tab; it does not select or geocode a map point.</p></section></div>`;
}
function trafficPage(){
  const input=state.congestionInput,weatherOptions=[['sunny','Sunny'],['cloudy','Cloudy'],['rainy','Rainy'],['heavy_rain','Heavy rain'],['snowy','Snow']];
  const eventOptions=[['none','None'],['football','Football match'],['concert','Concert'],['public_event','Public event']];
  const result=state.congestionResult;
  const form=`<section class="panel congestion-form"><div class="section-title"><h2>Prediction conditions</h2><span class="badge">Asia/Baku calendar</span></div><div class="form-grid congestion-fields"><label class="field field-wide">Location or address<input id="trafficLocation" type="text" maxlength="160" value="${escapeHtml(input.location)}" placeholder="Search or type an address" autocomplete="street-address"></label><label class="field">Date<input id="trafficDate" type="date" value="${escapeHtml(input.date)}"><small>Day: <strong id="trafficWeekday">${escapeHtml(weekdayForDate(input.date))}</strong></small></label><label class="field">Time<input id="trafficTime" type="time" value="${escapeHtml(input.time||'08:00')}" ${input.fullDay?'disabled':''}><small>${input.fullDay?'Full-day mode analyzes 00:00–23:00':'Rush hour is an assumed weekday profile, not a learned Baku pattern.'}</small></label><label class="field field-check"><span>Time range</span><span><input id="trafficFullDay" type="checkbox" ${input.fullDay?'checked':''}> Analyze full day (24 hours)</span></label><label class="field">Temperature (°C)<input id="trafficTemperature" type="number" step="0.1" min="-50" max="60" value="${escapeHtml(input.temperatureC)}"></label><label class="field">Weather<select id="trafficWeather">${weatherOptions.map(([value,label])=>`<option value="${value}" ${input.weather===value?'selected':''}>${label}</option>`).join('')}</select></label><label class="field">Rainfall amount (mm)<input id="trafficRainfall" type="number" step="0.1" min="0" max="500" value="${input.rainfallMm===null?'':escapeHtml(input.rainfallMm)}" placeholder="Optional"></label><label class="field">Wind speed (km/h)<input id="trafficWind" type="number" step="0.1" min="0" max="300" value="${input.windSpeedKph===null?'':escapeHtml(input.windSpeedKph)}" placeholder="Optional"></label><label class="field">Special event<select id="trafficEvent">${eventOptions.map(([value,label])=>`<option value="${value}" ${input.eventType===value?'selected':''}>${label}</option>`).join('')}</select></label><label class="field">Event distance (km)<input id="trafficEventDistance" type="number" step="0.1" min="0" max="200" value="${input.eventDistanceKm===null?'':escapeHtml(input.eventDistanceKm)}" placeholder="Optional"></label><label class="field">Latitude<input id="trafficLatitude" type="number" step="0.000001" min="-90" max="90" value="${input.latitude===null?'':escapeHtml(input.latitude)}" placeholder="Optional"></label><label class="field">Longitude<input id="trafficLongitude" type="number" step="0.000001" min="-180" max="180" value="${input.longitude===null?'':escapeHtml(input.longitude)}" placeholder="Optional"></label></div><div class="action-row congestion-actions"><button class="button primary" data-action="calculate-congestion" ${state.congestionBusy?'disabled':''}>${state.congestionBusy?'Calculating…':'Calculate Probability'}</button><button class="button" data-action="fetch-weather">Get weather forecast</button><button class="button" data-action="geolocate-traffic">Use my location</button><button class="button subtle" data-action="traffic-map-search">Open Google Maps search ↗</button></div><p class="metric-foot weather-source">Weather source: ${weatherSourceMarkup(input.weatherSource)} · Fetch sends the coordinates above to Open-Meteo.</p><p class="metric-foot">No Google Maps key is configured; address search is external and coordinates can be entered manually. The model has no observed traffic labels or location-level traffic profile.</p><div id="congestionError" aria-live="polite">${state.congestionError?`<div class="notice" role="alert"><strong>Calculation unavailable</strong><span>${escapeHtml(state.congestionError)}</span></div>`:''}</div></section>`;
  const resultPanel=result?probabilityGauge(result):`<section class="panel probability-placeholder"><span class="eyebrow">PRIMARY OUTPUT</span><h2>Probability of Traffic Congestion</h2><p>Enter the conditions and calculate a hypothetical result. It is not a live traffic prediction.</p><button class="button primary" data-action="calculate-congestion">Calculate Probability</button></section>`;
  return `${pageHeading('traffic')}<div class="notice info congestion-warning"><strong>No labelled traffic dataset</strong><span>There are no historical traffic speed/flow observations, event records, or trained/calibrated model. Brier score, log loss, ROC-AUC, precision/recall, and calibration cannot be measured. Outputs are transparent rule-based scenario estimates, not real-world probabilities or measured speed thresholds.</span></div><div class="congestion-top">${form}<div id="congestionResults">${resultPanel}</div></div><div id="congestionAnalytics">${result?`<div class="congestion-support">${congestionAnalytics(result)}</div>`:''}</div>`;
}
function renderCongestionPanels(){
  const results=$('#congestionResults'),analytics=$('#congestionAnalytics');
  if(!results||!analytics)return;
  results.innerHTML=state.congestionResult?probabilityGauge(state.congestionResult):`<section class="panel probability-placeholder"><span class="eyebrow">PRIMARY OUTPUT</span><h2>Probability of Traffic Congestion</h2><p>Enter the conditions and calculate a hypothetical result. It is not a live traffic prediction.</p><button class="button primary" data-action="calculate-congestion">Calculate Probability</button></section>`;
  analytics.innerHTML=state.congestionResult?`<div class="congestion-support">${congestionAnalytics(state.congestionResult)}</div>`:'';
  const error=$('#congestionError');
  if(error)error.innerHTML=state.congestionError?`<div class="notice" role="alert"><strong>Calculation unavailable</strong><span>${escapeHtml(state.congestionError)}</span></div>`:'';
}
function comparisonRows(){
  const selected=state.compare.map(index=>({index,site:state.locations[index],data:state.compareData[index]})).filter(row=>row.site);
  if(!selected.length)return empty('Choose facilities','Select up to three demo facilities for scenario comparison.');
  return `<div class="table-wrap"><table><thead><tr><th>Facility</th><th>Demo capacity</th><th>P(space)</th><th>P(full)</th><th>Expected occupancy</th><th>Provenance</th></tr></thead><tbody>${selected.map(({index,site,data})=>`<tr><td><strong>${escapeHtml(site[0])}</strong></td><td>${site[3]}</td><td>${data?pct(data.probability):'Loading…'}</td><td>${data?pct(data.probabilityFull):'—'}</td><td>${data?pct(data.expectedOccupancyRate):'—'}</td><td><span class="badge simulated">SIMULATED</span></td></tr>`).join('')}</tbody></table></div>`;
}
function parkingPage(){
  const query=state.parkingSearch.toLowerCase(),threshold=Number(state.capacityFilter||0);
  const filtered=state.locations.map((site,index)=>({site,index})).filter(({site})=>site[0].toLowerCase().includes(query)&&site[3]>=threshold);
  const chips=filtered.map(({site,index})=>`<button class="compare-chip ${state.compare.includes(index)?'selected':''}" data-action="compare" data-index="${index}" aria-pressed="${state.compare.includes(index)}">${escapeHtml(site[0])} · ${site[3]}</button>`).join('');
  const chart=state.compare.map(index=>({site:state.locations[index],data:state.compareData[index]})).filter(row=>row.site&&row.data);
  return `${pageHeading('parking')}<div class="grid grid-4">${metric('Probability of finding space',state.forecast?pct(state.forecast.probability):'Loading…','Scenario simulation only','simulated')}${metric('Probability facility is full',state.forecast?pct(state.forecast.probabilityFull):'Loading…','Complement of simulated availability','simulated')}${metric('Expected occupancy',state.forecast?pct(state.forecast.expectedOccupancyRate):'Loading…','Expected occupancy under demo assumptions','simulated')}${metric('Observed spaces available','Unavailable','No occupancy observations connected')}</div><section class="panel" style="margin-top:14px"><div class="section-title"><h2>Facility filters</h2><p>Filters apply to the demo location list.</p></div><div class="toolbar"><label class="field">Search facility<input id="parkingSearch" type="search" value="${escapeHtml(state.parkingSearch)}" placeholder="Name"></label><label class="field">Minimum demo capacity<select id="capacityFilter"><option value="0">Any capacity</option><option value="100" ${threshold===100?'selected':''}>100+ spaces</option><option value="300" ${threshold===300?'selected':''}>300+ spaces</option></select></label></div><div class="compare-list">${chips||'<span class="metric-foot">No locations match the current filters.</span>'}</div></section><div class="grid grid-2" style="margin-top:14px">${panel('Compare up to three facilities',comparisonRows(),'All values are generated by the same selected scenario.')}${panel('Scenario availability comparison',chart.length?`<div class="bar-list">${chart.map(({site,data})=>`<div class="bar-row"><span>${escapeHtml(site[0])}</span><div class="bar-track"><div class="bar-fill" style="width:${data.probability*100}%"></div></div><strong>${pct(data.probability)}</strong></div>`).join('')}</div>`:empty('Comparison pending','Select up to three facilities.'))}</div>`;
}
function weatherPage(){
  const names=['Clear','Rain','Snow'];
  return `${pageHeading('weather')}<div class="notice"><strong>Hypothetical inputs</strong><span>No current conditions or forecast provider is connected. These controls only alter the local parking scenario model.</span></div><div class="grid grid-2" style="margin-top:14px">${panel('Scenario weather',`<div class="horizon-options">${names.map((name,index)=>`<button class="button ${state.weather===index?'active':''}" data-action="weather" data-index="${index}">${name}</button>`).join('')}</div><p class="metric-foot" style="margin-top:12px">Temperature, rainfall probability, and wind are unavailable without an observed weather feed.</p>`)}${panel('Parking response by weather assumption',state.weatherData?`<div class="bar-list">${names.map((name,index)=>{const data=state.weatherData[index];return `<div class="bar-row"><span>${name}${index===state.weather?' · selected':''}</span><div class="bar-track"><div class="bar-fill ${index?'amber':''}" style="width:${data.probability*100}%"></div></div><strong>${pct(data.probability)}</strong></div>`}).join('')}</div><p class="metric-foot">Simulated chance of at least one space. These are not weather predictions.</p>`:empty('Calculating scenarios','The simulator compares clear, rain, and snow assumptions.'))}</div><div class="grid grid-2" style="margin-top:14px">${panel('Weather observation',empty('No forecast available','Actual temperature, wind, and precipitation are unavailable.'))}${panel('Interpretation',`<div class="notice info"><strong>Model limitation</strong><span>Weather coefficients are synthetic, are not calibrated against observed parking, and should not be used for operational decisions.</span></div>`)}</div>`;
}
function eventsPage(){
  const eventNames=['No additional event','Concert (hypothetical)','Festival (hypothetical)'];
  return `${pageHeading('events')}<div class="notice"><strong>No verified event feed</strong><span>Upcoming football fixtures, concerts, attendance, event venues, and dates are not available in this repository. No schedule is fabricated.</span></div><div class="grid grid-2" style="margin-top:14px">${panel('Upcoming events',empty('No verified events','A verified calendar and permitted event-location data are required before events can be shown on a map.'))}${panel('Hypothetical event impact',`<label class="field">Scenario event<select id="eventScenario">${eventNames.map((name,index)=>`<option value="${index}" ${state.eventType===index?'selected':''}>${name}</option>`).join('')}</select></label><p class="metric-foot" style="margin-top:12px">The simulator supports generic event-demand modifiers only. It does not represent a football match or a specific venue.</p><div class="action-row"><button class="button primary" data-action="analyze">${escapeHtml(t('analyze'))}</button><button class="button" data-action="navigate" data-page="simulator">Open scenario builder</button></div>${state.forecast?`<div class="metric-value" style="margin-top:16px">${pct(state.forecast.probability)}</div><p class="metric-foot">Simulated parking-space probability for current controls.</p>`:''}`)}</div>`;
}
function simulatorPage(){
  const eventNames=['None','Concert (hypothetical)','Festival (hypothetical)'];
  const resultCard=(title,result)=>`<section class="panel"><div class="section-title"><h2>${title}</h2><span class="badge simulated">SIMULATED</span></div>${result?`<div class="metric-value">${pct(result.probability)}</div><p class="metric-foot">Chance of at least one free space · full ${pct(result.probabilityFull)} · occupancy ${pct(result.expectedOccupancyRate)}</p>${forecastHorizonCards(result)}`:empty('Run analysis','Results are generated when you analyze the scenario.')}</section>`;
  return `${pageHeading('simulator',`<button class="button primary" data-action="analyze">${escapeHtml(t('analyze'))}</button>`)}<div class="notice"><strong>Demo model</strong><span>No trained ML model or observed labels are used. Results are hypothetical outputs from the existing statistical simulator.</span></div><div class="grid grid-2" style="margin-top:14px"><section class="panel"><div class="section-title"><h2>Custom scenario</h2><span class="badge">Asia/Baku time</span></div><div class="form-grid"><label class="field">Location<select id="scenarioLocation">${state.locations.map((site,index)=>`<option value="${index}" ${state.selected===index?'selected':''}>${escapeHtml(site[0])}</option>`).join('')}</select></label><label class="field">Weather assumption<select id="scenarioWeather"><option value="0" ${state.weather===0?'selected':''}>Clear</option><option value="1" ${state.weather===1?'selected':''}>Rain</option><option value="2" ${state.weather===2?'selected':''}>Snow</option></select></label><label class="field">Traffic demand input<select id="scenarioTraffic"><option value="0" ${state.traffic===0?'selected':''}>Light</option><option value="1" ${state.traffic===1?'selected':''}>Moderate</option><option value="2" ${state.traffic===2?'selected':''}>Heavy</option></select></label><label class="field">Event assumption<select id="scenarioEvent">${eventNames.map((name,index)=>`<option value="${index}" ${state.eventType===index?'selected':''}>${name}</option>`).join('')}</select></label><label class="field">Forecast horizon<div class="horizon-options">${[15,30,60].map(minutes=>`<button class="button ${state.horizon===minutes?'active':''}" data-action="horizon" data-minutes="${minutes}">${minutes}m</button>`).join('')}</div></label><label class="field">Selected date and arrival time<span class="metric-foot">${escapeHtml(state.date)} · ${escapeHtml(state.time)} Baku time (top bar)</span></label></div></section>${panel('Factors in this run',`<div class="switch-row"><span>Parking capacity / baseline</span><span class="badge simulated">Illustrative</span></div><div class="switch-row"><span>Weather / event / traffic</span><span class="badge simulated">User assumptions</span></div><div class="switch-row"><span>Observed occupancy / trained ML</span><span class="badge warning">Not used</span></div>`)}</div><div class="grid grid-2" style="margin-top:14px">${resultCard('Baseline · normal / moderate / no event',state.baseline)}${resultCard('Custom scenario',state.custom)}</div>${state.baseline&&state.custom?`<section class="panel" style="margin-top:14px"><div class="section-title"><h2>Difference from baseline</h2><span class="badge simulated">Percentage points</span></div><div class="metric-value ${state.custom.probability>=state.baseline.probability?'':'unavailable'}">${state.custom.probability>=state.baseline.probability?'+':''}${((state.custom.probability-state.baseline.probability)*100).toFixed(1)} pp</div><p class="metric-foot">Difference in simulated availability probability only. It is not a measured real-world impact.</p></section>`:''}`;
}
function dataPage(){
  const sources=state.sources.length?`<div class="data-list">${state.sources.map(source=>`<article class="data-card"><div class="data-card-header"><h3>${escapeHtml(source.name)}</h3><span class="badge warning">${escapeHtml(source.status.replaceAll('_',' '))}</span></div><p>${escapeHtml(source.publisher)}</p><div class="data-meta"><span>${escapeHtml(source.format)}</span><span>${escapeHtml(source.geographicScope)}</span><span>License: ${escapeHtml(source.license)}</span></div><p>${escapeHtml(source.dataRole.replaceAll('_',' '))} · Not an occupancy source · raw file not integrated.</p><div class="action-row"><button class="button" data-action="source-details" data-source="${escapeHtml(source.id)}">Details</button><a href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">Open source ↗</a></div></article>`).join('')}</div>`:empty('Catalog unavailable','The metadata endpoint did not return registered sources.');
  const importBox=state.importResult?`<div class="notice ${state.importResult.ok?'info':''}" style="margin-top:12px"><strong>${state.importResult.ok?'CSV validated locally':'CSV validation failed'}</strong><span>${escapeHtml(state.importResult.message)}</span></div>`:'';
  return `${pageHeading('data',`<button class="button" data-action="download-sources">Export catalog CSV</button><button class="button" data-action="upload">Import CSV</button>`)}<div class="notice"><strong>Metadata only</strong><span>Public source records are registered but not downloaded, parsed, or integrated. CSV selection stays in this browser; no file is uploaded or ingested.</span></div><div class="grid grid-2" style="margin-top:14px">${panel(`Dataset catalog · ${state.sources.length} entries`,sources)}${panel('Local CSV validation',`<div class="empty-state"><strong>Choose a CSV file to inspect</strong><p>Checks UTF-8 text, non-empty header/rows, duplicate columns, and consistent column counts. This does not save or upload data.</p><button class="button" data-action="upload">Choose CSV file</button></div>${importBox}<input id="localCsv" type="file" accept=".csv,text/csv" hidden>`)}</div><div class="grid grid-2" style="margin-top:14px">${panel('Historical trends',empty('No validated observations','Vehicle and passenger datasets are metadata-only here. No historical chart is generated from fabricated values.'))}${panel('Data quality',`<div class="switch-row"><span>Raw file validation</span><span class="badge warning">Not run</span></div><div class="switch-row"><span>License review</span><span class="badge warning">Required</span></div><div class="switch-row"><span>Parking occupancy labels</span><span class="badge warning">None</span></div>`)}</div>`;
}
function settingsPage(){
  return `${pageHeading('settings')}<div class="grid grid-2"><section class="panel"><div class="section-title"><h2>Appearance and language</h2></div><label class="field">Language<select id="settingsLanguage"><option value="en" ${state.language==='en'?'selected':''}>English</option><option value="az" ${state.language==='az'?'selected':''}>Azərbaycan dili</option><option value="ru" ${state.language==='ru'?'selected':''}>Русский</option></select></label><div class="switch-row"><span>Color theme</span><button class="button" data-action="theme">${state.theme==='dark'?'Dark · switch to light':'Light · switch to dark'}</button></div></section>${panel('Regional settings',`<div class="switch-row"><span>Timezone</span><strong>Asia/Baku</strong></div><div class="switch-row"><span>Currency</span><strong>AZN</strong></div><p class="metric-foot">No prices or currency conversions are shown in this demo.</p>`)}</div><div class="grid grid-2" style="margin-top:14px">${panel('Account',`<div class="notice info"><strong>Local-only workspace</strong><span>Authentication, user accounts, and roles are not implemented. No personal profile is stored.</span></div>`)}${panel('Data handling',`<div class="switch-row"><span>Demo forecasts</span><span class="badge simulated">Generated on request</span></div><div class="switch-row"><span>Selected CSV file</span><span class="badge">Local validation only</span></div>`)}</div>`;
}
function renderPage(){
  if(!state.locations.length)return `${pageHeading('overview')}<div class="empty-state"><strong>Connecting to the local demo API</strong><p>Location and dataset metadata are loading.</p><div class="progress"><span></span></div></div>`;
  const pages={overview:overviewPage,map:mapPage,traffic:trafficPage,parking:parkingPage,weather:weatherPage,events:eventsPage,simulator:simulatorPage,data:dataPage,settings:settingsPage};
  $('#pageContent').innerHTML=(pages[state.page]||overviewPage)();
  applyLanguage();
  $('#mainNav').querySelectorAll('[data-page]').forEach(button=>{button.classList.toggle('active',button.dataset.page===state.page);button.setAttribute('aria-current',button.dataset.page===state.page?'page':'false')});
}
function renderSearch(){
  const results=$('#searchResults'),query=state.search.trim().toLowerCase();
  if(!query){results.hidden=true;results.innerHTML='';return}
  const matches=state.locations.map((site,index)=>({site,index})).filter(({site})=>site[0].toLowerCase().includes(query)).slice(0,6);
  results.innerHTML=matches.map(({site,index})=>`<button class="search-result" data-action="search-select" data-index="${index}"><span class="status-dot"></span><span>${escapeHtml(site[0])}</span><span class="nav-end">Demo location</span></button>`).join('')||'<div class="search-result">No demo locations match.</div>';
  results.hidden=false;
}
function toast(message){
  const node=document.createElement('div');node.className='toast';node.textContent=message;$('#toastRegion').append(node);setTimeout(()=>node.remove(),3500);
}
function openDrawer(site,index,data){
  const drawer=$('#detailDrawer'),source=data||state.forecast;
  drawer.innerHTML=`<div class="drawer-header"><div><div class="eyebrow">DEMO FACILITY</div><h2>${escapeHtml(site[0])}</h2><p class="page-description">Schematic location only; geographic coordinates are not verified.</p></div><button class="icon-button" data-action="close-drawer" aria-label="Close details">×</button></div><div class="stack">${metric('Illustrative capacity',String(site[3]),'Not verified by an operator')}${metric('Available spaces','Unavailable','No observed occupancy feed connected')}${source?metric('Scenario probability',pct(source.probability),'Simulated estimate only','simulated'):''}${source?metric('Probability facility is full',pct(source.probabilityFull),'Simulated estimate only','simulated'):''}<div class="notice"><strong>Data source</strong><span>Demo model · no live update time · reliability not evaluated.</span></div><button class="button" data-action="map-search" data-index="${index}">Search this area in Google Maps ↗</button><button class="button primary" data-action="navigate" data-page="simulator">Analyze a scenario</button></div>`;
  drawer.hidden=false;drawer.classList.add('open');drawer.setAttribute('aria-hidden','false');$('#drawerBackdrop').hidden=false;
}
function openProfileDrawer(){
  const drawer=$('#detailDrawer');
  drawer.innerHTML=`<div class="drawer-header"><div><div class="eyebrow">LOCAL WORKSPACE</div><h2>ParkSense demo</h2><p class="page-description">No account service is configured.</p></div><button class="icon-button" data-action="close-drawer" aria-label="Close profile">×</button></div><div class="notice info"><strong>Demo profile</strong><span>This is a local workspace label, not a signed-in user account. Authentication and profile storage are not implemented.</span></div>`;
  drawer.hidden=false;drawer.classList.add('open');drawer.setAttribute('aria-hidden','false');$('#drawerBackdrop').hidden=false;
}
function openSourceDrawer(source){
  const drawer=$('#detailDrawer');
  drawer.innerHTML=`<div class="drawer-header"><div><div class="eyebrow">REGISTERED DATASET</div><h2>${escapeHtml(source.name)}</h2><p class="page-description">${escapeHtml(source.publisher)}</p></div><button class="icon-button" data-action="close-drawer" aria-label="Close dataset details">×</button></div><div class="stack">${metric('Import status',source.status.replaceAll('_',' '),'Metadata only; raw data has not been imported')}${metric('Record count','Unavailable','No raw dataset file is available to count')}${metric('Last update','Not verified','Catalog metadata date is not stored here')}${metric('License',source.license,'Review source terms before reuse')}${metric('Geographic scope',source.geographicScope,'From registered metadata')}${metric('Data role',source.dataRole.replaceAll('_',' '),'This source does not provide parking occupancy')}<a class="button" href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">Open publisher page ↗</a></div>`;
  drawer.hidden=false;drawer.classList.add('open');drawer.setAttribute('aria-hidden','false');$('#drawerBackdrop').hidden=false;
}
function closeDrawer(){
  $('#detailDrawer').classList.remove('open');$('#detailDrawer').setAttribute('aria-hidden','true');$('#detailDrawer').hidden=true;$('#drawerBackdrop').hidden=true;
}
function numberOrNull(value){return value===''?null:Number(value)}
function readCongestionForm(){
  const previous=state.congestionInput;
  return {
    location:$('#trafficLocation').value.trim(),date:$('#trafficDate').value,
    time:$('#trafficTime').value||'08:00',fullDay:$('#trafficFullDay').checked,
    temperatureC:numberOrNull($('#trafficTemperature').value),weather:$('#trafficWeather').value,
    rainfallMm:numberOrNull($('#trafficRainfall').value),windSpeedKph:numberOrNull($('#trafficWind').value),
    eventType:$('#trafficEvent').value,eventDistanceKm:numberOrNull($('#trafficEventDistance').value),
    latitude:numberOrNull($('#trafficLatitude').value),longitude:numberOrNull($('#trafficLongitude').value),
    hourlyWeather:previous.hourlyWeather,weatherSource:previous.weatherSource
  };
}
function congestionInputChanged(target){
  if(!target||!target.id?.startsWith('traffic'))return false;
  const previous=state.congestionInput;
  if(['trafficDate','trafficLocation','trafficLatitude','trafficLongitude','trafficTemperature','trafficWeather','trafficRainfall','trafficWind'].includes(target.id)){
    state.congestionInput.hourlyWeather=[];
    state.congestionInput.weatherSource='manual_hypothetical';
  }
  try{state.congestionInput=readCongestionForm()}
  catch(error){state.congestionError=error.message}
  if(target.id==='trafficTime'&&previous.weatherSource==='open_meteo'){
    const condition=previous.hourlyWeather.find(item=>item.hour===Number(state.congestionInput.time.slice(0,2)));
    if(condition){
      Object.assign(state.congestionInput,{temperatureC:condition.temperatureC,weather:condition.weather,rainfallMm:condition.rainfallMm,windSpeedKph:condition.windSpeedKph});
      $('#trafficTemperature').value=condition.temperatureC;$('#trafficWeather').value=condition.weather;
      $('#trafficRainfall').value=condition.rainfallMm;$('#trafficWind').value=condition.windSpeedKph;
    }
  }
  const weekday=$('#trafficWeekday'),time=$('#trafficTime'),source=document.querySelector('.weather-source');
  if(weekday)weekday.textContent=weekdayForDate(state.congestionInput.date);
  if(time)time.disabled=state.congestionInput.fullDay;
  if(source)source.innerHTML=`Weather source: ${weatherSourceMarkup(state.congestionInput.weatherSource)} · Fetch sends the coordinates above to Open-Meteo.`;
  return true;
}
function scheduleCongestionCalculation(){
  clearTimeout(state.congestionTimer);
  state.congestionTimer=setTimeout(()=>calculateCongestion(),260);
}
async function calculateCongestion(input=readCongestionForm()){
  clearTimeout(state.congestionTimer);
  state.congestionInput=input;
  const requestId=++state.congestionRequestId;
  state.congestionBusy=true;state.congestionError='';
  if(state.page!=='traffic'){state.page='traffic';renderPage()}
  else{
    const button=$('[data-action="calculate-congestion"]');
    if(button){button.disabled=true;button.textContent='Calculating…'}
    const error=$('#congestionError');if(error)error.replaceChildren();
  }
  try{
    const result=await api.congestion(input);
    if(requestId!==state.congestionRequestId)return;
    state.congestionResult=result;
  }catch(error){
    if(requestId!==state.congestionRequestId)return;
    state.congestionError=error.message;
  }finally{
    if(requestId===state.congestionRequestId){
      state.congestionBusy=false;
      if(state.page==='traffic'){
        renderCongestionPanels();
        const button=$('[data-action="calculate-congestion"]');
        if(button){button.disabled=false;button.textContent='Calculate Probability'}
      }
    }
  }
}
function weatherFromCode(code){
  if(code===0)return 'sunny';
  if([1,2,3,45,48].includes(code))return 'cloudy';
  if([71,73,75,77,85,86].includes(code))return 'snowy';
  if([65,67,82,95,96,99].includes(code))return 'heavy_rain';
  return 'rainy';
}
async function fetchOpenMeteoWeather(){
  const input=state.page==='traffic'?readCongestionForm():state.congestionInput;
  if(input.latitude===null||input.longitude===null)throw new Error('Enter both latitude and longitude to request a location-based weather forecast.');
  const selectedDate=input.date,nowDate=bakuDateParts();
  const maxDate=new Date(`${nowDate}T12:00:00Z`);maxDate.setUTCDate(maxDate.getUTCDate()+15);
  if(selectedDate<nowDate||selectedDate>maxDate.toISOString().slice(0,10))throw new Error('Open-Meteo forecast is available here only for today through 15 days ahead. Historical weather is not connected.');
  const url=new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude',String(input.latitude));url.searchParams.set('longitude',String(input.longitude));
  url.searchParams.set('hourly','temperature_2m,precipitation,wind_speed_10m,weather_code');
  url.searchParams.set('timezone','Asia/Baku');url.searchParams.set('start_date',selectedDate);url.searchParams.set('end_date',selectedDate);
  const response=await fetch(url);
  if(!response.ok)throw new Error(`Open-Meteo request failed (${response.status}).`);
  const payload=await response.json(),times=payload.hourly?.time||[];
  const hourlyWeather=times.map((timestamp,index)=>({timestamp,index})).filter(({timestamp})=>timestamp.startsWith(`${selectedDate}T`)).map(({timestamp,index})=>({
    hour:Number(timestamp.slice(11,13)),temperatureC:Number(payload.hourly.temperature_2m[index]),
    weather:weatherFromCode(Number(payload.hourly.weather_code[index])),
    rainfallMm:Number(payload.hourly.precipitation[index]),windSpeedKph:Number(payload.hourly.wind_speed_10m[index])
  })).filter(item=>[item.temperatureC,item.rainfallMm,item.windSpeedKph].every(Number.isFinite));
  if(!hourlyWeather.length)throw new Error('Open-Meteo returned no hourly weather for this date and location.');
  input.hourlyWeather=hourlyWeather;input.weatherSource='open_meteo';
  const selectedHour=Number((input.time||'08:00').slice(0,2));
  const condition=hourlyWeather.find(item=>item.hour===selectedHour)||hourlyWeather[0];
  input.temperatureC=condition.temperatureC;input.weather=condition.weather;input.rainfallMm=condition.rainfallMm;input.windSpeedKph=condition.windSpeedKph;
  state.congestionInput=input;
  return input;
}
function tomorrowDate(date){
  const selected=new Date(`${date}T12:00:00Z`);selected.setUTCDate(selected.getUTCDate()+1);return selected.toISOString().slice(0,10);
}
function saveCongestionComparison(){
  if(!state.congestionResult){toast('Calculate a probability before saving a comparison.');return}
  if(state.congestionComparisons.length>=4){toast('Compare up to four saved scenarios.');return}
  const label=`Scenario ${String.fromCharCode(65+state.congestionComparisons.length)}`;
  state.congestionComparisons.push({label,input:JSON.parse(JSON.stringify(state.congestionInput)),result:JSON.parse(JSON.stringify(state.congestionResult))});
  renderCongestionPanels();toast(`${label} saved for comparison.`);
}
async function loadForecast(){
  if(!state.locations.length)return;
  state.loading=true;
  state.weatherData=null;state.baseline=null;state.custom=null;
  try{
    state.forecast=await api.forecast(scenarioPayload());
    state.recent.unshift({site:selectedSite()[0],time:new Date().toISOString(),probability:state.forecast.probability});
    state.recent=state.recent.slice(0,5);
    state.compareData={};
    if(state.page==='overview'||state.page==='map'||state.page==='traffic'||state.page==='parking'||state.page==='weather'||state.page==='events'||state.page==='simulator')renderPage();
    if(state.page==='parking')loadComparison();
    if(state.page==='weather')loadWeatherComparison();
  }catch(error){state.forecast=null;renderPage();toast(error.message)}
  finally{state.loading=false}
}
async function analyzeScenario(){
  if(!state.locations.length)return;
  toast('Running baseline and custom scenario…');
  const baseline=basePayload();
  try{
    const [base,custom]=await Promise.all([api.forecast(baseline),api.forecast(scenarioPayload())]);
    state.baseline=base;state.custom=custom;state.forecast=custom;
    state.recent.unshift({site:selectedSite()[0],time:new Date().toISOString(),probability:custom.probability});state.recent=state.recent.slice(0,5);
    renderPage();toast('Scenario comparison updated. Results are simulated.');
  }catch(error){toast(error.message)}
}
async function loadComparison(){
  const jobs=state.compare.map(async index=>{state.compareData[index]=await api.forecast(scenarioPayload({i:index}))});
  try{await Promise.all(jobs);if(state.page==='parking')renderPage()}catch(error){toast(error.message)}
}
async function loadWeatherComparison(){
  try{
    const values=await Promise.all([0,1,2].map(weather=>api.forecast(scenarioPayload({weather}))));
    state.weatherData=values.map(result=>({probability:result.probability}));
    if(state.page==='weather')renderPage();
  }catch(error){toast(error.message)}
}
function csvEscape(value){return `"${String(value??'').replaceAll('"','""')}"`}
function downloadCsv(filename,headers,rows){
  const text=[headers,...rows].map(row=>row.map(csvEscape).join(',')).join('\r\n');
  const url=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function parseCsv(text){
  const rows=[];let row=[],value='',quoted=false;
  for(let index=0;index<text.length;index++){
    const char=text[index];
    if(char==='"'&&quoted&&text[index+1]==='"'){value+='"';index++}
    else if(char==='"')quoted=!quoted;
    else if(char===','&&!quoted){row.push(value);value=''}
    else if((char==='\n'||char==='\r')&&!quoted){
      row.push(value);value='';
      if(row.some(cell=>cell.trim()!==''))rows.push(row);
      row=[];
      if(char==='\r'&&text[index+1]==='\n')index++;
    }else value+=char;
  }
  if(quoted)throw new Error('Unclosed quote in CSV.');
  row.push(value);
  if(row.some(cell=>cell.trim()!==''))rows.push(row);
  return rows;
}
async function inspectCsv(file){
  try{
    if(file.size>5*1024*1024)throw new Error('CSV exceeds the 5 MB local validation limit.');
    const text=(await file.text()).replace(/^\uFEFF/,'');
    if(text.includes('\uFFFD'))throw new Error('File contains invalid UTF-8 replacement characters.');
    const rows=parseCsv(text);
    if(rows.length<2)throw new Error('CSV needs a header and at least one data row.');
    const headers=rows[0].map(value=>value.trim());
    if(headers.some(value=>!value))throw new Error('Column names must not be empty.');
    if(new Set(headers.map(value=>value.toLowerCase())).size!==headers.length)throw new Error('Duplicate column names found.');
    const width=headers.length;
    for(let index=1;index<rows.length;index++)if(rows[index].length!==width)throw new Error(`Row ${index+1} has a different number of columns.`);
    state.importResult={ok:true,message:`${file.name}: ${rows.length-1} data rows, ${width} columns. Validated in this browser only; not uploaded or imported.`};
  }catch(error){state.importResult={ok:false,message:error.message}}
  renderPage();
}
function openMapSearch(index=state.selected){
  const site=state.locations[index];if(!site)return;
  const url=`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${site[0]}, Baku, Azerbaijan}`)}`;
  window.open(url,'_blank','noopener,noreferrer');
}
function toggleLayer(layer){
  state.layers[layer]=!state.layers[layer];renderPage();
}
function openNotifications(){
  state.notificationsOpen=!state.notificationsOpen;
  const box=$('#notificationPanel');box.hidden=!state.notificationsOpen;
  box.innerHTML=state.notificationsOpen?`<div class="section-title"><h2>${escapeHtml(t('notifications'))}</h2><button class="icon-button" data-action="notifications" aria-label="Close notifications">×</button></div>${empty('No live notifications','Alerts are unavailable because no live data feeds are connected.')}`:'';
}
document.addEventListener('click',async event=>{
  const button=event.target.closest('[data-action]');if(!button)return;
  const action=button.dataset.action,index=Number(button.dataset.index);
  if(action==='navigate'){state.page=button.dataset.page;$('#notificationPanel').hidden=true;$('#sidebar').classList.remove('mobile-open');renderPage();if(state.page==='parking')loadComparison();if(state.page==='weather')loadWeatherComparison();if(state.page==='simulator')analyzeScenario();if(state.page==='traffic'&&!state.congestionResult)calculateCongestion();$('#pageContent').focus();return}
  if(action==='collapse'){
    if(matchMedia('(max-width: 760px)').matches)$('#sidebar').classList.toggle('mobile-open');
    else{state.collapsed=!state.collapsed;$('#appShell').classList.toggle('is-collapsed',state.collapsed)}
    return;
  }
  if(action==='theme'){state.theme=state.theme==='dark'?'light':'dark';setTheme();if(state.page==='settings')renderPage();return}
  if(action==='notifications'){openNotifications();return}
  if(action==='profile'){openProfileDrawer();return}
  if(action==='source-details'){const source=state.sources.find(item=>item.id===button.dataset.source);if(source)openSourceDrawer(source);return}
  if(action==='close-drawer'){closeDrawer();return}
  if(action==='select-site'||action==='search-select'){state.selected=index;state.search='';$('#globalSearch').value='';$('#searchResults').hidden=true;$('#sidebar').classList.remove('mobile-open');await loadForecast();renderPage();return}
  if(action==='open-site'){const site=state.locations[index]||selectedSite();let data=state.forecast;if(index!==state.selected)data=await api.forecast(scenarioPayload({i:index})).catch(error=>{toast(error.message);return null});openDrawer(site,index,data);return}
  if(action==='map-search'){openMapSearch(Number.isInteger(index)?index:state.selected);return}
  if(action==='layer'){toggleLayer(button.dataset.layer);return}
  if(action==='hour'){state.time=`${String(Number(button.dataset.hour)).padStart(2,'0')}:00`;$('#analysisTime').value=state.time;await loadForecast();return}
  if(action==='horizon'){state.horizon=Number(button.dataset.minutes);renderPage();return}
  if(action==='weather'){state.weather=index;await loadForecast();return}
  if(action==='calculate-congestion'){await calculateCongestion(readCongestionForm());return}
  if(action==='save-congestion-scenario'){saveCongestionComparison();return}
  if(action==='clear-congestion-comparisons'){state.congestionComparisons=[];renderCongestionPanels();return}
  if(action==='select-congestion-hour'){
    const input=readCongestionForm(),hour=Number(button.dataset.hour);
    input.time=`${String(hour).padStart(2,'0')}:00`;input.fullDay=false;
    const condition=state.congestionInput.hourlyWeather.find(item=>item.hour===hour);
    if(condition){input.temperatureC=condition.temperatureC;input.weather=condition.weather;input.rainfallMm=condition.rainfallMm;input.windSpeedKph=condition.windSpeedKph}
    state.congestionInput=input;renderPage();await calculateCongestion(input);return;
  }
  if(action==='tomorrow-congestion'){
    const input={...state.congestionInput,date:tomorrowDate(state.congestionInput.date),fullDay:true,hourlyWeather:[],weatherSource:'manual_hypothetical'};
    state.congestionInput=input;state.congestionResult=null;renderPage();
    if(input.latitude!==null&&input.longitude!==null){
      try{await calculateCongestion(await fetchOpenMeteoWeather())}
      catch(error){state.congestionError=error.message;toast(`Using manual weather assumptions: ${error.message}`);await calculateCongestion(state.congestionInput)}
    }else await calculateCongestion(input);
    return;
  }
  if(action==='fetch-weather'){
    try{const input=await fetchOpenMeteoWeather();renderPage();await calculateCongestion(input)}
    catch(error){state.congestionError=error.message;renderPage();toast(error.message)}
    return;
  }
  if(action==='geolocate-traffic'){
    if(!navigator.geolocation){toast('Browser geolocation is unavailable. Enter coordinates manually.');return}
    try{
      const position=await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,error=>reject(new Error(error.message)),{enableHighAccuracy:false,timeout:10000}));
      const input={...state.congestionInput,location:'Current location',latitude:position.coords.latitude,longitude:position.coords.longitude,hourlyWeather:[],weatherSource:'manual_hypothetical'};
      state.congestionInput=input;renderPage();await calculateCongestion(input);
    }catch(error){state.congestionError=`Location unavailable: ${error.message}`;renderPage();toast(state.congestionError)}
    return;
  }
  if(action==='traffic-map-search'){
    const input=state.page==='traffic'?readCongestionForm():state.congestionInput;
    const query=input.latitude!==null&&input.longitude!==null?`${input.latitude},${input.longitude}`:input.location;
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`,'_blank','noopener,noreferrer');return;
  }
  if(action==='compare'){
    if(state.compare.includes(index))state.compare=state.compare.filter(value=>value!==index);
    else if(state.compare.length<3)state.compare.push(index);
    else{toast('Compare up to three facilities at a time.');return}
    renderPage();loadComparison();return;
  }
  if(action==='analyze'){await analyzeScenario();return}
  if(action==='download-sources'){
    downloadCsv('parksense-data-catalog.csv',['id','name','publisher','format','license','geographicScope','status','dataRole','sourceUrl'],state.sources.map(source=>[source.id,source.name,source.publisher,source.format,source.license,source.geographicScope,source.status,source.dataRole,source.url]));toast('Catalog CSV downloaded.');return;
  }
  if(action==='download-forecast'){
    if(!state.forecast){toast('Run a scenario before exporting.');return}
    downloadCsv('parksense-scenario.csv',['location','capacity_demo','arrival_hour','probability_available_simulated','probability_full_simulated','expected_occupancy_simulated','data_status'],[[selectedSite()[0],selectedSite()[3],state.time,state.forecast.probability,state.forecast.probabilityFull,state.forecast.expectedOccupancyRate,state.forecast.dataStatus]]);toast('Scenario CSV downloaded.');return;
  }
  if(action==='upload'){$('#localCsv').click();return}
});
document.addEventListener('input',event=>{
  if(event.target.id==='globalSearch'){state.search=event.target.value;renderSearch()}
  if(event.target.id==='parkingSearch'){state.parkingSearch=event.target.value;const cursor=event.target.selectionStart;renderPage();const input=$('#parkingSearch');input.focus();input.setSelectionRange(cursor,cursor)}
  if(congestionInputChanged(event.target))scheduleCongestionCalculation();
});
document.addEventListener('change',async event=>{
  const target=event.target;
  if(congestionInputChanged(target)){scheduleCongestionCalculation();return}
  if(target.id==='analysisDate'){state.date=target.value;await loadForecast()}
  else if(target.id==='analysisTime'){state.time=target.value;await loadForecast()}
  else if(target.id==='languageSelect'||target.id==='settingsLanguage'){state.language=target.value;renderPage()}
  else if(target.id==='scenarioLocation'){state.selected=Number(target.value);await loadForecast();renderPage()}
  else if(target.id==='scenarioWeather'){state.weather=Number(target.value);state.weatherData=null;await loadForecast();renderPage()}
  else if(target.id==='scenarioTraffic'){state.traffic=Number(target.value);await loadForecast();renderPage()}
  else if(target.id==='scenarioEvent'||target.id==='eventScenario'){state.eventType=Number(target.value);await loadForecast();renderPage()}
  else if(target.id==='capacityFilter'){state.capacityFilter=Number(target.value);renderPage()}
  else if(target.id==='localCsv'){const file=target.files?.[0];if(file)await inspectCsv(file)}
});
document.addEventListener('keydown',event=>{
  if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){event.preventDefault();$('#globalSearch').focus()}
  if(event.key==='Escape'){closeDrawer();$('#searchResults').hidden=true;$('#notificationPanel').hidden=true;$('#sidebar').classList.remove('mobile-open')}
});
$('#drawerBackdrop').addEventListener('click',closeDrawer);
$('#analysisDate').value=bakuDateParts();$('#analysisTime').value=bakuTime();state.date=$('#analysisDate').value;state.time=$('#analysisTime').value;
state.congestionInput.date=state.date;state.congestionInput.time=state.time;
setTheme();
Promise.all([api.get('/api/v1/locations'),api.get('/api/v1/data-sources')]).then(async([locations,sources])=>{
  state.locations=locations;state.sources=sources.datasets;
  state.selected=0;renderPage();await loadForecast();
}).catch(error=>{$('#pageContent').innerHTML=`<div class="empty-state"><strong>ParkSense API unavailable</strong><p>${escapeHtml(error.message)} · Start the local server and reload.</p></div>`});
