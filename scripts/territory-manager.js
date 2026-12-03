/* AnglerMap Territory Manager — interfaz aislada, datos locales de demostración.
   No altera geometrías oficiales ni concede derechos de acceso. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  if (!$("profileSelect") || typeof map === "undefined") return;

  const STORE = "anglerMapTerritoryManagerV1";
  const read = () => {
    try {
      const value = JSON.parse(localStorage.getItem(STORE)) || {};
      return { territories: [], rules: [], requests: [], imports: [], pilot: {sections:[],accessPoints:[],bookings:[],operators:[],policies:[]}, ...value,
        territories: Array.isArray(value.territories) ? value.territories.map((t,i)=>({...t,id:t.id||"legacy-"+i})) : [],
        imports: Array.isArray(value.imports) ? value.imports : [],
        pilot: {sections:[],accessPoints:[],bookings:[],operators:[],policies:[],...(value.pilot||{})} };
    } catch (_) { return { territories: [], rules: [], requests: [], imports: [] }; }
  };
  const save = data => {
    try { localStorage.setItem(STORE, JSON.stringify(data)); return true; }
    catch (_) { alert("No se pudieron guardar los datos en este navegador."); return false; }
  };
  let data = read(), tab = "overview", draft = null, draftLayer = null;

  const style = document.createElement("style");
  style.textContent = `
  #tm-shell{position:absolute;z-index:820;inset:0;background:#071522eF;backdrop-filter:blur(9px);display:none;color:#edf5f8;font:13px Inter,system-ui,sans-serif}
  #tm-shell.open{display:flex;flex-direction:column}
  .tm-head{height:58px;flex-shrink:0;display:flex;align-items:center;gap:14px;padding:0 20px;background:#0b1d2b;border-bottom:1px solid #294456}
  .tm-brand{font-weight:850;font-size:16px;letter-spacing:.6px}.tm-brand span{color:#55d9e8}
  .tm-head small{color:#91a9b8;font-size:10px}.tm-head button{margin-left:auto}
  .tm-close,.tm-btn{border:1px solid #35566a;background:#173448;color:#edf5f8;border-radius:9px;padding:9px 12px;cursor:pointer}
  .tm-btn.primary{background:#167789;border-color:#2999aa}.tm-btn.subtle{background:transparent}
  .tm-layout{display:grid;grid-template-columns:220px minmax(0,1fr);min-height:0;flex:1}
  .tm-nav{padding:18px 12px;border-right:1px solid #294456;background:#0b1b28}
  .tm-nav-label{font-size:9px;letter-spacing:1.5px;color:#7895a6;padding:8px 10px}
  .tm-nav button{display:flex;width:100%;gap:10px;align-items:center;text-align:left;padding:11px 12px;border:1px solid transparent;border-radius:9px;background:transparent;color:#c6d8e1;margin:3px 0;cursor:pointer}
  .tm-nav button.active,.tm-nav button:hover{background:#15384b;border-color:#2a4e62;color:#fff}
  .tm-nav button.active{color:#55d9e8}
  .tm-main{padding:24px clamp(16px,3vw,42px);overflow:auto;max-width:1240px;width:100%;margin:0 auto}
  .tm-kicker{font-size:9px;letter-spacing:1.6px;color:#55d9e8;font-weight:800}
  .tm-title{font-size:25px;font-weight:760;margin:7px 0 5px}.tm-desc{color:#9bb1be;line-height:1.6;margin:0 0 20px;max-width:760px}
  .tm-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:18px 0}
  .tm-card{background:#102638;border:1px solid #29485b;border-radius:12px;padding:16px}
  .tm-card small{display:block;color:#91a9b8;font-size:10px;margin-bottom:10px}
  .tm-value{font-size:25px;font-weight:800}.tm-card p{color:#a9bdc8;font-size:11px;line-height:1.55;margin:8px 0 0}
  .tm-section{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:24px 0 10px}
  .tm-section h3{font-size:14px;margin:0}.tm-list{display:grid;gap:9px}
  .tm-row{display:flex;align-items:center;gap:14px;padding:13px;background:#0e2433;border:1px solid #29485b;border-radius:10px}
  .tm-row-main{min-width:0;flex:1}.tm-row strong{display:block;font-size:12px}.tm-row p{margin:5px 0 0;color:#91a9b8;font-size:10px;line-height:1.5}
  .tm-tag{font-size:9px;border:1px solid #5b543b;color:#e8bd70;padding:5px 8px;border-radius:20px;white-space:nowrap}
  .tm-empty{padding:24px;border:1px dashed #3b5a6d;border-radius:12px;color:#9bb1be;line-height:1.7;text-align:center}
  .tm-note{padding:12px 14px;border:1px solid #655337;background:#2a261d;border-radius:10px;color:#e5d2a8;font-size:10px;line-height:1.6;margin:15px 0}
  .tm-import{display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:15px;background:#0e2433;border:1px solid #29485b;border-radius:10px;margin:14px 0}
  .tm-import input{max-width:100%;color:#c6d8e1;font-size:11px}.tm-import small{display:block;color:#91a9b8;line-height:1.5;margin-top:4px}
  .tm-import-list{display:grid;gap:8px;margin-top:10px}.tm-import-item{display:flex;align-items:center;gap:12px;padding:12px;background:#0e2433;border:1px solid #29485b;border-radius:9px}
  .tm-import-item strong{display:block;font-size:11px}.tm-import-item small{color:#91a9b8;font-size:10px}
  .tm-import-item button{margin-left:auto}
  .tm-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;max-width:760px}
  .tm-field{display:grid;gap:6px}.tm-field.full{grid-column:1/-1}.tm-field label{font-size:10px;color:#a9bdc8}
  .tm-field input,.tm-field select,.tm-field textarea{width:100%;padding:11px;border:1px solid #35566a;border-radius:8px;background:#0a1b28;color:#edf5f8}
  .tm-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}
  .tm-pilot-grid{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(260px,1fr);gap:14px}
  .tm-pilot-panel{background:#0e2433;border:1px solid #29485b;border-radius:12px;padding:15px;margin:12px 0}
  .tm-pilot-panel h3{font-size:13px;margin:0 0 10px}
  .tm-pilot-metric{font-size:24px;font-weight:800}
  .tm-pilot-muted{color:#91a9b8;font-size:10px;line-height:1.5}
  .tm-pilot-list{display:grid;gap:8px}
  .tm-pilot-item{padding:11px;border:1px solid #29485b;border-radius:9px;background:#102638}
  .tm-pilot-item strong{font-size:12px}.tm-pilot-item small{display:block;color:#91a9b8;margin-top:4px;line-height:1.5}
  .tm-pilot-item button{margin:8px 5px 0 0}
  .tm-pilot-checks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
  .tm-pilot-checks label{display:flex;gap:8px;align-items:flex-start;color:#c6d8e1;font-size:11px}
  .tm-pilot-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  .tm-pilot-form .full{grid-column:1/-1}
  .tm-toolbar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:8px 0 18px}
  .tm-toolbar-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .tm-icon-btn{width:40px;height:40px;border:1px solid #35566a;border-radius:11px;background:#173448;color:#eaf5f8;font-size:19px;cursor:pointer}
  .tm-hero{padding:20px;border:1px solid #2b596b;border-radius:16px;background:linear-gradient(120deg,#12374a,#102638 65%,#142d40);display:flex;justify-content:space-between;gap:16px;align-items:center}
  .tm-hero h2{font-size:20px;margin:5px 0}.tm-hero p{color:#b2c7d1;margin:0;line-height:1.5;font-size:11px}
  .tm-metric{border-left:3px solid #55d9e8}.tm-metric.good{border-left-color:#48c78e}.tm-metric.warn{border-left-color:#e8bd70}.tm-metric.full{border-left-color:#e66c6c}
  .tm-calendar{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}
  .tm-day{border:1px solid #29485b;border-radius:9px;background:#102638;color:#dceaf0;padding:9px 4px;text-align:center;cursor:pointer;min-height:62px}
  .tm-day small{display:block;color:#91a9b8;font-size:9px;margin-top:5px}.tm-day.selected{outline:2px solid #55d9e8;background:#15384b}
  .tm-day.busy{border-bottom:3px solid #e8bd70}.tm-day.full{border-bottom:3px solid #e66c6c}.tm-day.free{border-bottom:3px solid #48c78e}
  .tm-availability{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
  .tm-slot{padding:12px;border:1px solid #29485b;border-radius:10px;background:#102638;cursor:pointer;text-align:left;color:#edf5f8}
  .tm-slot strong{display:block;font-size:12px}.tm-slot small{display:block;color:#a9bdc8;margin-top:5px}
  .tm-status{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px;background:#48c78e}.tm-status.warn{background:#e8bd70}.tm-status.full{background:#e66c6c}
  .tm-modal{padding:16px;background:#132f42;border:1px solid #55d9e8;border-radius:13px;margin:14px 0}
  .tm-operator-card{display:grid;grid-template-columns:1fr auto;gap:12px;align-items:center}
  .tm-legend{display:flex;gap:14px;flex-wrap:wrap;color:#a9bdc8;font-size:10px}
  @media(max-width:760px){.tm-hero{align-items:flex-start;flex-direction:column}.tm-calendar{gap:3px}.tm-day{padding:7px 2px}.tm-availability{grid-template-columns:1fr}}
  @media(max-width:760px){.tm-pilot-grid{grid-template-columns:1fr}.tm-pilot-checks{grid-template-columns:1fr}}

  @media(max-width:760px){.tm-layout{grid-template-columns:1fr}.tm-nav{display:flex;overflow-x:auto;gap:4px;padding:8px;border-right:0;border-bottom:1px solid #294456}.tm-nav-label{display:none}.tm-nav button{width:auto;white-space:nowrap;padding:9px}.tm-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.tm-main{padding:18px 13px}.tm-head{height:52px;padding:0 12px}.tm-head small{display:none}.tm-title{font-size:21px}}
  @media(max-width:420px){.tm-form{grid-template-columns:1fr}.tm-field.full{grid-column:auto}.tm-row{align-items:flex-start;flex-wrap:wrap}.tm-tag{margin-left:auto}}
  `;
  style.textContent += "\n  #am-territory-panel{position:absolute;z-index:700;left:16px;top:16px;bottom:16px;width:344px;max-width:calc(100% - 32px);display:none;flex-direction:column;background:#fbfdfe;color:#173247;border:1px solid #d5e1e8;border-radius:16px;box-shadow:0 12px 38px #07152235;font:13px Inter,system-ui,sans-serif;overflow:hidden}\n  body.am-admin-mode #am-territory-panel{display:flex}\n  #am-territory-panel .am-tp-head{padding:17px 17px 13px;background:#fff;border-bottom:1px solid #e5edf1}\n  #am-territory-panel .am-tp-eyebrow{font-size:10px;color:#648092;font-weight:750;letter-spacing:.08em;text-transform:uppercase}\n  #am-territory-panel .am-tp-title{font-size:20px;font-weight:800;margin:5px 0 3px;color:#153348}\n  #am-territory-panel .am-tp-sub{font-size:11px;color:#6d8796}\n  #am-territory-panel .am-tp-close{float:right;border:0;background:#f0f5f7;border-radius:9px;padding:6px 9px;color:#315064;cursor:pointer}\n  #am-territory-panel .am-tp-tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;padding:9px;background:#f4f8fa;border-bottom:1px solid #e3ebef}\n  #am-territory-panel .am-tp-tabs button{border:0;border-radius:9px;padding:9px 3px;background:transparent;color:#547081;font-size:10px;font-weight:700;cursor:pointer}\n  #am-territory-panel .am-tp-tabs button.active{background:#dff3f5;color:#08778a}\n  #am-territory-panel .am-tp-body{padding:13px;overflow:auto;min-height:0;flex:1}\n  #am-territory-panel .am-tp-summary{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:12px}\n  #am-territory-panel .am-tp-stat{background:#f2f7f9;border:1px solid #e1eaee;border-radius:11px;padding:10px}\n  #am-territory-panel .am-tp-stat b{display:block;font-size:19px;color:#163b51}\n  #am-territory-panel .am-tp-stat small{font-size:10px;color:#6b8492}\n  #am-territory-panel .am-tp-action{display:flex;width:100%;align-items:center;gap:10px;padding:12px;margin:7px 0;border:1px solid #dbe6eb;border-radius:11px;background:#fff;color:#17394e;text-align:left;cursor:pointer}\n  #am-territory-panel .am-tp-action:hover{border-color:#74bdc7;background:#f6fcfd}\n  #am-territory-panel .am-tp-action .am-tp-ico{width:32px;height:32px;display:grid;place-items:center;background:#eaf5f7;border-radius:9px;font-size:16px}\n  #am-territory-panel .am-tp-action b{display:block;font-size:12px}\n  #am-territory-panel .am-tp-action small{display:block;color:#718a97;font-size:10px;margin-top:3px}\n  #am-territory-panel .am-tp-item{padding:11px;margin:7px 0;border:1px solid #e0e9ed;border-radius:11px;background:white}\n  #am-territory-panel .am-tp-item strong{font-size:12px;color:#183b50}\n  #am-territory-panel .am-tp-item small{display:block;color:#6c8491;font-size:10px;margin-top:4px}\n  #am-territory-panel .am-tp-pill{display:inline-block;border-radius:30px;padding:4px 8px;font-size:9px;font-weight:750;background:#e4f5ea;color:#237345}\n  #am-territory-panel .am-tp-pill.warn{background:#fff2d9;color:#8b5d0a}\n  #am-territory-panel .am-tp-pill.off{background:#fde8e6;color:#a43d37}\n  #am-territory-panel .am-tp-primary{width:100%;border:0;border-radius:10px;background:#087e91;color:#fff;padding:12px;font-weight:750;cursor:pointer;margin-top:8px}\n  #am-territory-panel .am-tp-muted{color:#6d8592;font-size:10px;line-height:1.45}\n  #am-territory-panel .am-tp-footer{padding:9px 13px;background:#f5f8fa;border-top:1px solid #e4edf0;font-size:9px;color:#6b8492}\n  .am-map-popup{min-width:210px;font:12px Inter,system-ui,sans-serif;color:#183b50}\n  .am-map-popup input,.am-map-popup select{width:100%;padding:8px;margin:5px 0 8px;border:1px solid #cddbe2;border-radius:7px}\n  .am-map-popup button{width:100%;padding:9px;border:0;border-radius:7px;background:#087e91;color:#fff;font-weight:700}\n  @media(max-width:760px){#am-territory-panel{left:8px;right:8px;bottom:8px;top:auto;width:auto;max-width:none;height:48%;max-height:440px}body.am-admin-mode .map-controls{top:8px;right:8px;left:auto;max-width:calc(100% - 16px)}body.am-admin-mode .map-tools{top:62px;right:8px}}\n";
  document.head.appendChild(style);

  const shell = document.createElement("section");
  shell.id = "tm-shell";
  shell.innerHTML = `
    <header class="tm-head"><div class="tm-brand">ANGLER<span>MAP</span></div><small>· TERRITORY MANAGER</small><button class="tm-icon-btn" id="tm-settings" title="Configuración del territorio" aria-label="Configuración">⚙</button><button class="tm-close" id="tm-close">Volver al mapa ×</button></header>
    <div class="tm-layout">
      <nav class="tm-nav" aria-label="Administración territorial">
        <div class="tm-nav-label">GESTIÓN TERRITORIAL</div>
        <button data-tm-tab="overview" class="active">⌂ Resumen</button>
        <button data-tm-tab="rio-medio">〰 Río del Medio</button>
        <button data-tm-tab="territories">▱ Territorios</button>
        <button data-tm-tab="access">◇ Accesos y reglas</button>
        <button data-tm-tab="requests">⇄ Solicitudes</button>
        <button data-tm-tab="operators">♧ Operadores</button>
        <button data-tm-tab="team">♙ Equipo</button>
        <button data-tm-tab="angler-portal">⌖ Portal pescador</button>
        <button data-tm-tab="operator-portal">▣ Portal operador</button>
        <button data-tm-tab="content">▤ Información</button>
        <button data-tm-tab="settings">⚙ Configuración</button>
      </nav>
      <main class="tm-main" id="tm-content" tabindex="-1"></main>
    </div>`;
  document.querySelector(".map-area").appendChild(shell);

  const mapPanel=document.createElement("aside");
  mapPanel.id="am-territory-panel";
  mapPanel.innerHTML='<div class="am-tp-head"><button class="am-tp-close" id="am-tp-close">×</button><div class="am-tp-eyebrow">Territorio administrador</div><div class="am-tp-title">Río del Medio</div><div class="am-tp-sub">Osiana · Laguna Blanca</div></div><div class="am-tp-tabs"><button data-am-tab="home" class="active">Resumen</button><button data-am-tab="fishing">Pesca</button><button data-am-tab="access">Accesos</button><button data-am-tab="roads">Caminos</button></div><div class="am-tp-body" id="am-tp-body"></div><div class="am-tp-footer">Cartografía de referencia · La gestión no modifica deslindes prediales</div>';
  document.querySelector(".map-area").appendChild(mapPanel);
  let mapPanelTab="home",pendingMapAction=null;
  function adminPilot(){
    const p=pilotData();
    if(!Array.isArray(p.fishingPoints))p.fishingPoints=[];
    if(!Array.isArray(p.roadConditions))p.roadConditions=[];
    return p;
  }
  function savePilot(p){data=read();data.pilot=p;return save(data);}
  function statusPill(status){const map={"Habilitado":"", "Revisión":"warn", "Cerrado":"off", "Transitable":"", "Dificultad":"warn", "Cortado":"off"};return '<span class="am-tp-pill '+(map[status]||"warn")+'">'+esc(status||"Sin revisar")+'</span>';}
  function renderMapPanel(){
    const p=adminPilot(),body=$("am-tp-body"),tabs=mapPanel.querySelectorAll("[data-am-tab]");
    tabs.forEach(b=>b.classList.toggle("active",b.dataset.amTab===mapPanelTab));
    const fishing=p.fishingPoints,access=p.accessPoints,roads=p.roadConditions;
    if(mapPanelTab==="home"){
      body.innerHTML='<div class="am-tp-summary"><div class="am-tp-stat"><b>'+fishing.length+'</b><small>Puntos de pesca</small></div><div class="am-tp-stat"><b>'+access.length+'</b><small>Accesos registrados</small></div><div class="am-tp-stat"><b>'+access.filter(a=>a.status==="Habilitado").length+'</b><small>Accesos habilitados</small></div><div class="am-tp-stat"><b>'+roads.length+'</b><small>Tramos revisados</small></div></div><button class="am-tp-action" data-action="fishing"><span class="am-tp-ico">🎣</span><span><b>Gestionar puntos de pesca</b><small>Ubicación y estado de cada punto</small></span></button><button class="am-tp-action" data-action="access"><span class="am-tp-ico">↗</span><span><b>Gestionar accesos</b><small>Habilitados, en revisión o cerrados</small></span></button><button class="am-tp-action" data-action="roads"><span class="am-tp-ico">🚙</span><span><b>Estado de caminos</b><small>Registrar condiciones de tránsito</small></span></button><button class="am-tp-action" id="am-tp-sag"><span class="am-tp-ico">▱</span><span><b>Ver predios de referencia</b><small>Polígonos SAG</small></span></button><button class="am-tp-action" id="am-tp-river"><span class="am-tp-ico">〰</span><span><b>Enfocar Río del Medio</b><small>Volver a la vista general del territorio</small></span></button><button class="am-tp-action" id="am-tp-roads"><span class="am-tp-ico">🚙</span><span><b>Mostrar caminos MOP</b><small>Red vial de referencia</small></span></button><button class="am-tp-action" id="am-tp-dga"><span class="am-tp-ico">◉</span><span><b>Estaciones DGA</b><small>Información hidrométrica disponible</small></span></button>';
    }else if(mapPanelTab==="fishing"){
      body.innerHTML='<button class="am-tp-action" id="am-add-fishing"><span class="am-tp-ico">＋</span><span><b>Agregar punto de pesca</b><small>Luego marca su ubicación en el mapa</small></span></button>'+(fishing.length?fishing.map((x,i)=>'<div class="am-tp-item"><strong>🎣 '+esc(x.name)+'</strong><small>'+esc(x.type||"Punto de pesca")+' · '+statusPill(x.status)+'</small><small>'+Number(x.lat).toFixed(5)+', '+Number(x.lng).toFixed(5)+'</small><button class="am-tp-action" data-center-fishing="'+i+'">Ver en el mapa</button><button class="am-tp-action" data-cycle-fishing="'+i+'">Cambiar estado</button></div>').join(""):'<p class="am-tp-muted">Todavía no hay puntos de pesca registrados.</p>');
    }else if(mapPanelTab==="access"){
      body.innerHTML='<button class="am-tp-action" id="am-add-access"><span class="am-tp-ico">＋</span><span><b>Agregar acceso</b><small>Marca el punto en el mapa y define su estado</small></span></button>'+(access.length?access.map((x,i)=>'<div class="am-tp-item"><strong>↗ '+esc(x.name)+'</strong><small>'+statusPill(x.status)+'</small><small>'+esc(x.notes||"Sin observaciones")+'</small><button class="am-tp-action" data-center-access="'+i+'">Ver en el mapa</button><button class="am-tp-action" data-cycle-access="'+i+'">Cambiar estado</button></div>').join(""):'<p class="am-tp-muted">No hay accesos cargados. Solo se publicarán los que Osiana confirme.</p>');
    }else{
      body.innerHTML='<button class="am-tp-action" id="am-add-road"><span class="am-tp-ico">＋</span><span><b>Registrar condición de camino</b><small>Marca un punto del camino que acabas de revisar</small></span></button>'+(roads.length?roads.map((x,i)=>'<div class="am-tp-item"><strong>🚙 '+esc(x.name)+'</strong><small>'+statusPill(x.status)+'</small><small>'+esc(x.notes||"Sin observaciones")+'</small><button class="am-tp-action" data-center-road="'+i+'">Ver en el mapa</button><button class="am-tp-action" data-cycle-road="'+i+'">Actualizar estado</button></div>').join(""):'<p class="am-tp-muted">No hay tramos revisados. Un camino MOP dibujado no significa que el acceso esté autorizado.</p>');
    }
    body.querySelectorAll("[data-action]").forEach(b=>b.onclick=()=>{mapPanelTab=b.dataset.action;renderMapPanel();});
    body.querySelectorAll("[data-center-fishing]").forEach(b=>b.onclick=()=>{const x=fishing[Number(b.dataset.centerFishing)];map.setView([x.lat,x.lng],15);});
    body.querySelectorAll("[data-center-access]").forEach(b=>b.onclick=()=>{const x=access[Number(b.dataset.centerAccess)];map.setView([x.lat,x.lng],15);});
    body.querySelectorAll("[data-center-road]").forEach(b=>b.onclick=()=>{const x=roads[Number(b.dataset.centerRoad)];map.setView([x.lat,x.lng],15);});
    const cycle=(list,index,values)=>{const item=list[Number(index)];if(!item)return;item.status=values[(values.indexOf(item.status)+1)%values.length];savePilot(p);renderMapPanel();drawAdminPoints();};
    body.querySelectorAll("[data-cycle-fishing]").forEach(b=>b.onclick=()=>cycle(fishing,b.dataset.cycleFishing,["Habilitado","Revisión","Cerrado"]));
    body.querySelectorAll("[data-cycle-access]").forEach(b=>b.onclick=()=>cycle(access,b.dataset.cycleAccess,["Habilitado","Revisión","Cerrado"]));
    body.querySelectorAll("[data-cycle-road]").forEach(b=>b.onclick=()=>cycle(roads,b.dataset.cycleRoad,["Transitable","Dificultad","Cortado"]));
    $("am-add-fishing")?.addEventListener("click",()=>startMapPlacement("fishing"));
    $("am-add-access")?.addEventListener("click",()=>startMapPlacement("access"));
    $("am-add-road")?.addEventListener("click",()=>startMapPlacement("road"));
    $("am-tp-sag")?.addEventListener("click",()=>window.amToggleSagLayer&&window.amToggleSagLayer(true));
    $("am-tp-roads")?.addEventListener("click",()=>$("roadsBtn").click());
    $("am-tp-dga")?.addEventListener("click",()=>$("dgaStationsBtn").click());
    $("am-tp-river")?.addEventListener("click",()=>showPilotRiver());
  }
  function startMapPlacement(type){
    pendingMapAction=type;
    const labels={fishing:"Haz clic en el mapa para ubicar el punto de pesca",access:"Haz clic en el mapa para ubicar el acceso",road:"Haz clic en el mapa en el tramo de camino que deseas reportar"};
    const body=$("am-tp-body");
    body.insertAdjacentHTML("afterbegin",'<div class="tm-note" style="margin:0 0 10px;padding:9px 11px">'+labels[type]+'</div>');
    mapPanel.querySelectorAll("[data-am-tab]").forEach(b=>b.disabled=true);
    map.getContainer().style.cursor="crosshair";
  }
  function cancelMapPlacement(){pendingMapAction=null;map.getContainer().style.cursor="";}
  map.on("click",event=>{
    if(!pendingMapAction||!document.body.classList.contains("am-admin-mode"))return;
    const type=pendingMapAction;cancelMapPlacement();
    const {lat,lng}=event.latlng;
    const title=type==="fishing"?"Nuevo punto de pesca":type==="access"?"Nuevo acceso":"Nuevo tramo de camino";
    const statusOptions=type==="access"?'<option>Habilitado</option><option>Revisión</option><option>Cerrado</option>':type==="road"?'<option>Transitable</option><option>Dificultad</option><option>Cortado</option>':'<option>Habilitado</option><option>Revisión</option><option>Cerrado</option>';
    const form='<div class="am-map-popup"><strong>'+title+'</strong><form id="am-map-save"><label>Nombre</label><input id="am-map-name" required placeholder="'+(type==="fishing"?"Ej. Poza principal":type==="access"?"Ej. Portón norte":"Ej. Camino al río")+'"><label>Estado</label><select id="am-map-status">'+statusOptions+'</select><label>Nota breve (opcional)</label><input id="am-map-notes" placeholder="Condición / indicación"><button type="submit">Guardar en el mapa</button></form></div>';
    L.popup({maxWidth:260}).setLatLng(event.latlng).setContent(form).openOn(map);
    setTimeout(()=>{
      const f=$("am-map-save");if(!f)return;
      f.onsubmit=e=>{e.preventDefault();const p=adminPilot(),item={id:"map-"+Date.now(),name:$("am-map-name").value.trim(),status:$("am-map-status").value,notes:$("am-map-notes").value.trim(),lat,lng,createdAt:new Date().toISOString()};
        if(type==="fishing")p.fishingPoints.push({...item,type:"Punto de pesca"});
        if(type==="access")p.accessPoints.push({...item,kind:"entry"});
        if(type==="road")p.roadConditions.push(item);
        if(savePilot(p)){map.closePopup();renderMapPanel();drawAdminPoints();}
      };
    },0);
  });
  function drawAdminPoints(){
    const p=adminPilot();
    if(window.amAdminMarkers)map.removeLayer(window.amAdminMarkers);
    window.amAdminMarkers=L.layerGroup().addTo(map);
    p.fishingPoints.forEach(x=>L.circleMarker([x.lat,x.lng],{radius:7,color:"#0b8195",weight:2,fillColor:"#5ed0d7",fillOpacity:.95}).bindPopup("<b>🎣 "+esc(x.name)+"</b><br>"+esc(x.status)).addTo(window.amAdminMarkers));
    p.accessPoints.forEach(x=>L.marker([x.lat,x.lng],{title:x.name}).bindPopup("<b>↗ "+esc(x.name)+"</b><br>"+esc(x.status)).addTo(window.amAdminMarkers));
    p.roadConditions.forEach(x=>L.circleMarker([x.lat,x.lng],{radius:6,color:"#a56b16",weight:2,fillColor:"#f0c36d",fillOpacity:.95}).bindPopup("<b>🚙 "+esc(x.name)+"</b><br>"+esc(x.status)).addTo(window.amAdminMarkers));
  }
  function openAdminTerritory(water){
    document.body.classList.add("am-admin-mode");
    $("profileSelect").value="admin";
    $("generalPanel")?.classList.remove("show");
    $("detailPanel")?.classList.remove("show");
    shell.classList.remove("open");
    mapPanelTab="home";renderMapPanel();
    if(window.amToggleSagLayer)window.amToggleSagLayer(true);
    showPilotRiver();
    drawPilotPointsAfterMap();

    // Osiana is the first managed-territory pilot: use the verified estancia-house pin.
    const osianaHouse=[-52.311924,-71.594409];
    if(window.amOsianaHouseMarker)map.removeLayer(window.amOsianaHouseMarker);
    window.amOsianaHouseMarker=L.circleMarker(osianaHouse,{
      radius:8,color:"#ffffff",weight:3,fillColor:"#087f8c",fillOpacity:1
    }).addTo(map).bindPopup("<strong>Osiana · Casco de la estancia</strong><br><small>Punto de inicio del territorio administrado</small>");
    window.amOsianaHouseMarker.bindTooltip("Osiana · Casco de la estancia",{
      permanent:true,direction:"top",offset:[0,-10],className:"am-osiana-label"
    });
    map.flyTo(osianaHouse,15,{duration:1.1});
    if(window.amShowOsianaRoads)window.amShowOsianaRoads();
    const roadLegend=document.getElementById("amRoadLegend");if(roadLegend)roadLegend.hidden=false;
  }
  function drawPilotPointsAfterMap(){drawAdminPoints();}
  window.amRefreshAdminTerritory=()=>{if(document.body.classList.contains("am-admin-mode")){showPilotRiver();drawAdminPoints();}};
  window.amOpenAdminTerritory=openAdminTerritory;
  mapPanel.querySelector("#am-tp-close").onclick=()=>{document.body.classList.remove("am-admin-mode");mapPanel.style.display="";};
  mapPanel.querySelectorAll("[data-am-tab]").forEach(b=>b.onclick=()=>{mapPanelTab=b.dataset.amTab;renderMapPanel();});


  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const heading = (k,t,d) => `<div class="tm-kicker">${k}</div><h1 class="tm-title">${t}</h1><p class="tm-desc">${d}</p>`;
  const empty = (symbol, message) => `<div class="tm-empty">${symbol}<br>${message}</div>`;
  const tag = text => `<span class="tm-tag">${esc(text)}</span>`;
  const row = (title, desc, status) => `<div class="tm-row"><div class="tm-row-main"><strong>${esc(title)}</strong><p>${esc(desc)}</p></div>${tag(status)}</div>`;

  function render() {
    data = read();
    document.querySelectorAll("[data-tm-tab]").forEach(b => b.classList.toggle("active", b.dataset.tmTab === tab));
    const root = $("tm-content");
    if (tab === "overview") {
      const p=pilotData(), bookings=p.bookings||[], today=new Date().toISOString().slice(0,10);
      const confirmed=bookings.filter(b=>b.status==="confirmed"), pending=bookings.filter(b=>b.status==="pending");
      const revenue=confirmed.reduce((n,b)=>n+Number(b.totalAmount||0),0);
      const selectedDate=window.tmSelectedDate||today;
      const week=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i);return d.toISOString().slice(0,10);});
      const occupancyFor=date=>p.sections.reduce((n,sec)=>n+pilotCount(p,sec.id,date),0);
      const calendar=week.map(date=>{const used=occupancyFor(date),cap=p.sections.length*4,cls=!cap||!used?"free":used>=cap?"full":"busy";return '<button class="tm-day '+cls+' '+(date===selectedDate?'selected':'')+'" data-dashboard-date="'+date+'"><strong>'+date.slice(8,10)+'</strong><small>'+date.slice(5,7)+' · '+(cap?used+'/'+cap:'Sin sectores')+'</small></button>';}).join("");
      const slots=p.sections.map(sec=>{const used=pilotCount(p,sec.id,selectedDate),left=Math.max(0,4-used),cls=left===0?"full":used?"warn":"";return '<button class="tm-slot" data-dashboard-section="'+esc(sec.id)+'"><strong><span class="tm-status '+cls+'"></span>'+esc(sec.name)+'</strong><small>'+left+' de 4 cupos disponibles · '+used+' reservados</small></button>';}).join("");
      root.innerHTML=heading("PANEL DE CONTROL","La operación de tu territorio","Una vista rápida de reservas, ocupación y actividad. Entra solo cuando haya algo que gestionar.")+
      '<div class="tm-toolbar"><div class="tm-pilot-muted">RESUMEN OPERATIVO · '+new Date().toLocaleDateString("es-CL")+'</div><div class="tm-toolbar-actions"><button class="tm-btn" data-go="requests">Ver reservas</button><button class="tm-icon-btn" data-go="settings" title="Configuración">⚙</button></div></div>'+
      '<div class="tm-hero"><div><div class="tm-kicker">TERRITORIO ACTIVO</div><h2>Río del Medio</h2><p>'+p.sections.length+' sectores configurados · '+p.operators.length+' operadores con convenio · temporada '+esc(p.seasonStart)+' a '+esc(p.seasonEnd)+'</p></div><button class="tm-btn primary" id="tm-dashboard-map">Ver territorio en el mapa ↗</button></div>'+
      '<div class="tm-grid"><div class="tm-card tm-metric warn"><small>Solicitudes por revisar</small><div class="tm-value">'+pending.length+'</div><p>Requieren una decisión.</p></div><div class="tm-card tm-metric good"><small>Reservas confirmadas</small><div class="tm-value">'+confirmed.length+'</div><p>Reservas aprobadas.</p></div><div class="tm-card tm-metric"><small>Operadores activos</small><div class="tm-value">'+p.operators.length+'</div><p>Convenios registrados.</p></div><div class="tm-card tm-metric"><small>Ingresos comprometidos</small><div class="tm-value">$'+revenue.toLocaleString("es-CL")+'</div><p>Estimación de reservas confirmadas.</p></div></div>'+
      '<div class="tm-pilot-grid"><div class="tm-pilot-panel"><div class="tm-section" style="margin-top:0"><h3>Disponibilidad · próximos 7 días</h3><span class="tm-pilot-muted">Selecciona una fecha</span></div><div class="tm-calendar">'+calendar+'</div><div class="tm-section"><h3>Sectores · '+selectedDate+'</h3></div><div class="tm-availability">'+(slots||empty("〰","Agrega sectores para ver su disponibilidad."))+'</div><div class="tm-legend" style="margin-top:13px"><span><i class="tm-status"></i>Disponible</span><span><i class="tm-status warn"></i>Con reservas</span><span><i class="tm-status full"></i>Completo</span></div></div>'+
      '<div class="tm-pilot-panel"><h3>Atención requerida</h3>'+(pending.length?pending.slice(0,4).map(b=>'<div class="tm-pilot-item"><strong>'+esc(b.operator||b.anglerName||"Solicitud")+'</strong><small>'+esc(b.date)+' · '+esc(b.sectionName)+' · '+b.anglers+' pescador(es)</small><button class="tm-btn primary" data-go="requests">Revisar solicitud</button></div>').join(""):empty("✓","No tienes solicitudes pendientes."))+'<div class="tm-section"><h3>Accesos rápidos</h3></div><div class="tm-actions"><button class="tm-btn" data-go="operators">＋ Nuevo operador</button><button class="tm-btn" data-go="team">Gestionar equipo</button><button class="tm-btn" data-go="rio-medio">Administrar sectores</button></div></div></div>'+
      '<div class="tm-note">DEMO LOCAL: los indicadores se calculan con los registros de este navegador. Los ingresos son estimaciones, no pagos recibidos. La disponibilidad real compartida requiere backend.</div>';
      root.querySelectorAll("[data-dashboard-date]").forEach(b=>b.onclick=()=>{window.tmSelectedDate=b.dataset.dashboardDate;render();});
      root.querySelectorAll("[data-dashboard-section]").forEach(b=>b.onclick=()=>{tab="rio-medio";render();});
      root.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{tab=b.dataset.go;render();});
      $("tm-dashboard-map").onclick=()=>{close();showAvailabilityMap(selectedDate);};
    } else if (tab === "territories") {
      const associations=window.amGetSagAssociations?window.amGetSagAssociations():{};
      const items=Object.entries(associations);
      root.innerHTML=heading("CARTOGRAFÍA PREPARADA POR ANGLERMAP","Territorio de Osiana","Revisa la cartografía de referencia y confirma qué predios SAG corresponden al área que administras. Las geometrías las prepara y modifica exclusivamente el equipo AnglerMap.")+
      '<div class="tm-note"><strong>Importante:</strong> esta vista no permite dibujar, mover, importar ni editar polígonos. La selección registra únicamente una asociación declarada por la administradora; no acredita propiedad, deslindes legales, servidumbres ni derechos de acceso.</div>'+
      '<div class="tm-grid"><div class="tm-card"><small>Comuna de referencia</small><div class="tm-value" style="font-size:19px">Laguna Blanca</div><p>Área del piloto fundador.</p></div><div class="tm-card"><small>Predios SAG disponibles</small><div class="tm-value">80</div><p>Polígonos referenciales de la comuna.</p></div><div class="tm-card"><small>Asociaciones declaradas</small><div class="tm-value">'+items.length+'</div><p>Guardadas localmente en este navegador.</p></div><div class="tm-card"><small>Geometrías editables por administradora</small><div class="tm-value">0</div><p>Las modificaciones las realiza AnglerMap.</p></div></div>'+
      '<div class="tm-pilot-panel"><h3>Revisión de predios de referencia</h3><p class="tm-pilot-muted">Activa la capa en el mapa. Selecciona un polígono y confirma si corresponde al área bajo tu gestión. Puedes retirar la asociación si fue seleccionada por error.</p><div class="tm-actions"><button class="tm-btn primary" id="tm-show-sag">Mostrar predios SAG en el mapa</button><button class="tm-btn" id="tm-show-river">Localizar Río del Medio</button></div></div>'+
      '<div class="tm-section"><h3>Predios asociados por la administradora</h3>'+tag(items.length+" asociaciones")+'</div><div class="tm-list">'+(items.length?items.map(([id,value])=>row(id,(value.territory||"Osiana · Río del Medio")+" · "+(value.declaredAt?new Date(value.declaredAt).toLocaleDateString("es-CL"):"Fecha no disponible"),"Asociación declarada")).join(""):empty("▱","Aún no hay predios asociados. Selecciona los polígonos que correspondan a tu área de gestión."))+'</div>'+
      '<div class="tm-note">Fuente y escala: SAG, Red Predial de la Región de Magallanes, escala 1:50.000. La cartografía es referencial y tiene antecedentes de 1996, con actualización 2004 solo para Primavera, Torres del Paine y San Gregorio. La capa no debe utilizarse como certificado de dominio ni como límite legal.</div><details class="tm-note"><summary>Crédito SAG completo</summary><p>Red Predial de la Región de Magallanes, información de carácter referencial que se compone de la información generada a través de SIGREL año 1996, teniendo una actualización en el año 2004, para las comunas de Torres del Paine, San Gregorio y Primavera, realizada por SAG en el marco del Programa “Protección y Recuperación de Pastizales de la XII Región”, Proyecto FNDR - SAG XII Región de Magallanes y Antártica Chilena: “Protección y Recuperación de Pastizales XII Región” BIP N°20105466-0, entre los años 2003 y 2004.</p></details>';
      $("tm-show-sag").onclick=()=>window.amToggleSagLayer&&window.amToggleSagLayer(true);
      $("tm-show-river").onclick=showPilotRiver;
    } else if (tab === "access") {
      root.innerHTML = heading("CONTROL DE INGRESO", "Accesos y reglas", "Registra condiciones operativas para tus sectores. Una regla documentada en esta demo no constituye autorización legal ni acredita un derecho de acceso.") +
        `<form id="tm-rule-form" class="tm-form">
          <div class="tm-field"><label for="tm-territory">Territorio relacionado</label><select id="tm-territory"><option value="">Regla general · sin vincular</option>${data.territories.map(t=>'<option value="'+esc(t.id||"")+'">'+esc(t.name)+" · "+esc(t.commune)+'</option>').join("")}</select></div>
          <div class="tm-field"><label for="tm-sector">Sector o referencia</label><input id="tm-sector" required maxlength="90" placeholder="Ej. Acceso por portón norte"></div>
          <div class="tm-field"><label for="tm-type">Tipo de condición</label><select id="tm-type"><option>Acceso autorizado</option><option>Acceso restringido</option><option>Requiere coordinación previa</option><option>Acceso público por verificar</option></select></div>
          <div class="tm-field"><label for="tm-season">Vigencia o temporada</label><input id="tm-season" maxlength="80" placeholder="Ej. Octubre–abril"></div>
          <div class="tm-field"><label for="tm-capacity">Cupo diario (opcional)</label><input id="tm-capacity" type="number" min="0" max="999" placeholder="Sin definir"></div>
          <div class="tm-field full"><label for="tm-notes">Instrucciones y observaciones</label><textarea id="tm-notes" rows="3" maxlength="500" placeholder="Condiciones de coordinación, estacionamiento, bioseguridad…"></textarea></div>
          <div class="tm-field full"><div class="tm-actions"><button class="tm-btn primary" type="submit">Guardar regla local</button></div></div>
        </form>
        <div class="tm-section"><h3>Reglas registradas</h3>${tag(data.rules.length+" reglas")}</div>
        <div class="tm-list">${data.rules.length ? data.rules.map((r,i)=>row(r.sector,(r.territoryId ? (data.territories.find(t=>t.id===r.territoryId)?.name||"Territorio no disponible")+" · " : "Sin territorio vinculado · ")+r.type+" · "+(r.season||"Sin vigencia")+(r.notes?" · "+r.notes:""),"Borrador local")+ `<button class="tm-btn subtle" data-remove-rule="${i}">Eliminar</button>`).join("") : empty("◇","No hay condiciones registradas.")}</div>`;
      $("tm-rule-form").onsubmit=e=>{e.preventDefault();data.rules.push({territoryId:$("tm-territory").value||null,sector:$("tm-sector").value.trim(),type:$("tm-type").value,season:$("tm-season").value.trim(),capacity:$("tm-capacity").value,notes:$("tm-notes").value.trim()});if(save(data))render();};
      root.querySelectorAll("[data-remove-rule]").forEach(b=>b.onclick=()=>{data.rules.splice(Number(b.dataset.removeRule),1);save(data);render();});
    } else if (tab === "rio-medio") {
      renderRioMedio(root);
    } else if (tab === "requests") {
      const p=pilotData(),items=p.bookings.slice().reverse();
      root.innerHTML=heading("CENTRO DE OPERACIONES","Solicitudes y reservas","Bandeja unificada de solicitudes de operadores y pescadores. Revisa cupos, acepta o rechaza y conserva el historial.")+
      '<div class="tm-note">DEMO LOCAL: los registros se guardan en este navegador. La aprobación no procesa pagos ni autoriza por sí sola el ingreso.</div>'+
      '<div class="tm-grid"><div class="tm-card"><small>Pendientes</small><div class="tm-value">'+items.filter(x=>x.status==="pending").length+'</div><p>Requieren revisión.</p></div><div class="tm-card"><small>Confirmadas</small><div class="tm-value">'+items.filter(x=>x.status==="confirmed").length+'</div><p>Reservas aprobadas en demo.</p></div><div class="tm-card"><small>Rechazadas</small><div class="tm-value">'+items.filter(x=>x.status==="rejected").length+'</div><p>Historial de decisiones.</p></div><div class="tm-card"><small>Cupo de referencia</small><div class="tm-value">4*</div><p>Hipótesis pendiente de validación por Osiana.</p></div></div>'+
      '<div class="tm-section"><h3>Bandeja de solicitudes</h3>'+tag(items.length+" registros")+'</div><div class="tm-list">'+(items.length?items.map((r,rev)=>{const i=p.bookings.length-1-rev;return '<div class="tm-row"><div class="tm-row-main"><strong>'+esc(r.source==="angler"?"Pescador recreativo":"Operador turístico")+' · '+esc(r.operator||r.anglerName||"Solicitante")+'</strong><p>'+esc(r.date)+' · '+esc(r.sectionName)+' · '+r.anglers+' pescador(es) · '+esc(r.contact||r.email||"Sin contacto")+'</p><p>Estado: '+(r.status==="confirmed"?"Confirmada":r.status==="rejected"?"Rechazada":"Pendiente de aprobación")+' · $'+Number(r.totalAmount||0).toLocaleString("es-CL")+'</p></div>'+tag(r.status==="confirmed"?"Confirmada":r.status==="rejected"?"Rechazada":"Pendiente")+(r.status==="pending"?'<button class="tm-btn primary" data-unified-approve="'+i+'">Aprobar</button><button class="tm-btn subtle" data-unified-reject="'+i+'">Rechazar</button>':"")+'</div>';}).join(""):empty("⇄","Todavía no hay solicitudes. Prueba los portales de operador y pescador."))+'</div>';
      root.querySelectorAll("[data-unified-approve]").forEach(b=>b.onclick=()=>{const booking=p.bookings[Number(b.dataset.unifiedApprove)];if(!booking)return;const left=4-pilotCount(p,booking.sectionId,booking.date);if(booking.anglers>left){alert("Cupo insuficiente: quedan "+left+" plazas.");return;}booking.status="confirmed";booking.reviewedAt=new Date().toISOString();data.pilot=p;save(data);render();});
      root.querySelectorAll("[data-unified-reject]").forEach(b=>b.onclick=()=>{const booking=p.bookings[Number(b.dataset.unifiedReject)];if(booking){booking.status="rejected";booking.reviewedAt=new Date().toISOString();data.pilot=p;save(data);render();}});
    } else if (tab === "operators") {
      const p=pilotData();
      root.innerHTML=heading("RELACIONES COMERCIALES","Operadores turísticos","Crea convenios de acceso, define sus condiciones y mantén a la vista su vigencia.")+
      '<div class="tm-hero"><div><div class="tm-kicker">CONVENIOS Y COLABORADORES</div><h2>'+p.operators.length+' operadores registrados</h2><p>Registra una empresa una sola vez y luego podrá solicitar cupos dentro de los sectores autorizados.</p></div><button class="tm-btn primary" id="tm-new-operator">＋ <span aria-hidden="true">♙</span> Nuevo operador</button></div>'+
      '<div id="tm-operator-create" class="tm-modal" hidden><div class="tm-section" style="margin-top:0"><h3>Nuevo convenio con operador turístico</h3><button class="tm-btn subtle" id="tm-cancel-operator">Cerrar ×</button></div><form id="tm-operator-form" class="tm-form"><div class="tm-field"><label>Razón social / nombre comercial</label><input id="tm-op-name" required maxlength="100" placeholder="Empresa de turismo"></div><div class="tm-field"><label>RUT / identificación tributaria (opcional)</label><input id="tm-op-tax" maxlength="30" placeholder="Identificación"></div><div class="tm-field"><label>Representante / contacto responsable</label><input id="tm-op-contact" required maxlength="100"></div><div class="tm-field"><label>Correo de contacto</label><input id="tm-op-email" type="email" required></div><div class="tm-field"><label>Teléfono / WhatsApp</label><input id="tm-op-phone" required></div><div class="tm-field"><label>Convenio vigente hasta</label><input id="tm-op-until" type="date"></div><div class="tm-field"><label>Sectores autorizados</label><input id="tm-op-sections" placeholder="Sector 1, Sector 3 o Todos"></div><div class="tm-field"><label>Tarifa / comisión acordada (CLP por pescador)</label><input id="tm-op-rate" type="number" min="0" step="1000" placeholder="Opcional"></div><div class="tm-field full"><label>Condiciones comerciales y operativas</label><textarea id="tm-op-terms" rows="3" maxlength="700" placeholder="Tarifas, forma de pago, responsabilidades, cancelaciones…"></textarea></div><div class="tm-field full"><label><input type="checkbox" id="tm-op-accept" required> Confirmo que las condiciones del convenio fueron acordadas con el operador.</label></div><div class="tm-field full"><button class="tm-btn primary" type="submit">Guardar convenio</button></div></form></div>'+
      '<div class="tm-section"><h3>Convenios registrados</h3>'+tag(p.operators.length+" operadores")+'</div><div class="tm-list">'+(p.operators.length?p.operators.map((o,i)=>'<div class="tm-row tm-operator-card"><div class="tm-row-main"><strong>♙ '+esc(o.name)+'</strong><p>'+esc(o.contact)+' · '+esc(o.email)+' · '+esc(o.phone)+'</p><p>Vigencia: '+esc(o.until||"No definida")+' · Sectores: '+esc(o.sections||"Por definir")+'</p><p>'+esc(o.terms||"Sin condiciones comerciales")+'</p></div>'+tag(o.status||"Convenio en borrador")+'<button class="tm-btn subtle" data-op-delete="'+i+'">Eliminar</button></div>').join(""):empty("♙","Aún no hay operadores. Usa «Nuevo operador» para crear el primer convenio."))+'</div>';
      $("tm-new-operator").onclick=()=>{$("tm-operator-create").hidden=false;$("tm-op-name").focus();};
      $("tm-cancel-operator").onclick=()=>{$("tm-operator-create").hidden=true;};
      $("tm-operator-form").onsubmit=e=>{e.preventDefault();p.operators.push({id:"op-"+Date.now(),name:$("tm-op-name").value.trim(),taxId:$("tm-op-tax").value.trim(),contact:$("tm-op-contact").value.trim(),email:$("tm-op-email").value.trim(),phone:$("tm-op-phone").value.trim(),until:$("tm-op-until").value,sections:$("tm-op-sections").value.trim(),rate:$("tm-op-rate").value,terms:$("tm-op-terms").value.trim(),status:"Convenio registrado · pendiente de validación documental"});data.pilot=p;if(save(data))render();};
      root.querySelectorAll("[data-op-delete]").forEach(b=>b.onclick=()=>{if(confirm("¿Eliminar este operador del registro local?")){p.operators.splice(Number(b.dataset.opDelete),1);data.pilot=p;save(data);render();}});
    } else if (tab === "team") {
      const p=pilotData();
      root.innerHTML=heading("USUARIOS Y PERMISOS","Equipo administrativo","Registra responsables y distribuye tareas. En producción cada miembro tendrá cuenta autenticada y permisos aplicados en servidor.")+
      '<form id="tm-staff-form" class="tm-form"><div class="tm-field"><label>Nombre completo</label><input id="tm-staff-name" required maxlength="100"></div><div class="tm-field"><label>Correo de usuario</label><input id="tm-staff-email" type="email" required></div><div class="tm-field"><label>Función</label><select id="tm-staff-role"><option>Administrador principal</option><option>Encargado de reservas</option><option>Encargado de accesos</option><option>Supervisor operativo</option><option>Consulta de reportes</option></select></div><div class="tm-field"><label>Territorio asignado</label><select id="tm-staff-territory"><option>Río del Medio</option>'+data.territories.map(t=>'<option>'+esc(t.name)+'</option>').join("")+'</select></div><div class="tm-field full"><button class="tm-btn primary">Agregar al equipo</button></div></form><div class="tm-section"><h3>Equipo registrado</h3>'+tag(p.staff.length+" usuarios")+'</div><div class="tm-list">'+(p.staff.length?p.staff.map((u,i)=>'<div class="tm-row"><div class="tm-row-main"><strong>'+esc(u.name)+'</strong><p>'+esc(u.email)+' · '+esc(u.role)+' · '+esc(u.territory)+'</p></div>'+tag("Acceso demo")+'<button class="tm-btn subtle" data-staff-delete="'+i+'">Quitar</button></div>').join(""):empty("♙","Aún no hay miembros del equipo."))+'</div>';
      $("tm-staff-form").onsubmit=e=>{e.preventDefault();p.staff.push({id:"staff-"+Date.now(),name:$("tm-staff-name").value.trim(),email:$("tm-staff-email").value.trim(),role:$("tm-staff-role").value,territory:$("tm-staff-territory").value});data.pilot=p;if(save(data))render();};
      root.querySelectorAll("[data-staff-delete]").forEach(b=>b.onclick=()=>{p.staff.splice(Number(b.dataset.staffDelete),1);data.pilot=p;save(data);render();});
    } else if (tab === "angler-portal") {
      renderAnglerPortal(root);
    } else if (tab === "operator-portal") {
      renderOperatorPortal(root);
    } else if (tab === "settings") {
      const p=pilotData();
      root.innerHTML=heading("PREFERENCIAS DEL TERRITORIO","Configuración","Ajusta reglas generales, temporada y condiciones comerciales. Estos controles no estarán mezclados con la operación diaria.")+
      '<div class="tm-pilot-panel"><h3>Temporada y capacidad</h3><form id="tm-settings-form" class="tm-pilot-form"><div class="tm-field"><label>Inicio de temporada</label><input id="tm-set-start" type="date" value="'+esc(p.seasonStart)+'"></div><div class="tm-field"><label>Término de temporada</label><input id="tm-set-end" type="date" value="'+esc(p.seasonEnd)+'"></div><div class="tm-field"><label>Tarifa base por pescador (CLP)</label><input id="tm-set-price" type="number" min="0" step="1000" value="'+esc(p.price)+'"></div><div class="tm-field"><label>Capacidad de referencia por sector / día</label><input value="4 · pendiente de validar" disabled></div><div class="tm-field"><label>Medio de pago preferente</label><select id="tm-set-payment">'+["Transferencia bancaria","Pago en línea","Efectivo al ingreso","Acuerdo directo con administrador"].map(x=>'<option '+(p.paymentMethod===x?"selected":"")+'>'+x+'</option>').join("")+'</select></div><div class="tm-field"><label>Modalidad de cobro</label><select id="tm-set-mode">'+["Pago total al confirmar","Abono para reservar + saldo previo al ingreso","Pago al llegar","Facturación a operador"].map(x=>'<option '+(p.paymentMode===x?"selected":"")+'>'+x+'</option>').join("")+'</select></div><div class="tm-field full"><label>Condiciones de pago</label><textarea id="tm-set-terms" rows="3">'+esc(p.paymentTerms)+'</textarea></div><div class="tm-field full"><button class="tm-btn primary">Guardar configuración</button></div></form></div>'+
      '<div class="tm-pilot-panel"><h3>Preferencias de operación</h3><p class="tm-pilot-muted">Las reglas de conservación, accesos y sectores se administran en sus respectivas secciones. En producción se podrán definir alertas, aprobaciones automáticas y responsables del equipo.</p><div class="tm-actions"><button class="tm-btn" data-go="access">Editar accesos y reglas</button><button class="tm-btn" data-go="team">Administrar equipo</button><button class="tm-btn" data-go="operators">Convenios de operadores</button></div></div>';
      $("tm-settings-form").onsubmit=e=>{e.preventDefault();p.seasonStart=$("tm-set-start").value;p.seasonEnd=$("tm-set-end").value;p.price=$("tm-set-price").value;p.paymentMethod=$("tm-set-payment").value;p.paymentMode=$("tm-set-mode").value;p.paymentTerms=$("tm-set-terms").value.trim();if(p.seasonStart&&p.seasonEnd&&p.seasonEnd<p.seasonStart){alert("El término de temporada debe ser posterior al inicio.");return;}data.pilot=p;if(save(data))alert("Configuración guardada en este navegador.");};
      root.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{tab=b.dataset.go;render();});
    } else {
      root.innerHTML = heading("CONTENIDO TERRITORIAL", "Información y validación", "Mantén información útil para visitantes y guías: instrucciones, observaciones de terreno, condiciones y referencias verificables.") +
        `<div class="tm-grid">
          <div class="tm-card"><small>Información pública</small><div class="tm-value">01</div><p>Fichas y descripciones territoriales.</p></div>
          <div class="tm-card"><small>Validación documental</small><div class="tm-value">—</div><p>Pendiente de identidad y respaldo documental.</p></div>
        </div>
        <div class="tm-note">Las fuentes oficiales (DGA, MOP y otras) se mantienen como capas de referencia independientes. Un administrador territorial no podrá editar ni sobrescribir sus nombres o geometrías.</div>
        ${row("Ficha territorial","Descripción, normas operativas, temporadas y observaciones.","Diseño pendiente")}
        ${row("Registro de cambios","Autor, fecha, motivo y estado de revisión.","Backend pendiente")}
        ${row("Evidencia y documentos","Acreditación de representación, permisos y autorizaciones.","Verificación pendiente")}`;
    }
    root.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{tab=b.dataset.go;render();});
  }


  let pilotMapAction = null, pilotRiverLayer = null, pilotSectionLayer = null, pilotAccessLayer = null;
  const pilotDefaults = [
    {id:"catch-release",label:"Pesca exclusivamente catch & release",enabled:true},
    {id:"no-fire",label:"Prohibido encender fuego",enabled:true},
    {id:"stay-area",label:"Permanecer dentro del sector delimitado y autorizado",enabled:true},
    {id:"fences",label:"Prohibido abrir, forzar o dañar portones y alambrados",enabled:true},
    {id:"entry-exit",label:"Ingresar y salir únicamente por los puntos indicados",enabled:true},
    {id:"waste",label:"Retirar todos los residuos",enabled:true},
    {id:"vehicles",label:"No circular en vehículo fuera de caminos autorizados",enabled:true}
  ];
  function pilotData() {
    data=read();
    const p=data.pilot||{};
    if(!Array.isArray(p.sections))p.sections=[];
    if(!Array.isArray(p.accessPoints))p.accessPoints=[];
    if(!Array.isArray(p.bookings))p.bookings=[];
    if(!Array.isArray(p.operators))p.operators=[];
    if(!Array.isArray(p.staff))p.staff=[];
    if(!Array.isArray(p.policies)||!p.policies.length)p.policies=pilotDefaults.map(x=>({...x}));
    p.seasonStart=p.seasonStart||"2026-10-01";
    p.seasonEnd=p.seasonEnd||"2027-04-30";
    p.price=p.price||"";
    p.paymentMethod=p.paymentMethod||"Transferencia bancaria";
    p.paymentMode=p.paymentMode||"Pago total al confirmar";
    p.paymentTerms=p.paymentTerms||"Reserva sujeta a confirmación del administrador";
    data.pilot=p;
    return p;
  }
  function pilotRiverMatches() {
    if(typeof RIVERS==="undefined")return [];
    return RIVERS.filter(w=>amCatalogNormalize(w.name)==="rio del medio"&&w.category==="river"&&Array.isArray(w.communes)&&w.communes.includes("Laguna Blanca"));
  }
  function pilotLayers() {
    if(!pilotRiverLayer)pilotRiverLayer=L.layerGroup();
    if(!pilotSectionLayer)pilotSectionLayer=L.layerGroup();
    if(!pilotAccessLayer)pilotAccessLayer=L.layerGroup();
    pilotRiverLayer.addTo(map);pilotSectionLayer.addTo(map);pilotAccessLayer.addTo(map);
  }
  function showPilotRiver() {
    const matches=pilotRiverMatches();
    if(!matches.length){if(!document.body.classList.contains("am-admin-mode"))alert("Río del Medio no está disponible en el catálogo hidrográfico cargado. No se dibujará una geometría aproximada.");return;}
    pilotLayers();pilotRiverLayer.clearLayers();
    matches.forEach(w=>L.geoJSON({type:"FeatureCollection",features:w.features},{style:{color:"#39b9d2",weight:5,opacity:.95}}).bindPopup("<b>Río del Medio</b><br>Geometría hidrográfica de referencia · DGA").addTo(pilotRiverLayer));
    const bounds=pilotRiverLayer.getBounds();if(bounds.isValid())map.fitBounds(bounds,{padding:[55,55],maxZoom:13});
  }
  function showAvailabilityMap(date) {
    const matches=pilotRiverMatches(),p=pilotData();
    if(matches.length){pilotLayers();pilotRiverLayer.clearLayers();matches.forEach(w=>L.geoJSON({type:"FeatureCollection",features:w.features},{style:{color:"#55d9e8",weight:5,opacity:.95}}).addTo(pilotRiverLayer));}
    pilotLayers();pilotSectionLayer.clearLayers();
    p.sections.forEach(sec=>{const used=pilotCount(p,sec.id,date),left=Math.max(0,4-used),color=left===0?"#e66c6c":used?"#e8bd70":"#48c78e";if(sec.coordinates?.length>1)L.polyline(sec.coordinates,{color,weight:8,opacity:.95}).bindPopup("<b>"+esc(sec.name)+"</b><br>"+left+" de 4 cupos disponibles · "+date).addTo(pilotSectionLayer);});
    const bounds=L.featureGroup(pilotSectionLayer.getLayers()).getBounds();const riverBounds=L.featureGroup(pilotRiverLayer.getLayers()).getBounds();if(bounds.isValid())map.fitBounds(bounds,{padding:[60,60],maxZoom:14});else if(riverBounds.isValid())map.fitBounds(riverBounds,{padding:[60,60],maxZoom:13});
  }
  function drawPilotRecords() {
    pilotLayers();pilotSectionLayer.clearLayers();pilotAccessLayer.clearLayers();
    const p=pilotData();
    p.sections.forEach(s=>{
      if(s.coordinates&&s.coordinates.length>1)L.polyline(s.coordinates,{color:"#e8bd70",weight:5,opacity:.9}).bindPopup("<b>"+esc(s.name)+"</b><br>Capacidad máxima: 4 pescadores por jornada").addTo(pilotSectionLayer);
    });
    p.accessPoints.forEach(a=>{
      if(a.lat!=null&&a.lng!=null)L.marker([a.lat,a.lng]).bindPopup("<b>"+esc(a.name)+"</b><br>"+esc(a.kind==="entry"?"Ingreso":"Salida")+" · Punto operativo definido por administrador").addTo(pilotAccessLayer);
    });
  }
  function pilotCount(p,sectionId,date) {
    return p.bookings.filter(b=>b.sectionId===sectionId&&b.date===date&&b.status==="confirmed").reduce((n,b)=>n+Number(b.anglers||0),0);
  }
  function renderAnglerPortal(root) {
    const p=pilotData(),sections=p.sections,today=new Date().toISOString().slice(0,10);
    root.innerHTML=heading("EXPERIENCIA PÚBLICA","Encuentra tu próxima jornada","Explora un territorio administrado, revisa sus reglas y solicita acceso.")+
    '<div class="tm-note">DEMO: la solicitud queda pendiente de aprobación. No genera pago real ni autorización de ingreso.</div>'+
    '<div class="tm-pilot-grid"><div class="tm-pilot-panel"><h3>Solicitar acceso · Río del Medio</h3><form id="tm-angler-form" class="tm-pilot-form">'+
    '<div class="tm-field"><label>Nombre completo</label><input id="tm-ang-name" required></div><div class="tm-field"><label>Correo</label><input id="tm-ang-email" type="email" required></div>'+
    '<div class="tm-field"><label>Teléfono / WhatsApp</label><input id="tm-ang-phone" required></div><div class="tm-field"><label>Fecha de pesca</label><input id="tm-ang-date" type="date" min="'+today+'" required></div>'+
    '<div class="tm-field"><label>Sector</label><select id="tm-ang-section" required><option value="">Seleccionar</option>'+sections.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+'</option>').join("")+'</select></div>'+
    '<div class="tm-field"><label>Número de pescadores</label><select id="tm-ang-count">'+[1,2,3,4].map(n=>'<option>'+n+'</option>').join("")+'</select></div>'+
    '<div class="tm-field full"><label>Licencia / pasapescadores de cada integrante (uno por línea)</label><textarea id="tm-ang-licenses" rows="3" required placeholder="Una licencia por pescador"></textarea></div>'+
    '<div class="tm-field full"><label><input type="checkbox" id="tm-ang-accept" required> Acepto las condiciones de ingreso y conservación.</label></div>'+
    '<div class="tm-field full"><button class="tm-btn primary" '+(!sections.length?"disabled":"")+' type="submit">Enviar solicitud</button></div></form><div id="tm-ang-result"></div></div>'+
    '<div class="tm-pilot-panel"><h3>Condiciones publicadas</h3><div class="tm-pilot-list">'+p.policies.filter(x=>x.enabled).map(x=>'<div class="tm-pilot-item">'+esc(x.label)+'</div>').join("")+'</div></div></div>';
    $("tm-angler-form").onsubmit=e=>{e.preventDefault();const section=p.sections.find(x=>x.id===$("tm-ang-section").value),date=$("tm-ang-date").value,count=Number($("tm-ang-count").value),licenses=$("tm-ang-licenses").value.split(/\n|,/).map(x=>x.trim()).filter(Boolean);if(!section)return;if(licenses.length!==count){alert("Ingresa exactamente una licencia por cada pescador ("+count+").");return;}if(p.seasonStart&&date<p.seasonStart||p.seasonEnd&&date>p.seasonEnd){alert("Fecha fuera de temporada.");return;}const left=4-pilotCount(p,section.id,date);if(count>left){alert("Cupo insuficiente. Disponibles: "+left+".");return;}p.bookings.push({id:"rm-"+Date.now(),source:"angler",sectionId:section.id,sectionName:section.name,date,anglers:count,anglerName:$("tm-ang-name").value.trim(),contact:$("tm-ang-phone").value.trim(),email:$("tm-ang-email").value.trim(),licenses,acceptedPolicies:p.policies.filter(x=>x.enabled).map(x=>x.id),status:"pending",pricePerAngler:Number(p.price)||0,totalAmount:(Number(p.price)||0)*count,createdAt:new Date().toISOString()});data.pilot=p;if(save(data)){$("tm-ang-result").innerHTML='<div class="tm-note">Solicitud recibida. Pendiente de aprobación. Total referencial: $'+((Number(p.price)||0)*count).toLocaleString("es-CL")+' CLP. No autoriza el ingreso.</div>';e.target.reset();}};
  }
  function renderOperatorPortal(root) {
    const p=pilotData(),sections=p.sections,today=new Date().toISOString().slice(0,10);
    root.innerHTML=heading("ESPACIO DE OPERADORES","Solicitar cupos para tus clientes","Gestiona solicitudes para sectores de un territorio con el que mantienes una relación comercial.")+
    '<div class="tm-note">DEMO LOCAL: las solicitudes se incorporan a la bandeja del administrador de este navegador.</div>'+
    '<div class="tm-pilot-panel"><form id="tm-operator-request" class="tm-pilot-form"><div class="tm-field"><label>Operador / empresa</label><select id="tm-portal-operator" required><option value="">Seleccionar operador</option>'+p.operators.map(o=>'<option>'+esc(o.name)+'</option>').join("")+'</select></div><div class="tm-field"><label>Contacto responsable</label><input id="tm-portal-contact" required></div>'+
    '<div class="tm-field"><label>Fecha</label><input id="tm-portal-date" type="date" min="'+today+'" required></div><div class="tm-field"><label>Sector</label><select id="tm-portal-section" required><option value="">Seleccionar</option>'+sections.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+'</option>').join("")+'</select></div>'+
    '<div class="tm-field"><label>Pescadores</label><select id="tm-portal-count">'+[1,2,3,4].map(n=>'<option>'+n+'</option>').join("")+'</select></div><div class="tm-field"><label>Forma de pago</label><select id="tm-portal-payment"><option>Facturación a operador</option><option>Transferencia bancaria</option><option>Pago en línea</option></select></div>'+
    '<div class="tm-field full"><label>Datos del grupo / observaciones</label><textarea id="tm-portal-notes" rows="2"></textarea></div><div class="tm-field full"><button class="tm-btn primary" '+(!sections.length?"disabled":"")+' type="submit">Solicitar sector</button></div></form></div>';
    $("tm-operator-request").onsubmit=e=>{e.preventDefault();const op=$("tm-portal-operator").value,section=p.sections.find(x=>x.id===$("tm-portal-section").value),date=$("tm-portal-date").value,count=Number($("tm-portal-count").value);if(!op){alert("Registra y selecciona un operador con convenio.");return;}if(!section)return;const agreement=p.operators.find(x=>x.name===op);if(agreement?.sections&&!agreement.sections.toLowerCase().includes(section.name.toLowerCase())&&!agreement.sections.toLowerCase().includes("todos")){alert("El sector no figura entre los autorizados en el convenio.");return;}if(count>4-pilotCount(p,section.id,date)){alert("Cupo insuficiente para esa fecha.");return;}p.bookings.push({id:"rm-"+Date.now(),source:"operator",sectionId:section.id,sectionName:section.name,date,anglers:count,operator:op,contact:$("tm-portal-contact").value.trim(),payment:$("tm-portal-payment").value,message:$("tm-portal-notes").value.trim(),pricePerAngler:Number(p.price)||0,totalAmount:(Number(p.price)||0)*count,status:"pending",createdAt:new Date().toISOString()});data.pilot=p;if(save(data)){alert("Solicitud incorporada a la bandeja del administrador.");e.target.reset();}};
  }

  function renderRioMedio(root) {
    const p=pilotData(),matches=pilotRiverMatches(),sections=p.sections||[],access=p.accessPoints||[];
    const confirmed=p.bookings.filter(b=>b.status==="confirmed").length,pending=p.bookings.filter(b=>b.status==="pending").length;
    root.innerHTML=heading("TERRITORIO PILOTO · CLIENTE FUNDADOR","Río del Medio","Gestión operativa del territorio de Osiana en Laguna Blanca. La cartografía y las geometrías se preparan desde AnglerMap; la administradora revisa la información y valida las condiciones de uso.")+
      '<div class="tm-note">La geometría del cauce se consulta desde el inventario hidrográfico DGA. No se asigna automáticamente a un predio: el río puede atravesar varias parcelas. Los caminos MOP son referencias viales y no equivalen a accesos autorizados. Las secciones, accesos y reglas se publicarán solo después de su preparación cartográfica y validación por Osiana.</div>'+
      '<div class="tm-actions"><button class="tm-btn primary" id="tm-rm-show-river">Localizar Río del Medio en el mapa</button><button class="tm-btn" id="tm-rm-show-sag">Mostrar predios SAG de referencia</button></div>'+
      '<div class="tm-grid"><div class="tm-card"><small>Geometría hidrográfica DGA</small><div class="tm-value">'+(matches.length?"Disponible":"Pendiente")+'</div><p>Referencia del cauce; no determina propiedad ni acceso.</p></div><div class="tm-card"><small>Sectores preparados</small><div class="tm-value">'+sections.length+'</div><p>Se mostrarán cuando AnglerMap cargue sus geometrías preliminares.</p></div><div class="tm-card"><small>Accesos por validar</small><div class="tm-value">'+access.length+'</div><p>No se presume autorización de ingreso.</p></div><div class="tm-card"><small>Solicitudes registradas</small><div class="tm-value">'+(confirmed+pending)+'</div><p>'+pending+' pendientes · '+confirmed+' confirmadas en este navegador.</p></div></div>'+
      '<div class="tm-pilot-grid"><div class="tm-pilot-panel"><h3>Sectores de pesca</h3><p class="tm-pilot-muted">La delimitación y edición de geometrías queda a cargo de AnglerMap. Osiana podrá revisar los nombres, la pertinencia operativa, las reglas y la capacidad de cada sector.</p><div class="tm-pilot-list">'+(sections.length?sections.map((s,i)=>'<div class="tm-pilot-item"><strong>'+esc(s.name)+'</strong><small>Geometría preparada · pendiente de validación por Osiana · '+(s.notes?esc(s.notes):"Sin observaciones")+'</small><button class="tm-btn subtle" data-rm-zoom="'+i+'">Ver en mapa</button></div>').join(""):empty("〰","Aún no hay sectores publicados. AnglerMap preparará una propuesta inicial para que Osiana la revise."))+'</div></div>'+
      '<div class="tm-pilot-panel"><h3>Accesos y puntos de ingreso</h3><p class="tm-pilot-muted">Los puntos se incorporarán después de la revisión cartográfica y la confirmación expresa de los accesos permitidos.</p><div class="tm-pilot-list">'+(access.length?access.map((a,i)=>'<div class="tm-pilot-item"><strong>'+esc(a.name)+'</strong><small>'+esc(a.kind==="entry"?"Ingreso":"Salida")+' · pendiente de validación</small><button class="tm-btn subtle" data-rm-zoom-access="'+i+'">Ver en mapa</button></div>').join(""):empty("⌖","No hay accesos cargados ni autorizados todavía."))+'</div></div></div>'+
      '<div class="tm-note">La capacidad inicial de 4 pescadores por sector y jornada se conserva solo como hipótesis de trabajo del prototipo. No se publicará como regla hasta que Osiana la valide.</div>';
    $("tm-rm-show-river").onclick=showPilotRiver;
    $("tm-rm-show-sag").onclick=()=>window.amToggleSagLayer&&window.amToggleSagLayer(true);
    root.querySelectorAll("[data-rm-zoom]").forEach(b=>b.onclick=()=>{const sec=sections[Number(b.dataset.rmZoom)];if(sec?.coordinates?.length)map.fitBounds(L.latLngBounds(sec.coordinates),{padding:[50,50]});});
    root.querySelectorAll("[data-rm-zoom-access]").forEach(b=>b.onclick=()=>{const point=access[Number(b.dataset.rmZoomAccess)];if(point)map.setView([point.lat,point.lng],15);});
  }
  let importedLayer = L.layerGroup().addTo(map);
  function refreshImportedLayers() {
    if (importedLayer) importedLayer.clearLayers();
    const current = read();
    current.imports.forEach((item,index) => {
      try {
        L.geoJSON(item.geojson, {
          style: () => ({color:"#e8bd70",weight:2,dashArray:"7 5",fillColor:"#d4a64f",fillOpacity:.12}),
          pointToLayer: (_feature,latlng) => L.circleMarker(latlng,{radius:5,color:"#e8bd70",weight:2,fillOpacity:.75}),
          onEachFeature: (feature,featureLayer) => {
            const props = feature.properties || {};
            const details = Object.entries(props).slice(0,8).map(([k,v])=>"<b>"+esc(k)+":</b> "+esc(typeof v==="object"?JSON.stringify(v):v)).join("<br>");
            featureLayer.bindPopup("<b>"+esc(item.name)+"</b><br><small>Cartografía importada · pendiente de validar</small>"+(details?"<hr>"+details:""));
          }
        }).addTo(importedLayer);
      } catch(error) { console.warn("No se pudo dibujar una capa importada",index,error); }
    });
  }
  function zoomImported(index) {
    const item=read().imports[index]; if(!item)return;
    try { const bounds=L.geoJSON(item.geojson).getBounds(); if(bounds.isValid()){shell.classList.remove("open");map.fitBounds(bounds,{padding:[45,45],maxZoom:13});} }
    catch(error) { alert("No se pudo localizar la geometría importada."); }
  }
  function parseKml(text) {
    const xml=new DOMParser().parseFromString(text,"application/xml");
    if(xml.querySelector("parsererror")) throw new Error("El archivo KML no tiene XML válido.");
    const features=[];
    const coords=node=>node.textContent.trim().split(/\s+/).filter(Boolean).map(pair=>{const p=pair.split(",").map(Number);return [p[0],p[1],...(p.length>2?[p[2]]:[])];});
    xml.querySelectorAll("Placemark").forEach(pm=>{
      const properties={}; const name=pm.querySelector(":scope > name"); if(name)properties.name=name.textContent.trim();
      pm.querySelectorAll("ExtendedData Data").forEach(d=>{const k=d.getAttribute("name"),v=d.querySelector("value");if(k&&v)properties[k]=v.textContent.trim();});
      pm.querySelectorAll("Point,LineString,Polygon").forEach(g=>{
        let geometry=null;
        if(g.tagName==="Point"){const c=g.querySelector("coordinates");if(c)geometry={type:"Point",coordinates:coords(c)[0]};}
        if(g.tagName==="LineString"){const c=g.querySelector("coordinates");if(c)geometry={type:"LineString",coordinates:coords(c)};}
        if(g.tagName==="Polygon"){const rings=[...g.querySelectorAll(":scope > outerBoundaryIs coordinates, :scope > innerBoundaryIs coordinates")].map(coords);if(rings.length)geometry={type:"Polygon",coordinates:rings};}
        if(geometry)features.push({type:"Feature",properties:{...properties},geometry});
      });
    });
    if(!features.length)throw new Error("El KML no contiene puntos, líneas o polígonos compatibles.");
    return {type:"FeatureCollection",features};
  }
  async function importTerritoryFile() {
    const input=$("tm-import-file"),file=input.files&&input.files[0]; if(!file){alert("Selecciona primero un archivo GeoJSON o KML.");return;}
    if(file.size>10*1024*1024){alert("El archivo supera el límite de 10 MB.");return;}
    const ext=file.name.split(".").pop().toLowerCase(); if(!["geojson","json","kml"].includes(ext)){alert("Formato no admitido. Usa GeoJSON o KML.");return;}
    try {
      const raw=await file.text(),geojson=ext==="kml"?parseKml(raw):JSON.parse(raw);
      const collection=geojson.type==="FeatureCollection"?geojson:geojson.type==="Feature"?{type:"FeatureCollection",features:[geojson]}:null;
      if(!collection||!Array.isArray(collection.features)||!collection.features.length)throw new Error("El archivo debe contener un Feature o FeatureCollection GeoJSON.");
      if(collection.features.length>10000)throw new Error("El archivo supera el límite de 10.000 elementos.");
      const valid=collection.features.filter(f=>f&&f.type==="Feature"&&f.geometry&&["Point","MultiPoint","LineString","MultiLineString","Polygon","MultiPolygon","GeometryCollection"].includes(f.geometry.type));
      if(!valid.length)throw new Error("No se encontraron geometrías compatibles.");
      const name=prompt("Nombre de esta capa (por ejemplo, Catastro predial SAG):",file.name.replace(/\.[^.]+$/,"")); if(!name||!name.trim())return;
      const source=prompt("Fuente o institución de origen (si se desconoce, dejar en blanco):","No declarada")||"No declarada";
      const current=read(); current.imports.push({id:"imp-"+Date.now(),name:name.trim(),fileName:file.name,format:ext.toUpperCase(),source:source.trim(),featureCount:valid.length,importedAt:new Date().toISOString(),status:"pending-validation",geojson:{type:"FeatureCollection",features:valid}});
      if(save(current)){data=current;refreshImportedLayers();render();alert("Importación local completada. La capa queda pendiente de validación.");}
    } catch(error) { alert("No se pudo importar el archivo: "+error.message); }
  }

  function open() { if($("profileSelect").value==="admin"){openAdminTerritory(pilotRiverMatches()[0]);return;} shell.classList.add("open"); $("adminSection").hidden=false; render(); }
  function close() { shell.classList.remove("open"); document.body.classList.remove("am-admin-mode"); pilotMapAction=null; const controls=$("tm-rm-draw-controls");if(controls)controls.remove(); if(importedLayer)importedLayer.clearLayers(); if(pilotRiverLayer)pilotRiverLayer.clearLayers(); if(pilotSectionLayer)pilotSectionLayer.clearLayers(); if(pilotAccessLayer)pilotAccessLayer.clearLayers(); if(draft){draft=null; if(draftLayer){map.removeLayer(draftLayer);draftLayer=null;}} }
  function createTerritory(points) {
    const name=prompt("Nombre del territorio o sector:");
    if(!name || !name.trim()) return;
    const commune=prompt("Comuna:", "Por definir") || "Por definir";
    const waterbody=prompt("Cuerpo de agua asociado (río, lago o laguna):","Por definir") || "Por definir";
    data=read(); data.territories.push({id:"ter-"+Date.now(),name:name.trim(),commune:commune.trim(),waterbody:waterbody.trim(),points:points.map(p=>[p.lat,p.lng]),createdAt:new Date().toISOString(),status:"draft"});
    save(data); draft=null; if(draftLayer){map.removeLayer(draftLayer);draftLayer=null;} tab="territories";render();
  }
  function startDrawing() {
    if(draft){draft=null;if(draftLayer){map.removeLayer(draftLayer);draftLayer=null;}}
    draft=[]; $("tm-draw-note").textContent="Modo de delimitación activo: haz clic en el mapa para agregar vértices. Se requieren tres o más puntos. Pulsa «Finalizar» cuando termines.";
    const finish=document.createElement("button");finish.className="tm-btn primary";finish.id="tm-finish";finish.textContent="Finalizar polígono";$("tm-draw-note").appendChild(finish);
    finish.onclick=()=>{if(!draft||draft.length<3){alert("Marca al menos tres vértices.");return;}createTerritory(draft);};
    const cancel=document.createElement("button");cancel.className="tm-btn";cancel.textContent="Cancelar";cancel.style.marginLeft="8px";$("tm-draw-note").appendChild(cancel);
    cancel.onclick=()=>{draft=null;if(draftLayer){map.removeLayer(draftLayer);draftLayer=null;}render();};
  }
  shell.querySelectorAll("[data-tm-tab]").forEach(b=>b.addEventListener("click",()=>{tab=b.dataset.tmTab;render();}));
  $("tm-close").onclick=close;
  $("tm-settings").onclick=()=>{tab="settings";render();};
  window.addEventListener("am-sag-associations-updated",()=>{if(shell.classList.contains("open")&&tab==="territories")render();});
  $("profileSelect").onchange=e=>{
    if(e.target.value==="admin"){openAdminTerritory(pilotRiverMatches()[0]);} else if(e.target.value==="operator"){tab="operator-portal";shell.classList.add("open");render();} else if(e.target.value==="angler"){tab="angler-portal";shell.classList.add("open");render();} else {close();document.body.classList.remove("am-admin-mode");}
  };
  $("territoryBtn").onclick=()=>{tab="territories";open();};
  $("accessBtn").onclick=()=>{tab="access";open();};
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&shell.classList.contains("open"))close();});
  const requestedProfile=new URLSearchParams(location.search).get("profile");
  if(["admin","operator","angler"].includes(requestedProfile)){ $("profileSelect").value=requestedProfile; if(requestedProfile==="admin")openAdminTerritory(pilotRiverMatches()[0]);else{tab=requestedProfile==="operator"?"operator-portal":"angler-portal";shell.classList.add("open");render();} }
  console.info("AnglerMap Territory Manager: interfaz demo cargada; sin backend ni permisos reales.");
})();