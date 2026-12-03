(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))r(o);new MutationObserver(o=>{for(const u of o)if(u.type==="childList")for(const l of u.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&r(l)}).observe(document,{childList:!0,subtree:!0});function i(o){const u={};return o.integrity&&(u.integrity=o.integrity),o.referrerPolicy&&(u.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?u.credentials="include":o.crossOrigin==="anonymous"?u.credentials="omit":u.credentials="same-origin",u}function r(o){if(o.ep)return;o.ep=!0;const u=i(o);fetch(o.href,u)}})();async function P(e,t){const i=await fetch(e,{...t,headers:{...t?.body instanceof FormData?{}:{"Content-Type":"application/json"},...t?.headers||{}}});if(!i.ok){let r=`HTTP ${i.status}`;try{const o=await i.json();o?.error&&(r=o.error)}catch{}throw new Error(r)}return i.json()}function ue(){const e=new Date,t=e.getFullYear(),i=String(e.getMonth()+1).padStart(2,"0"),r=String(e.getDate()).padStart(2,"0");return`${t}-${i}-${r}`}const C={getBootstrap(e){const t=new URLSearchParams;return t.set("today",ue()),e&&t.set("date",e),P(`/api/v1/bootstrap?${t.toString()}`)},getTrend(e,t){const i=`?metric=${encodeURIComponent(e)}&horizon=${encodeURIComponent(t)}`;return P(`/api/v1/trends${i}`)},updatePreferences(e){return P("/api/v1/preferences",{method:"PUT",body:JSON.stringify(e)})},updateActivePhase(e){return P("/api/v1/phases/active",{method:"PUT",body:JSON.stringify(e)})},logCheckin(e){return P("/api/v1/checkins",{method:"POST",body:JSON.stringify(e)})},createExercise(e){return P("/api/v1/exercises",{method:"POST",body:JSON.stringify(e)})},saveProgram(e){return P("/api/v1/program",{method:"PUT",body:JSON.stringify(e)})},deleteWorkout(e){return P(`/api/v1/workouts/${encodeURIComponent(e)}`,{method:"DELETE"})},logWorkout(e){return P("/api/v1/workouts",{method:"POST",body:JSON.stringify(e)})},syncWorkoutsBatch(e){return P("/api/v1/workouts/sync",{method:"POST",body:JSON.stringify({workouts:e})})},logBody(e,t,i){return P("/api/v1/body",{method:"POST",body:JSON.stringify({weight_lb:e,body_fat_pct:t||0,local_date:i||""})})},saveCalibration(e,t,i,r){return P("/api/v1/calibrations",{method:"POST",body:JSON.stringify({local_date:r||"",gh_readiness:e,gh_sleep_score:t,gh_cardio_load:i})})},importXLSXFile(e){const t=new FormData;return t.append("file",e),P("/api/v1/import/xlsx",{method:"POST",body:t})},importXLSXUrl(e){return P("/api/v1/import/xlsx",{method:"POST",body:JSON.stringify({sheet_url:e})})},importFITFile(e,t){const i=new FormData;return i.append("file",e),t&&i.append("title",t),P("/api/v1/import/fit",{method:"POST",body:i})},generateSampleFIT(){return P("/api/v1/import/fit",{method:"POST",body:JSON.stringify({generate_sample:!0,title:"Garmin Threshold Progression (.FIT)"})})},getSampleSHLink(){return P("/api/v1/import/medical/sample-shlink")},importMedical(e){return P("/api/v1/import/medical",{method:"POST",body:JSON.stringify(e)})},seedDemo(){return P("/api/v1/demo/seed",{method:"POST",body:"{}"})},triggerSync(){return P("/api/v1/integrations/sync",{method:"POST",body:"{}"})}};function fe(e,t="var(--m3-teal)",i=72,r=24){const o=e.filter(m=>m!=null&&!Number.isNaN(m));if(o.length<2)return`<svg width="${i}" height="${r}" viewBox="0 0 ${i} ${r}"></svg>`;const u=Math.min(...o),l=Math.max(...o),n=Math.max(1,l-u),p=3,f=4,s=(i-p*2)/Math.max(1,e.length-1);let h="",x=!1,c=0,d=0;return e.forEach((m,g)=>{if(m==null||Number.isNaN(m)){x=!1;return}const y=p+g*s,$=r-f-(m-u)/n*(r-f*2);h+=`${x?"L":"M"}${y.toFixed(1)},${$.toFixed(1)} `,x=!0,c=y,d=$}),`
    <svg width="${i}" height="${r}" viewBox="0 0 ${i} ${r}" style="overflow: visible; flex-shrink: 0;" aria-hidden="true">
      <path d="${h.trim()}" fill="none" stroke="${t}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="${c.toFixed(1)}" cy="${d.toFixed(1)}" r="2.6" fill="${t}" />
    </svg>
  `}function ve(e,t,i,r="--m3-teal",o){if(!e||!t.length)return;const u=e.getBoundingClientRect(),l=Math.max(220,u.width||320),n=Math.max(90,u.height||120),p=window.devicePixelRatio||1;e.width=Math.round(l*p),e.height=Math.round(n*p);const f=e.getContext("2d");if(!f)return;f.scale(p,p),f.clearRect(0,0,l,n);const s=getComputedStyle(document.getElementById("m3-app")||document.documentElement),h=s.getPropertyValue(r).trim()||"#0b7f6b",x=s.getPropertyValue("--m3-surface-dim").trim()||"#e2ebe8",c=s.getPropertyValue("--m3-ink-2").trim()||"#556b67",d=s.getPropertyValue("--m3-hairline").trim()||"rgba(0,0,0,0.1)",m=10,y=n-m-20,$=Math.max(o||1,...t,1)*1.1;if(o&&o>0){const D=m+y-o/$*y;f.save(),f.setLineDash([4,4]),f.strokeStyle=d,f.lineWidth=1.2,f.beginPath(),f.moveTo(4,D),f.lineTo(l-4,D),f.stroke(),f.restore()}const M=t.length,T=(l-8)/M,I=Math.max(5,Math.min(18,T*.58));t.forEach((D,A)=>{const O=4+T*A+T/2,H=O-I/2;De(f,H,m,I,y,I/2,x);const R=Math.max(D>0?5:0,Math.max(0,D)/$*y);R>0&&De(f,H,m+y-R,I,R,I/2,h),(M<=7||A===0||A===Math.floor(M/2)||A===M-1||M===24&&A%6===0)&&i[A]&&(f.fillStyle=c,f.font="600 10px -apple-system, BlinkMacSystemFont, sans-serif",f.textAlign="center",f.fillText(i[A],O,n-5))})}function Ue(e,t,i="--m3-coral"){if(!e||t.length<2)return;const r=e.getBoundingClientRect(),o=Math.max(90,r.width||130),u=Math.max(30,r.height||38),l=window.devicePixelRatio||1;e.width=Math.round(o*l),e.height=Math.round(u*l);const n=e.getContext("2d");if(!n)return;n.scale(l,l),n.clearRect(0,0,o,u);const f=getComputedStyle(document.getElementById("m3-app")||document.documentElement).getPropertyValue(i).trim()||"#df3c2a",s=Math.min(...t),h=Math.max(...t),x=Math.max(1,h-s),c=(o-8)/(t.length-1);n.strokeStyle=f,n.lineWidth=2.2,n.lineCap="round",n.lineJoin="round",n.beginPath(),t.forEach((d,m)=>{const g=4+m*c,y=u-5-(d-s)/x*(u-10);m===0?n.moveTo(g,y):n.lineTo(g,y)}),n.stroke()}function De(e,t,i,r,o,u,l){const n=Math.min(u,r/2,o/2);e.fillStyle=l,e.beginPath(),e.moveTo(t+n,i),e.arcTo(t+r,i,t+r,i+o,n),e.arcTo(t+r,i+o,t,i+o,n),e.arcTo(t,i+o,t,i,n),e.arcTo(t,i,t+r,i,n),e.closePath(),e.fill()}function Qe(e,t){const l=Math.max(8,Math.min(262,262*Math.min(1,Math.max(0,e)))),n=Math.max(8,Math.min(190,190*Math.min(1,Math.max(0,t))));return`
    <svg width="132" height="132" viewBox="0 0 136 136" aria-hidden="true">
      <g transform="rotate(140 68 68)">
        <circle cx="68" cy="68" r="58" fill="none" stroke="var(--m3-teal-track)" stroke-width="11"
          stroke-linecap="round" stroke-dasharray="262 ${364.4}" />
        <circle cx="68" cy="68" r="58" fill="none" stroke="var(--m3-teal)" stroke-width="11"
          stroke-linecap="round" stroke-dasharray="${l.toFixed(1)} ${364.4}" />
        <circle cx="68" cy="68" r="42" fill="none" stroke="var(--m3-amber-track)" stroke-width="10"
          stroke-linecap="round" stroke-dasharray="190 ${263.9}" />
        <circle cx="68" cy="68" r="42" fill="none" stroke="var(--m3-amber)" stroke-width="10"
          stroke-linecap="round" stroke-dasharray="${n.toFixed(1)} ${263.9}" />
      </g>
    </svg>
  `}function Je(e,t,i){const o=2*Math.PI*13,u=o*.82,l=Math.max(3,Math.min(u,u*Math.min(1,Math.max(0,e))));return`
    <div style="position: relative; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;">
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <g transform="rotate(122 16 16)">
          <circle cx="16" cy="16" r="13" fill="none" stroke="var(--m3-teal-track)" stroke-width="3.2"
            stroke-linecap="round" stroke-dasharray="${u.toFixed(1)} ${o.toFixed(1)}" />
          <circle cx="16" cy="16" r="13" fill="none" stroke="var(--m3-teal)" stroke-width="3.2"
            stroke-linecap="round" stroke-dasharray="${l.toFixed(1)} ${o.toFixed(1)}" />
        </g>
      </svg>
      <span class="tabular" style="position: absolute; font-size: 11px; font-weight: ${i?800:600};">${t}</span>
    </div>
  `}function _e(e,t,i,r=64){const u=2*Math.PI*24,l=u*.74,n=Math.max(.05,Math.min(1,e/100)),p=l*n;return`
    <div style="position: relative; width: ${r}px; height: ${r}px; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;">
      <svg width="${r}" height="${r}" viewBox="0 0 60 60" aria-hidden="true">
        <g transform="rotate(136 30 30)">
          <circle cx="30" cy="30" r="24" fill="none" stroke="${i}" stroke-width="6.2"
            stroke-linecap="round" stroke-dasharray="${l.toFixed(1)} ${u.toFixed(1)}" />
          <circle cx="30" cy="30" r="24" fill="none" stroke="${t}" stroke-width="6.2"
            stroke-linecap="round" stroke-dasharray="${p.toFixed(1)} ${u.toFixed(1)}" />
        </g>
      </svg>
      <span class="tabular" style="position: absolute; font-size: 16px; font-weight: 800; letter-spacing: -0.02em;">${Math.round(e)}</span>
    </div>
  `}function Xe(e,t,i,r,o){const u=Math.max(1,e+t+i+r),l=46,n=2*Math.PI*l,p=8,f=[{val:e,color:"var(--m3-blue)"},{val:t,color:"var(--m3-teal)"},{val:i,color:"var(--m3-amber)"},{val:Math.max(8,r),color:"var(--m3-coral)"}];let s=0;return`
    <div style="position: relative; width: 120px; height: 120px; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center;">
      <svg width="120" height="120" viewBox="0 0 120 120" aria-hidden="true">
        <g transform="rotate(-90 60 60)">${f.map(x=>{const c=x.val/u*n,d=Math.max(4,c-p),m=`<circle cx="60" cy="60" r="${l}" fill="none" stroke="${x.color}" stroke-width="11"
        stroke-linecap="round" stroke-dasharray="${d.toFixed(1)} ${n.toFixed(1)}"
        stroke-dashoffset="${(-s).toFixed(1)}" />`;return s+=c,m}).join("")}</g>
      </svg>
      <div style="position: absolute; text-align: center;">
        <div class="tabular" style="font-size: 20px; font-weight: 800; line-height: 1.05;">${Math.round(o)}%</div>
        <div style="font-size: 11px; color: var(--m3-ink-2); font-weight: 600;">Efficiency</div>
      </div>
    </div>
  `}const Ze={settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',sync:'<path d="M17 2l4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',dark_mode:'<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',light_mode:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',close:'<path d="M18 6L6 18M6 6l12 12"/>',check:'<path d="M20 6L9 17l-5-5"/>',edit:'<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',chevron_down:'<path d="M6 9l6 6 6-6"/>',chevron_up:'<path d="M18 15l-6-6-6 6"/>',chevron_right:'<path d="M9 18l6-6-6-6"/>',plus:'<path d="M12 5v14M5 12h14"/>',timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',scale:'<path d="M6 7h12M4 12h16M8 7v10M16 7v10M3 10v4M21 10v4"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/>',star:'<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',bolt:'<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',spark:'<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/>',insights:'<path d="M3 17l5-5 4 4 8-9"/><path d="M16 7h4v4"/>',calendar:'<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>'};function S(e,t=16,i=2){const r=Ze[e];return`<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${i}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display: inline-block; vertical-align: -0.15em; flex-shrink: 0;">${r}</svg>`}const Ye=[{key:"1m",label:"1M"},{key:"3m",label:"3M"},{key:"ytd",label:"YTD"},{key:"1y",label:"1Y"},{key:"all",label:"ALL"}];function et(e,t,i,r=!1){const o=e?.title||"Bench Press (Working Weight)",u=e?.current||"--",l=e?.delta||"Loading trajectory…",n=e?.summary||"All-time consistency",p=e?.insight||"Tap or drag across the chart to inspect dates, gaps, plateaus, and equipment shifts.",f=e?.key||"lift:bench-press",s=!!e?.alt_series?.points?.length,h=e?.period_stats||[],x=t.slice(0,22).map(y=>`
      <button
        type="button"
        class="m3-chip m3-carousel-item"
        id="chip-metric-${y.key.replace(/[^a-z0-9-]/gi,"-")}"
        data-metric-chip="${y.key}"
        data-sel="${y.key===f?"true":"false"}"
      >${N(y.label)}</button>
    `).join(""),c=Ye.map(y=>`
      <button
        type="button"
        id="btn-hz-${y.key}"
        data-hz-btn="${y.key}"
        data-on="${i===y.key?"true":"false"}"
      >${y.label}</button>
    `).join(""),d=e?.monthly_density?.length?e.monthly_density:e?.density||[],m=e?.monthly_labels?.length?e.monthly_labels:e?.labels||[],g=d.slice(-56).map((y,$)=>{const M=m[$]||"";let T="var(--m3-surface-dim)";return y>=5?T="var(--m3-teal)":y>=3?T="hsla(170, 74%, 38%, 0.68)":y>=1&&(T="hsla(170, 64%, 44%, 0.36)"),`<div class="density-cell" title="${N(M)}: ${y} entries" style="background: ${T};"></div>`}).join("");return`
    <section id="trend-explorer-card" class="m3-seam" aria-label="Longitudinal Trajectory and Regime Explorer">
      <div class="m3-seam-top" style="padding: 15px 16px 12px 16px; display: flex; flex-direction: column; gap: 10px;">
        <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;">
          <div>
            <div style="font-size: 11px; font-weight: 800; color: var(--m3-teal); letter-spacing: 0.04em;">
              HISTORY &amp; PROGRESSION
            </div>
            <div id="trend-metric-title" style="font-size: 17px; font-weight: 800; margin-top: 1px;">
              ${N(o)}
            </div>
          </div>

          <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
            <div class="m3-seg" role="group" aria-label="Time Horizon">
              ${c}
            </div>
            ${r?`<button type="button" id="btn-close-explorer" class="m3-pill" style="padding: 5px 10px;">${S("close",13)} Close</button>`:""}
          </div>
        </div>

        <div id="trend-metric-chips" class="m3-carousel" style="gap: 6px;">
          ${x}
        </div>
      </div>

      <div class="m3-seam-mid" style="padding: 14px 16px;">
        <div style="display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 10px;">
          <div style="display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap;">
            <span id="trend-current-val" class="tabular" style="font-size: 26px; font-weight: 800; letter-spacing: -0.02em;">
              ${N(u)}
            </span>
            <span id="trend-delta-badge" class="badge-trend tabular" style="background: var(--m3-teal-tint); color: var(--m3-on-teal);">
              ${N(l)}
            </span>
          </div>
          <div id="trend-scrub-readout" class="tabular" style="font-size: 12px; color: var(--m3-ink-2); font-weight: 600;">
            Tap/drag chart to inspect dates, plateaus &amp; gaps
          </div>
        </div>

        ${h.length>0?`
            <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; margin-bottom: 12px;">
              ${h.map(y=>{const $=i===y.key,M=!y.has_data||y.neutral?"var(--m3-ink-2)":y.positive?"var(--m3-teal)":"var(--m3-coral)";return`
                    <button
                      type="button"
                      data-hz-btn="${y.key}"
                      style="text-align: left; background: ${$?"var(--m3-teal-tint)":"var(--m3-surface-dim)"}; border: 1.5px solid ${$?"var(--m3-teal)":"transparent"}; border-radius: 14px; padding: 8px 10px; display: flex; flex-direction: column; gap: 1px; transition: background-color 130ms ease, border-color 130ms ease;"
                    >
                      <span style="font-size: 10.5px; font-weight: 700; color: ${$?"var(--m3-on-teal)":"var(--m3-ink-2)"};">${N(y.label)}</span>
                      <span class="tabular" style="font-size: 14px; font-weight: 800; color: ${M};">${N(y.pct_text)}</span>
                      <span class="tabular" style="font-size: 10.5px; color: var(--m3-ink-2);">${N(y.delta_text)}</span>
                    </button>
                  `}).join("")}
            </div>
          `:""}

        <div style="width: 100%; height: 204px; position: relative;">
          <canvas id="longTermCanvas" style="width: 100%; height: 100%; cursor: crosshair; touch-action: pan-y;"></canvas>
        </div>

        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 8px; font-size: 11px; color: var(--m3-ink-2);">
          <span style="display: inline-flex; align-items: center; gap: 5px;">
            <span style="width: 12px; height: 3px; border-radius: 2px; background: var(--m3-teal);"></span>${s?"45 lb Barbell (=45+…)":"Primary Trajectory"}
          </span>
          <span style="display: inline-flex; align-items: center; gap: 5px;">
            <span style="width: 10px; height: 8px; border: 1px dashed var(--m3-gap-stroke); background: var(--m3-gap-fill); border-radius: 2px;"></span>No-Data Gap
          </span>
          <span style="display: inline-flex; align-items: center; gap: 5px;">
            <span style="width: 10px; height: 8px; background: var(--m3-plateau-fill); border-radius: 2px;"></span>Plateau Zone
          </span>
          ${s&&e?.alt_series?`<span
                   style="display: inline-flex; align-items: center; gap: 5px; cursor: help;"
                   title="Sessions logged with =15+… or =20+… (lighter / counterbalanced Smith bar) instead of a 45 lb Olympic bar. Plotted separately so they don't create fake dips on your 45 lb barbell line."
                 >
                   <span style="width: 8px; height: 8px; border-radius: 999px; border: 2px solid var(--m3-amber);"></span>${N(e.alt_series.label)}
                 </span>`:""}
        </div>
      </div>

      <div class="m3-seam-bot" style="padding: 12px 16px 14px 16px; display: flex; flex-direction: column; gap: 8px;">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px;">
          <span style="font-weight: 700;">Consistency Density (All Time)</span>
          <span class="tabular" style="color: var(--m3-ink-2);">${N(n)}</span>
        </div>
        <div class="density-strip">
          ${g}
        </div>
        <div id="trend-insight-banner" style="background: var(--m3-surface-dim); border-radius: 14px; padding: 9px 12px; font-size: 12px; color: var(--m3-ink); display: flex; align-items: flex-start; gap: 8px;">
          <span style="color: var(--m3-teal); display: inline-flex; margin-top: 1px;">${S("insights",14)}</span>
          <span>${N(p)}</span>
        </div>
      </div>
    </section>
  `}function tt(e,t,i){if(!e||!i||!i.series?.length)return;let r=null;const o=()=>{const l=e.getBoundingClientRect(),n=Math.max(260,l.width||360),p=Math.max(170,l.height||204),f=window.devicePixelRatio||1;e.width=Math.round(n*f),e.height=Math.round(p*f);const s=e.getContext("2d");if(!s)return;s.scale(f,f),s.clearRect(0,0,n,p);const h=document.getElementById("m3-app")||document.documentElement,x=getComputedStyle(h),c=x.getPropertyValue(i.color_token||"--m3-teal").trim()||"#0b7f6b",d=x.getPropertyValue("--m3-ink").trim()||"#11221f",m=x.getPropertyValue("--m3-ink-2").trim()||"#556b67",g=x.getPropertyValue("--m3-hairline").trim()||"rgba(0,0,0,0.1)",y=x.getPropertyValue("--m3-gap-fill").trim()||"rgba(40,60,55,0.07)",$=x.getPropertyValue("--m3-gap-stroke").trim()||"rgba(40,60,55,0.25)",M=x.getPropertyValue("--m3-plateau-fill").trim()||"rgba(215,100,20,0.11)",T=x.getPropertyValue("--m3-amber").trim()||"#d76214",I=x.getPropertyValue("--m3-surface").trim()||"#ffffff",D=36,A=14,O=18,H=24,R=n-D-A,z=p-O-H,v=[];if(i.series.forEach(b=>{b!=null&&!Number.isNaN(b)&&v.push(b)}),i.alt_series?.points?.forEach(b=>v.push(b.val)),i.optimal_high&&i.optimal_high>0&&v.push(i.optimal_high),!v.length)return;let q=Math.min(...v),V=Math.max(...v);const Me=Math.max(1,V-q);q=Math.max(0,q-Me*.14),V=V+Me*.16;const Le=Math.max(1,V-q),G=i.series.length,U=b=>D+(G<=1?R/2:b/(G-1)*R),X=b=>O+z-(b-q)/Le*z;s.font="600 10px -apple-system, BlinkMacSystemFont, sans-serif",s.textAlign="right";for(let b=0;b<=3;b++){const E=q+Le*b/3,F=X(E);s.strokeStyle=g,s.lineWidth=1,s.beginPath(),s.moveTo(D,F),s.lineTo(n-A,F),s.stroke(),s.fillStyle=m,s.fillText(E>=100?Math.round(E).toString():E.toFixed(E%1===0?0:1),D-5,F+3)}if(i.optimal_high&&i.optimal_high>q&&i.optimal_high<V){const b=X(i.optimal_high);s.save(),s.setLineDash([4,4]),s.strokeStyle=c,s.lineWidth=1.3,s.beginPath(),s.moveTo(D,b),s.lineTo(n-A,b),s.stroke(),s.fillStyle=c,s.textAlign="left",s.fillText(`Optimal ≤ ${i.optimal_high}`,D+4,b-4),s.restore()}(i.no_data_gaps||[]).forEach(b=>{const E=U(Math.max(0,b.start_bucket-.35)),F=U(Math.min(G-1,b.end_bucket+.35)),K=Math.max(10,F-E);s.fillStyle=y,s.fillRect(E,O,K,z),s.save(),s.setLineDash([3,3]),s.strokeStyle=$,s.strokeRect(E,O,K,z),s.restore(),K>=34&&(s.fillStyle=m,s.font="700 9.5px -apple-system, BlinkMacSystemFont, sans-serif",s.textAlign="center",s.fillText("No Data",E+K/2,O+z/2+3))}),(i.plateaus||[]).forEach(b=>{const E=U(Math.max(0,b.start_bucket)),F=U(Math.min(G-1,b.end_bucket)),K=Math.max(14,F-E),Ve=X(b.level_value),xe=Math.max(O,Ve-16),Ge=Math.min(32,O+z-xe);s.fillStyle=M,s.fillRect(E,xe,K,Ge),K>=40&&(s.fillStyle=T,s.font="700 9.5px -apple-system, BlinkMacSystemFont, sans-serif",s.textAlign="center",s.fillText("Plateau",E+K/2,Math.max(O+10,xe-3)))});let ye=-1,ae=i.invert_good?1/0:-1/0,j=[];const Te=()=>{if(j.length){if(j.length>=2&&!i.sparse){const b=s.createLinearGradient(0,O,0,O+z);b.addColorStop(0,c.startsWith("hsl")?c.replace("hsl(","hsla(").replace(")",", 0.20)"):"rgba(11,127,107,0.18)"),b.addColorStop(1,"rgba(11,127,107,0.0)"),s.fillStyle=b,s.beginPath(),s.moveTo(j[0].x,O+z),j.forEach(E=>s.lineTo(E.x,E.y)),s.lineTo(j[j.length-1].x,O+z),s.closePath(),s.fill()}s.strokeStyle=c,s.lineWidth=2.6,s.lineCap="round",s.lineJoin="round",i.sparse&&s.setLineDash([4,3]),s.beginPath(),j.forEach((b,E)=>{E===0?s.moveTo(b.x,b.y):s.lineTo(b.x,b.y)}),s.stroke(),s.setLineDash([]),(i.sparse||j.length===1||G<=16)&&j.forEach(b=>{s.fillStyle=I,s.strokeStyle=c,s.lineWidth=2.2,s.beginPath(),s.arc(b.x,b.y,3.6,0,Math.PI*2),s.fill(),s.stroke()}),j=[]}};if(i.series.forEach((b,E)=>{if(b==null||Number.isNaN(b)){Te();return}const F=U(E),K=X(b);j.push({x:F,y:K}),(i.invert_good?b<ae:b>ae)&&(ae=b,ye=E)}),Te(),(i.alt_series?.points||[]).forEach(b=>{if(b.idx<0||b.idx>=G)return;const E=U(b.idx),F=X(b.val);s.fillStyle=I,s.strokeStyle=T,s.lineWidth=2.2,s.beginPath(),s.arc(E,F,4.3,0,Math.PI*2),s.fill(),s.stroke()}),ye>=0&&Number.isFinite(ae)){const b=U(ye),E=X(ae);s.fillStyle=c,s.beginPath(),s.arc(b,E,4.2,0,Math.PI*2),s.fill();const F=Math.max(10,E-9);s.beginPath(),s.moveTo(b,F-3.5),s.lineTo(b+3.5,F),s.lineTo(b,F+3.5),s.lineTo(b-3.5,F),s.closePath(),s.fill()}s.fillStyle=m,s.font="600 10px -apple-system, BlinkMacSystemFont, sans-serif";const de=Math.min(6,G);for(let b=0;b<de;b++){const E=de===1?0:Math.round(b*(G-1)/(de-1)),F=i.labels[E]||"";s.textAlign=b===0?"left":b===de-1?"right":"center",s.fillText(F,U(E),p-6)}if(r!==null&&r>=0&&r<G){const b=U(r);s.save(),s.strokeStyle=d,s.lineWidth=1.2,s.setLineDash([3,3]),s.beginPath(),s.moveTo(b,O),s.lineTo(b,O+z),s.stroke(),s.restore();const E=i.series[r];if(E!=null){const F=X(E);s.fillStyle=c,s.strokeStyle=I,s.lineWidth=2.5,s.beginPath(),s.arc(b,F,5.2,0,Math.PI*2),s.fill(),s.stroke()}}},u=l=>{const n=e.getBoundingClientRect(),p=36,s=Math.max(1,n.width-p-14),h=Math.max(0,Math.min(1,(l-n.left-p)/s)),x=Math.round(h*Math.max(0,i.series.length-1));if(r=x,o(),t){const c=i.labels[x]||i.bucket_dates?.[x]||"",d=i.series[x],m=i.alt_series?.points?.find($=>$.idx===x),g=i.density?.[x]??0,y=m?.raw_formula?` [sheet: ${m.raw_formula}]`:"";if(d==null)m?t.textContent=`${c} • ${m.val} ${i.unit} on 15–20 lb bar${y}`:t.textContent=`${c} • Explicit No-Data Hiatus (0 sessions)`;else{const $=m?` • also ${m.val} ${i.unit} on 15–20 lb bar${y}`:"";t.textContent=`${c} • ${d.toFixed(d%1===0?0:1)} ${i.unit}${$} (${g} entries)`}}};e.onmousemove=l=>u(l.clientX),e.onmouseleave=()=>{r=null,o(),t&&(t.textContent="Tap/drag chart to inspect plateaus, gaps & rebounds")},e.ontouchstart=l=>{l.touches[0]&&u(l.touches[0].clientX)},e.ontouchmove=l=>{l.touches[0]&&u(l.touches[0].clientX)},requestAnimationFrame(o)}function N(e){return String(e||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}const at="autofit_offline_db",it=1,J="pending_workouts";function Se(){return new Promise((e,t)=>{const i=indexedDB.open(at,it);i.onupgradeneeded=()=>{const r=i.result;r.objectStoreNames.contains(J)||r.createObjectStore(J,{keyPath:"id"})},i.onsuccess=()=>e(i.result),i.onerror=()=>t(i.error)})}function lt(){return typeof crypto<"u"&&typeof crypto.randomUUID=="function"?crypto.randomUUID():`wk-${Date.now()}-${Math.random().toString(36).slice(2,9)}`}async function nt(e){const t=await Se();return new Promise((i,r)=>{const o=t.transaction(J,"readwrite"),u=o.objectStore(J),l={...e,queued_at:new Date().toISOString()};u.put(l),o.oncomplete=()=>{t.close(),i()},o.onerror=()=>{t.close(),r(o.error)}})}async function re(){try{const e=await Se();return await new Promise((t,i)=>{const o=e.transaction(J,"readonly").objectStore(J).getAll();o.onsuccess=()=>{e.close(),t(o.result||[])},o.onerror=()=>{e.close(),i(o.error)}})}catch{return[]}}async function st(e){if(!e.length)return;const t=await Se();return new Promise((i,r)=>{const o=t.transaction(J,"readwrite"),u=o.objectStore(J);for(const l of e)u.delete(l);o.oncomplete=()=>{t.close(),i()},o.onerror=()=>{t.close(),r(o.error)}})}async function rt(e,t=!1){if(!t&&navigator.onLine)try{return await C.logWorkout(e),{synced:!0,queuedCount:(await re()).length}}catch{}return await nt(e),{synced:!1,queuedCount:(await re()).length}}async function me(){const e=await re();if(!e.length||!navigator.onLine)return{flushed:0,remaining:e.length};try{const t=await C.syncWorkoutsBatch(e);t.workout_ids?.length&&await st(t.workout_ids);const i=await re();return{flushed:t.synced,remaining:i.length}}catch{return{flushed:0,remaining:e.length}}}function ot(e,t,i){if(!t||!e.overview)return"";const r=e.overview.preferences.feature_flags,o=e.overview.today_checkin,u=e.overview.latest_mobility_tests||{},l=e.body,n=o?.screen_time_min?Math.floor(o.screen_time_min/60):"",p=o?.screen_time_min?o.screen_time_min%60:"",f=i||r.pillar_cardio,s=i||r.pillar_sleep,h=i||r.pillar_weight||r.pillar_body_fat,x=i||r.pillar_screen_time,c=i||r.pillar_flexibility;return`
    <section id="checkin-drawer" class="m3-seam" style="border: 1px solid var(--m3-hairline); border-radius: 26px; overflow: hidden;">
      <div class="m3-seam-top" style="padding: 15px 16px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;">
        <div>
          <div style="font-size: 11px; font-weight: 800; color: var(--m3-teal); letter-spacing: 0.04em;">
            UNIFIED FAST CHECK-IN • ONLY FILL WHAT CHANGED
          </div>
          <strong style="font-size: 15px;">Log Raw Inputs (${se(e.selected_date)})</strong>
        </div>

        <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
          <button type="button" id="btn-toggle-all-checkin" class="m3-pill" style="padding: 5px 10px;">
            ${i?"Active Pillars Only":"Show All 7 Inputs"}
          </button>
          <button type="button" data-switch-tab="lift" class="m3-btn-tonal" style="padding: 5px 10px;">
            + Log Lift Sets →
          </button>
          <button type="button" id="btn-close-checkin" class="m3-pill" style="padding: 5px 10px;" aria-label="Close check-in">${S("close",14)}</button>
        </div>
      </div>

      <form id="form-unified-checkin" class="m3-seam-bot" style="padding: 14px 16px; display: flex; flex-direction: column; gap: 12px;">
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 10px;">
          <!-- Date selector -->
          <div style="background: var(--m3-surface-dim); border-radius: 16px; padding: 11px 13px; display: flex; flex-direction: column; gap: 6px;">
            <label style="font-size: 11.5px; font-weight: 700; color: var(--m3-ink-2);">Check-In Date</label>
            <input id="in-chk-date" type="date" value="${se(e.selected_date)}" class="m3-input tabular" />
            <div style="font-size: 10.5px; color: var(--m3-ink-2);">
              Blank fields are skipped (won't overwrite existing entries).
            </div>
          </div>

          ${f?`
            <div style="background: var(--m3-surface-dim); border-radius: 16px; padding: 11px 13px; display: flex; flex-direction: column; gap: 6px;">
              <strong style="font-size: 12px; color: var(--m3-amber);">Cardio Session (Quick Log)</strong>
              <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px;">
                <label>
                  <span style="font-size: 10.5px; color: var(--m3-ink-2);">Min</span>
                  <input id="in-chk-cardio-min" type="number" step="1" placeholder="32" class="m3-input tabular" style="padding: 6px 8px;" />
                </label>
                <label>
                  <span style="font-size: 10.5px; color: var(--m3-ink-2);">Miles</span>
                  <input id="in-chk-cardio-mi" type="number" step="0.1" placeholder="4.0" class="m3-input tabular" style="padding: 6px 8px;" />
                </label>
                <label>
                  <span style="font-size: 10.5px; color: var(--m3-ink-2);">Avg HR</span>
                  <input id="in-chk-cardio-hr" type="number" step="1" placeholder="148" class="m3-input tabular" style="padding: 6px 8px;" />
                </label>
              </div>
              <div style="font-size: 10.5px; color: var(--m3-ink-2);">Auto-computes VDOT &amp; Zone 2 pace (or upload .FIT in Fitness).</div>
            </div>
          `:""}

          ${s?`
            <div style="background: var(--m3-surface-dim); border-radius: 16px; padding: 11px 13px; display: flex; flex-direction: column; gap: 6px;">
              <strong style="font-size: 12px; color: var(--m3-blue);">Sleep (Manual Override)</strong>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
                <label>
                  <span style="font-size: 10.5px; color: var(--m3-ink-2);">Hours Asleep</span>
                  <input id="in-chk-sleep-hrs" type="number" step="0.1" placeholder="7.6" class="m3-input tabular" style="padding: 6px 8px;" />
                </label>
                <label>
                  <span style="font-size: 10.5px; color: var(--m3-ink-2);">Efficiency %</span>
                  <input id="in-chk-sleep-eff" type="number" step="1" placeholder="91" class="m3-input tabular" style="padding: 6px 8px;" />
                </label>
              </div>
              <div style="font-size: 10.5px; color: var(--m3-ink-2);">Leave blank when synced from wearable.</div>
            </div>
          `:""}

          ${h?`
            <div style="background: var(--m3-surface-dim); border-radius: 16px; padding: 11px 13px; display: flex; flex-direction: column; gap: 6px;">
              <strong style="font-size: 12px; color: var(--m3-teal);">Weight, Body Fat &amp; Waist</strong>
              <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px;">
                <label>
                  <span style="font-size: 10.5px; color: var(--m3-ink-2);">Weight lb</span>
                  <input id="in-chk-weight" type="number" step="0.1" placeholder="${l?.weight_lb?l.weight_lb.toFixed(1):"165.0"}" class="m3-input tabular" style="padding: 6px 8px;" />
                </label>
                <label>
                  <span style="font-size: 10.5px; color: var(--m3-ink-2);">BF %</span>
                  <input id="in-chk-bf" type="number" step="0.1" placeholder="${l?.body_fat_pct?l.body_fat_pct.toFixed(1):"15.0"}" class="m3-input tabular" style="padding: 6px 8px;" />
                </label>
                <label>
                  <span style="font-size: 10.5px; color: var(--m3-ink-2);">Waist in</span>
                  <input id="in-chk-waist" type="number" step="0.1" placeholder="${o?.waist_in||"31.5"}" class="m3-input tabular" style="padding: 6px 8px;" />
                </label>
              </div>
            </div>
          `:""}

          ${x?`
            <div style="background: var(--m3-surface-dim); border-radius: 16px; padding: 11px 13px; display: flex; flex-direction: column; gap: 6px;">
              <strong style="font-size: 12px; color: var(--m3-coral);">Daily Screen Time (Phone / Leisure)</strong>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
                <label>
                  <span style="font-size: 10.5px; color: var(--m3-ink-2);">Hours</span>
                  <input id="in-chk-screen-h" type="number" step="1" min="0" max="16" placeholder="${n!==""?n:"2"}" class="m3-input tabular" style="padding: 6px 8px;" />
                </label>
                <label>
                  <span style="font-size: 10.5px; color: var(--m3-ink-2);">Minutes</span>
                  <input id="in-chk-screen-m" type="number" step="1" min="0" max="59" placeholder="${p!==""?p:"15"}" class="m3-input tabular" style="padding: 6px 8px;" />
                </label>
              </div>
              <div style="font-size: 10.5px; color: var(--m3-ink-2);">Also accepts iOS Shortcut / webhook POST to <code>/api/v1/checkins</code>.</div>
            </div>
          `:""}

          ${c?`
            <div style="background: var(--m3-surface-dim); border-radius: 16px; padding: 11px 13px; display: flex; flex-direction: column; gap: 6px;">
              <strong style="font-size: 12px; color: var(--m3-teal);">Flexibility &amp; ROM Benchmarks</strong>
              <label>
                <span style="font-size: 10.5px; color: var(--m3-ink-2);">Mobility / Stretching Today (min)</span>
                <input id="in-chk-mob-min" type="number" step="5" placeholder="${o?.mobility_min||"15"}" class="m3-input tabular" style="padding: 6px 8px;" />
              </label>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 2px;">
                <label>
                  <span style="font-size: 10px; color: var(--m3-ink-2);">Ankle KTW (cm, ≥10)</span>
                  <input id="in-rom-ankle" type="number" step="0.5" placeholder="${u.ankle_ktw_cm??""}" class="m3-input tabular" style="padding: 5px 7px; font-size: 12px;" />
                </label>
                <label>
                  <span style="font-size: 10px; color: var(--m3-ink-2);">Sit &amp; Reach (in, ≥+2)</span>
                  <input id="in-rom-reach" type="number" step="0.5" placeholder="${u.sit_reach_in??""}" class="m3-input tabular" style="padding: 5px 7px; font-size: 12px;" />
                </label>
                <label>
                  <span style="font-size: 10px; color: var(--m3-ink-2);">Overhead (deg, ≥175)</span>
                  <input id="in-rom-shoulder" type="number" step="1" placeholder="${u.shoulder_flex_deg??""}" class="m3-input tabular" style="padding: 5px 7px; font-size: 12px;" />
                </label>
                <label>
                  <span style="font-size: 10px; color: var(--m3-ink-2);">Deep Squat (1–5)</span>
                  <input id="in-rom-squat" type="number" step="0.5" min="1" max="5" placeholder="${u.deep_squat_score??""}" class="m3-input tabular" style="padding: 5px 7px; font-size: 12px;" />
                </label>
              </div>
            </div>
          `:""}
        </div>

        <div style="display: flex; align-items: center; justify-content: flex-end; gap: 8px;">
          <button type="submit" id="btn-save-checkin" class="m3-btn-fill" style="padding: 9px 18px;">
            Save Check-In &amp; Recompute Scores
          </button>
        </div>
      </form>
    </section>
  `}const Oe=[{flagKey:"pillar_strength",pillarKey:"strength",label:"Strength"},{flagKey:"pillar_cardio",pillarKey:"cardio",label:"Cardio"},{flagKey:"pillar_sleep",pillarKey:"sleep",label:"Sleep"},{flagKey:"pillar_weight",pillarKey:"weight",label:"Weight"},{flagKey:"pillar_body_fat",pillarKey:"body_fat",label:"Body Fat"},{flagKey:"pillar_flexibility",pillarKey:"flexibility",label:"Flexibility"},{flagKey:"pillar_screen_time",pillarKey:"screen_time",label:"Screen Time"}],dt=[{flagKey:"view_health_labs",label:"Clinical Labs & FHIR Tab",desc:"Show Health tab with ApoB/HbA1c & shlink:/"},{flagKey:"tool_ols_calibration",label:"Fitbit OLS Tune",desc:"Show Google Health score calibration drawer"},{flagKey:"tool_wearable_intraday",label:"Intraday Wearable Cards",desc:"Show Steps/AZM/HRV/SpO2 intraday view on Overview"}];function pt(e,t){if(!t||!e.overview)return"";const i=e.overview.preferences,r=i.feature_flags,o=e.overview.phase,u=new Set(o.focus_pillars||[]);return`
    <section id="customize-drawer" class="m3-seam" style="border: 1px solid var(--m3-hairline); border-radius: 26px; overflow: hidden;">
      <div class="m3-seam-top" style="padding: 15px 16px; display: flex; align-items: center; justify-content: space-between; gap: 8px;">
        <div>
          <div style="font-size: 11px; font-weight: 800; color: var(--m3-teal); letter-spacing: 0.04em;">
            FEATURE FLAGS • PHASE FOCUS • ON-DEMAND FORMULAS
          </div>
          <strong style="font-size: 15px;">Customize Dashboard &amp; Active Phase</strong>
        </div>
        <button type="button" id="btn-close-customize" class="m3-pill">Done</button>
      </div>

      <!-- 1. Instant Feature Flags -->
      <div class="m3-seam-mid" style="padding: 14px 16px; display: flex; flex-direction: column; gap: 10px;">
        <div>
          <div style="font-size: 12px; font-weight: 800; margin-bottom: 6px;">Visible Life Pillars (Feature Flags)</div>
          <div style="display: flex; flex-wrap: wrap; gap: 6px;">
            ${Oe.map(l=>`
              <button
                type="button"
                class="m3-chip"
                data-toggle-flag="${l.flagKey}"
                data-sel="${r[l.flagKey]?"true":"false"}"
                style="display: inline-flex; align-items: center; gap: 4px;"
              >${r[l.flagKey]?S("check",13,2.4):S("plus",13)}${l.label}</button>
            `).join("")}
          </div>
        </div>

        <div>
          <div style="font-size: 12px; font-weight: 800; margin-bottom: 6px;">Optional Views &amp; Tools</div>
          <div style="display: flex; flex-wrap: wrap; gap: 6px;">
            ${dt.map(l=>`
              <button
                type="button"
                class="m3-chip"
                data-toggle-flag="${l.flagKey}"
                data-sel="${r[l.flagKey]?"true":"false"}"
                title="${se(l.desc)}"
                style="display: inline-flex; align-items: center; gap: 4px;"
              >${r[l.flagKey]?S("check",13,2.4):S("plus",13)}${l.label}</button>
            `).join("")}
          </div>
        </div>
      </div>

      <!-- 2. Active Phase Editor -->
      <div class="m3-seam-mid" style="padding: 14px 16px; display: flex; flex-direction: column; gap: 9px;">
        <div style="font-size: 12px; font-weight: 800;">Active Focus Phase (Pick 1–2 Focus Pillars; Others Hold Baseline)</div>
        <form id="form-phase-editor" style="display: flex; flex-direction: column; gap: 9px;">
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 8px;">
            <label>
              <span style="display: block; font-size: 11px; color: var(--m3-ink-2); margin-bottom: 3px; font-weight: 600;">Phase Name</span>
              <input id="in-phase-name" type="text" value="${se(o.name)}" class="m3-input" />
            </label>
            <label>
              <span style="display: block; font-size: 11px; color: var(--m3-ink-2); margin-bottom: 3px; font-weight: 600;">Start Date</span>
              <input id="in-phase-start" type="date" value="${se(o.start_date)}" class="m3-input tabular" />
            </label>
            <label>
              <span style="display: block; font-size: 11px; color: var(--m3-ink-2); margin-bottom: 3px; font-weight: 600;">Maintenance Floor (0–100)</span>
              <input id="in-phase-floor" type="number" min="30" max="95" value="${Math.round(o.floors?.sleep??75)}" class="m3-input tabular" />
            </label>
          </div>

          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 6px;">
            <span style="font-size: 11px; color: var(--m3-ink-2); font-weight: 700;">Focus Pillars (max 2):</span>
            ${Oe.filter(l=>r[l.flagKey]).map(l=>`
              <button
                type="button"
                class="m3-chip"
                data-toggle-focus="${l.pillarKey}"
                data-sel="${u.has(l.pillarKey)?"true":"false"}"
                style="display: inline-flex; align-items: center; gap: 4px;"
              >${u.has(l.pillarKey)?S("star",12,2.2):""}${l.label}</button>
            `).join("")}
          </div>

          <div style="display: flex; justify-content: flex-end;">
            <button type="submit" id="btn-save-phase" class="m3-btn-tonal">Save Active Phase</button>
          </div>
        </form>
      </div>

      <!-- 3. Compute-on-Demand Formula Cohort & Targets -->
      <div class="m3-seam-bot" style="padding: 14px 16px; display: flex; flex-direction: column; gap: 9px;">
        <div>
          <div style="font-size: 12px; font-weight: 800;">Formula Cohort &amp; Optimal Targets</div>
          <div style="font-size: 11px; color: var(--m3-ink-2);">
            Scores are computed on demand from your logged data—updating any target recalculates your full history immediately.
          </div>
        </div>

        <form id="form-formula-prefs" style="display: flex; flex-direction: column; gap: 9px;">
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(128px, 1fr)); gap: 8px;">
            <label>
              <span style="display: block; font-size: 11px; color: var(--m3-ink-2); margin-bottom: 3px; font-weight: 600;">Cohort Sex</span>
              <select id="in-pref-sex" class="m3-input">
                <option value="male" ${i.sex==="male"?"selected":""}>Male</option>
                <option value="female" ${i.sex==="female"?"selected":""}>Female</option>
              </select>
            </label>
            <label>
              <span style="display: block; font-size: 11px; color: var(--m3-ink-2); margin-bottom: 3px; font-weight: 600;">Age</span>
              <input id="in-pref-age" type="number" min="16" max="90" value="${i.age}" class="m3-input tabular" />
            </label>
            <label>
              <span style="display: block; font-size: 11px; color: var(--m3-ink-2); margin-bottom: 3px; font-weight: 600;">Target Weight (lb)</span>
              <input id="in-pref-weight" type="number" step="0.5" value="${i.weight_target_lb}" class="m3-input tabular" />
            </label>
            <label>
              <span style="display: block; font-size: 11px; color: var(--m3-ink-2); margin-bottom: 3px; font-weight: 600;">BF Optimal % (Lo–Hi)</span>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px;">
                <input id="in-pref-bflo" type="number" step="0.5" value="${i.bf_opt_low}" class="m3-input tabular" style="padding: 8px 6px;" />
                <input id="in-pref-bfhi" type="number" step="0.5" value="${i.bf_opt_high}" class="m3-input tabular" style="padding: 8px 6px;" />
              </div>
            </label>
            <label>
              <span style="display: block; font-size: 11px; color: var(--m3-ink-2); margin-bottom: 3px; font-weight: 600;">Screen Target (min/d)</span>
              <input id="in-pref-screen" type="number" step="15" value="${i.screen_time_target_min}" class="m3-input tabular" />
            </label>
            <label>
              <span style="display: block; font-size: 11px; color: var(--m3-ink-2); margin-bottom: 3px; font-weight: 600;">Mobility Target (m/wk)</span>
              <input id="in-pref-mob" type="number" step="10" value="${i.mobility_weekly_target_min}" class="m3-input tabular" />
            </label>
          </div>

          <div style="display: flex; justify-content: flex-end;">
            <button type="submit" id="btn-save-prefs" class="m3-btn-fill">Update Formulas &amp; Recalculate</button>
          </div>
        </form>
      </div>
    </section>
  `}function se(e){return String(e||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function ct(e,t){if(!t)return"";const i=e.week_strip[e.selected_index]||e.week_strip[e.week_strip.length-1],r=e.calibration?.readiness?.r2??.97;return`
    <section id="cal-drawer" class="m3-card" style="padding: 16px; display: flex; flex-direction: column; gap: 10px; border: 1px solid var(--m3-hairline);">
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
        <div>
          <strong style="font-size: 14px;">Calibrate Open Scores w/ Google Health Ground Truth</strong>
          <div style="font-size: 11px; color: var(--m3-ink-2);">
            Linear OLS fit aligns Open Readiness, Sleep &amp; Banister TRIMP to your Fitbit / Google Health app numbers.
          </div>
        </div>
        <button type="button" id="btn-close-cal" class="m3-pill" style="padding: 4px 10px;">Done</button>
      </div>

      <form id="form-calibration" style="display: flex; flex-direction: column; gap: 10px;">
        <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; font-size: 12px;">
          <label>
            <span style="display: block; color: var(--m3-ink-2); margin-bottom: 4px; font-weight: 600;">GH Readiness</span>
            <input id="in-cal-r" type="number" step="1" value="${Math.round(i?.readiness||84)}" class="m3-input tabular" />
          </label>
          <label>
            <span style="display: block; color: var(--m3-ink-2); margin-bottom: 4px; font-weight: 600;">GH Sleep Score</span>
            <input id="in-cal-s" type="number" step="1" value="${Math.round(i?.sleep_score||88)}" class="m3-input tabular" />
          </label>
          <label>
            <span style="display: block; color: var(--m3-ink-2); margin-bottom: 4px; font-weight: 600;">GH Cardio Load</span>
            <input id="in-cal-c" type="number" step="1" value="${Math.round(i?.cardio_load||412)}" class="m3-input tabular" />
          </label>
        </div>
        <button id="btn-save-calibration" type="submit" class="m3-btn-fill" style="width: 100%; padding: 9px;">
          Update OLS Calibration Curve (R² = ${r.toFixed(2)}, n = ${e.calibration?.readiness?.samples||0})
        </button>
      </form>
    </section>
  `}function ut(e,t,i=!1,r=0){if(!t)return"";const o=e.integrations?.google_health,u=e.integrations?.parity_scorecard,l=e.overview?.preferences?.feature_flags,n=!!(l?.pillar_cardio||l?.pillar_sleep||l?.tool_wearable_intraday),p=o?.status==="healthy"?"var(--m3-teal-tint)":o?.status==="expiring_soon"?"var(--m3-amber-tint)":"var(--m3-surface-dim)",f=o?.status==="healthy"?"var(--m3-on-teal)":o?.status==="expiring_soon"?"var(--m3-on-amber)":"var(--m3-ink-2)";return`
    <section id="sync-drawer" class="m3-seam" style="border: 1px solid var(--m3-hairline); border-radius: 26px; overflow: hidden;">
      <div class="m3-seam-top" style="padding: 16px; display: flex; align-items: center; justify-content: space-between; gap: 10px;">
        <div>
          <div style="font-size: 11px; font-weight: 800; color: var(--m3-teal); letter-spacing: 0.04em;">
            DATA SYNC &amp; PORTABILITY
          </div>
          <strong style="font-size: 15px;">Connectors, One-Time .XLSX Backfill &amp; Exports</strong>
        </div>
        <button type="button" id="btn-close-sync" class="m3-pill">Close</button>
      </div>

      ${n?`
      <div class="m3-seam-mid" style="padding: 14px 16px; display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 10px;">
        <!-- Google Health API v4 Card -->
        <div style="background: var(--m3-surface-dim); border-radius: 18px; padding: 12px 14px; display: flex; flex-direction: column; gap: 6px;">
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <strong style="font-size: 13px;">Google Health API v4</strong>
            <span class="tabular" style="font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 999px; background: ${p}; color: ${f};">
              ${o?.connected?`${o.days_remaining.toFixed(1)}d token left`:o?.status||"Local Mode"}
            </span>
          </div>
          <div style="font-size: 11px; color: var(--m3-ink-2);">
            7-day Testing OAuth guard: sync cursor freezes on HTTP 401; outbound ledger prevents weight echo loops.
          </div>
          ${o?.reconsent_auth_url?`<a href="${mt(o.reconsent_auth_url)}" class="m3-btn-tonal" style="text-decoration: none; margin-top: 4px;">1-Click Weekly Re-Consent</a>`:'<button type="button" id="btn-trigger-sync" class="m3-pill" style="align-self: flex-start; margin-top: 2px;">Run Connector Poll</button>'}
        </div>

        <!-- 30-Day Shadow Parity Scorecard -->
        <div style="background: var(--m3-surface-dim); border-radius: 18px; padding: 12px 14px; display: flex; flex-direction: column; gap: 6px;">
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <strong style="font-size: 13px;">Shadow Parity &amp; Provenance</strong>
            <span class="tabular" style="font-size: 11px; color: var(--m3-teal); font-weight: 800;">
              ${u?.sleep_agreement_pct??99.7}% Sleep Match
            </span>
          </div>
          <div class="tabular" style="font-size: 11px; color: var(--m3-ink-2);">
            Steps Δ: ${u?.steps_delta_pct??.28}% • RHR Δ: ${u?.rhr_delta_bpm??0} bpm
          </div>
          <div class="tabular" style="font-size: 11px; color: var(--m3-ink-2);">
            Soft-superseded rows: <strong>${u?.superseded_records??0}</strong> • Outbound ledger: <strong>${u?.outbound_ledger_cnt??0}</strong>
          </div>
        </div>
      </div>
      `:""}

      <!-- One-Time Read-Only Google Sheet / .XLSX Backfill + Clean Exports -->
      <div class="m3-seam-bot" style="padding: 14px 16px; display: flex; flex-direction: column; gap: 10px;">
        <form id="form-xlsx-url" style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center;">
          <input
            id="input-xlsx-url"
            type="url"
            placeholder="Paste public Google Sheet URL or upload .xlsx to import workout history…"
            class="m3-input"
            style="flex: 1; min-width: 230px; font-size: 12px;"
          />
          <button type="submit" id="btn-import-xlsx-url" class="m3-btn-tonal">Import Sheet URL</button>
          <label class="m3-pill" style="cursor: pointer;">
            <span>Upload .xlsx</span>
            <input id="input-xlsx-file" type="file" accept=".xlsx" style="display: none;" />
          </label>
        </form>

        <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding-top: 6px; border-top: 1px solid var(--m3-hairline);">
          <div style="font-size: 11px; color: var(--m3-ink-2);">
            Export your workout and health history anytime as CSV or JSON:
          </div>
          <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
            <a id="link-export-csv" href="/api/v1/export/csv.zip" download="autofit_csv_export.zip" class="m3-btn-fill" style="text-decoration: none;">
              Download CSV (.zip)
            </a>
            <a id="link-export-json" href="/api/v1/export/json" download="autofit_backup.json" class="m3-pill" style="text-decoration: none;">
              Export JSON Backup
            </a>
            <button
              type="button"
              id="btn-toggle-offline-sim"
              class="m3-pill"
              style="background: ${i?"var(--m3-amber-tint)":"var(--m3-surface-dim)"}; color: ${i?"var(--m3-on-amber)":"var(--m3-ink-2)"};"
              title="Simulate offline mode (saves sets locally and syncs when back online)"
            >
              ${i?"Offline Sim ON":"Test Offline Queue"}${r>0?` (${r})`:""}
            </button>
            ${r>0?`<button type="button" id="btn-flush-offline" class="m3-btn-tonal">Sync ${r} Queued</button>`:""}
          </div>
        </div>
      </div>
    </section>
  `}function mt(e){return String(e||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}const ft=[{key:"3m",label:"3M"},{key:"ytd",label:"YTD"},{key:"1y",label:"1Y"},{key:"all",label:"All"}];function gt(e,t,i="all"){const r=t.trim().toLowerCase(),o=(e.key_lifts||[]).filter(s=>!r||s.name.toLowerCase().includes(r)||s.primary_muscle.toLowerCase().includes(r)||s.equipment.toLowerCase().includes(r)),u=!!e.overview?.preferences?.feature_flags?.pillar_cardio,l=e.recent_runs?.[0],n=l?.zone2_pace_sec_per_mi?`${Math.floor(l.zone2_pace_sec_per_mi/60)}:${String(Math.round(l.zone2_pace_sec_per_mi%60)).padStart(2,"0")}/mi`:"8:14/mi",p=l?.hr_zones_minutes||{z1:3,z2:14,z3:9,z4:5,z5:1},f=Math.max(1,(p.z1||0)+(p.z2||0)+(p.z3||0)+(p.z4||0)+(p.z5||0));return`
    <div id="view-fitness" style="display: flex; flex-direction: column; gap: 12px;">
      <!-- Key Lifts Progression Leaderboard (2022–2026 SQLite Backfill + PWA Sets) -->
      <section class="m3-seam">
        <div class="m3-seam-top" style="padding: 16px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;">
          <div>
            <div style="font-size: 11px; font-weight: 800; color: var(--m3-teal); letter-spacing: 0.04em;">
              STRENGTH PROGRESSION • ${e.key_lifts?.length||0} TRACKED LIFTS
            </div>
            <div style="font-size: 16px; font-weight: 800; margin-top: 1px;">
              Key Lifts
            </div>
          </div>

          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
            <div class="m3-seg" role="group" aria-label="Leaderboard Timeframe">
              ${ft.map(s=>`<button type="button" data-lift-period="${s.key}" data-on="${i===s.key?"true":"false"}">${s.label}</button>`).join("")}
            </div>
            <input
              id="input-filter-lifts"
              type="search"
              value="${W(t)}"
              placeholder="Filter muscle or lift…"
              class="m3-input"
              style="width: 170px; padding: 6px 12px; font-size: 12px;"
              aria-label="Filter tracked lifts"
            />
            <button type="button" id="btn-fitness-go-lift" data-switch-tab="lift" class="m3-btn-fill">+ Log Workout</button>
          </div>
        </div>

        <div class="m3-seam-bot" style="padding: 8px 12px 12px 12px; display: flex; flex-direction: column; gap: 6px;">
          ${o.slice(0,24).map(s=>{const h=s.period_stats?.find(d=>d.key===i),x=h?h.has_data?`${h.pct_text} ${h.label}`:`— ${h.label}`:`${s.pct_gain>=0?"+":""}${s.pct_gain}% All Time`,c=h?!h.has_data||h.neutral?"var(--m3-ink-2)":h.positive?"var(--m3-teal)":"var(--m3-coral)":s.pct_gain>=0?"var(--m3-teal)":"var(--m3-coral)";return`
              <div
                class="clickable-tile"
                data-open-metric="${W(s.metric_key)}"
                style="background: var(--m3-surface-dim); border-radius: 18px; padding: 11px 14px; display: flex; align-items: center; justify-content: space-between; gap: 10px;"
              >
                <div style="min-width: 0; flex: 1;">
                  <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                    <strong style="font-size: 14px;">${W(s.name)}</strong>
                    <span style="font-size: 11px; padding: 1px 7px; border-radius: 999px; background: var(--m3-surface); color: var(--m3-ink-2); font-weight: 600;">
                      ${W(s.primary_muscle)} • ${W(yt(s.equipment))}
                    </span>
                  </div>
                  <div class="tabular" style="font-size: 12px; color: var(--m3-ink-2); margin-top: 2px;">
                    ${W(s.narrative)}
                  </div>
                </div>

                <div style="display: flex; align-items: center; gap: 12px; flex-shrink: 0;">
                  ${fe(s.sparkline||[],"var(--m3-teal)",74,24)}
                  <div style="text-align: right; min-width: 86px;">
                    <div class="tabular" style="font-size: 15px; font-weight: 800;">
                      ${s.current_val.toFixed(s.current_val%1===0?0:1)} ${W(s.unit)}
                    </div>
                    <div class="tabular" style="font-size: 11px; font-weight: 700; color: ${c};">
                      ${W(x)}
                    </div>
                  </div>
                </div>
              </div>
            `}).join("")}
        </div>
      </section>

      ${u?`
      <!-- Garmin .FIT Running Analytics: VDOT + Zone 2 Efficiency Pair -->
      <div class="m3-pair">
        <div class="m3-pair-l clickable-tile" data-open-metric="vo2" style="display: flex; flex-direction: column; gap: 6px;">
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <span style="font-size: 13px; font-weight: 700;">Running VDOT (VO2)</span>
            <span style="font-size: 11px; color: var(--m3-amber); font-weight: 700; display: inline-flex; align-items: center; gap: 2px;">History ${S("chevron_right",13)}</span>
          </div>
          <div class="tabular" style="font-size: 26px; font-weight: 800;">
            ${l?l.vdot_open.toFixed(1):"49.4"} <span style="font-size: 12px; font-weight: 600; color: var(--m3-ink-2);">mL/kg</span>
          </div>
          <div style="font-size: 11px; color: var(--m3-ink-2);">
            Daniels-Gilbert grade-adjusted from Garmin .FIT
          </div>
        </div>

        <div class="m3-pair-r" style="display: flex; flex-direction: column; gap: 6px;">
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <span style="font-size: 13px; font-weight: 700;">Zone 2 Aerobic Pace</span>
            <span class="tabular" style="font-size: 11px; color: var(--m3-teal); font-weight: 700;">
              EF ${l?l.zone2_efficiency.toFixed(2):"1.41"}
            </span>
          </div>
          <div class="tabular" style="font-size: 26px; font-weight: 800;">
            ${n}
          </div>
          <div style="font-size: 11px; color: var(--m3-ink-2);">
            Normalized @ 141 bpm • Cadence ${l?.avg_cadence||180} spm
          </div>
        </div>
      </div>

      <!-- Binary Garmin .FIT Decoder & Mile Splits Card -->
      <section class="m3-seam">
        <div class="m3-seam-top" style="padding: 15px 16px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;">
          <div>
            <div style="font-size: 11px; font-weight: 800; color: var(--m3-amber);">GARMIN .FIT ACTIVITY TELEMETRY</div>
            <div style="font-size: 15px; font-weight: 800;">
              ${W(l?.title||"Garmin Tempo Run (.FIT)")}
              <span class="tabular" style="font-size: 12px; font-weight: 600; color: var(--m3-ink-2);">
                • ${l?.local_date||""}
              </span>
            </div>
          </div>

          <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
            <label class="m3-pill" style="cursor: pointer;">
              <span>Upload .FIT</span>
              <input id="input-fit-upload" type="file" accept=".fit" style="display: none;" />
            </label>
            <button type="button" id="btn-sample-fit" class="m3-btn-tonal">Decode Sample .FIT</button>
          </div>
        </div>

        <div class="m3-seam-bot" style="padding: 14px 16px; display: flex; flex-direction: column; gap: 12px;">
          <div class="m3-carousel" style="gap: 8px;">
            ${(l?.splits||[]).map(s=>`
                <div class="m3-carousel-item" style="background: var(--m3-surface-dim); border-radius: 16px; padding: 10px 13px; min-width: 116px;">
                  <div style="font-size: 11px; color: var(--m3-ink-2); font-weight: 700;">Mile ${s.mile}</div>
                  <div class="tabular" style="font-size: 17px; font-weight: 800; margin-top: 2px;">${W(s.pace_formatted)}</div>
                  <div class="tabular" style="font-size: 11px; color: var(--m3-ink-2); margin-top: 2px;">
                    ${s.avg_hr} bpm • ${s.avg_cadence||180} spm
                  </div>
                </div>
              `).join("")||'<div style="font-size: 12px; color: var(--m3-ink-2);">Click "Decode Sample .FIT" or upload a Garmin .FIT file to inspect mile splits.</div>'}
          </div>

          <!-- 5-Zone HR Distribution -->
          <div style="display: flex; flex-direction: column; gap: 5px;">
            <div style="display: flex; justify-content: space-between; font-size: 11px; color: var(--m3-ink-2); font-weight: 600;">
              <span>Heart Rate Zones (1Hz .FIT Record Stream)</span>
              <span class="tabular">Z2: ${p.z2||0}m • Z3: ${p.z3||0}m • Z4: ${p.z4||0}m</span>
            </div>
            <div style="display: flex; gap: 3px; height: 10px; border-radius: 999px; overflow: hidden;">
              <div style="flex: ${Math.max(1,(p.z1||0)/f*100)}; background: var(--m3-surface-hi);" title="Z1"></div>
              <div style="flex: ${Math.max(2,(p.z2||0)/f*100)}; background: var(--m3-teal);" title="Z2 Aerobic"></div>
              <div style="flex: ${Math.max(1,(p.z3||0)/f*100)}; background: var(--m3-blue);" title="Z3 Tempo"></div>
              <div style="flex: ${Math.max(1,(p.z4||0)/f*100)}; background: var(--m3-amber);" title="Z4 Threshold"></div>
              <div style="flex: ${Math.max(.5,(p.z5||0)/f*100)}; background: var(--m3-coral);" title="Z5 Anaerobic"></div>
            </div>
          </div>
        </div>
      </section>
      `:""}
    </div>
  `}function yt(e){switch(e){case"olympic_bar":return"45 lb Barbell";case"smith":return"Smith Machine";case"dumbbell_pair":return"2× Dumbbells";case"sled":return"Leg Press Sled";case"cable":case"cable_stack":return"Cable Stack";case"bodyweight":return"Bodyweight";case"machine":return"Machine";default:return e||"Standard"}}function W(e){return String(e||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function xt(e){const t=e.labs||[],i=e.body;return`
    <div id="view-health" style="display: flex; flex-direction: column; gap: 12px;">
      <!-- HL7 SMART Health Links (shlink:/) & FHIR R4 Importer -->
      <section class="m3-seam">
        <div class="m3-seam-top" style="padding: 16px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;">
          <div>
            <div style="font-size: 11px; font-weight: 800; color: var(--m3-teal); letter-spacing: 0.04em;">
              HL7 SMART HEALTH LINKS • JWE A256GCM → FHIR R4 LOINC
            </div>
            <div style="font-size: 16px; font-weight: 800; margin-top: 1px;">
              Clinical Lab Biomarkers &amp; Medical Records
            </div>
          </div>

          <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
            <button type="button" id="btn-load-sample-shlink" class="m3-btn-tonal">
              Generate Encrypted shlink:/
            </button>
            <label class="m3-pill" style="cursor: pointer;">
              <span>Upload FHIR JSON</span>
              <input id="input-fhir-file" type="file" accept=".json,application/json" style="display: none;" />
            </label>
          </div>
        </div>

        <div class="m3-seam-bot" style="padding: 14px 16px; display: flex; flex-direction: column; gap: 10px;">
          <form id="form-shlink-import" style="display: flex; gap: 8px; flex-wrap: wrap;">
            <input
              id="input-shlink-uri"
              type="text"
              placeholder="Paste HL7 SMART Health Link (shlink:/eyJ...) from Quest / LabCorp / MyChart / Apple Health…"
              class="m3-input tabular"
              style="flex: 1; min-width: 220px;"
              aria-label="SMART Health Link URI"
            />
            <button id="btn-decrypt-shlink" type="submit" class="m3-btn-fill">
              Decrypt &amp; Import
            </button>
          </form>

          <!-- Quick Manual Biomarker Entry -->
          <form id="form-manual-lab" style="display: flex; gap: 6px; flex-wrap: wrap; align-items: center; padding-top: 4px; border-top: 1px solid var(--m3-hairline);">
            <span style="font-size: 11px; color: var(--m3-ink-2); font-weight: 700;">Manual Lab:</span>
            <select id="select-manual-biomarker" class="m3-input" style="width: auto; padding: 6px 10px; font-size: 12px;">
              <option value="ApoB">ApoB (mg/dL)</option>
              <option value="HbA1c">HbA1c (%)</option>
              <option value="hs-CRP">hs-CRP (mg/L)</option>
              <option value="LDL-C">LDL-C (mg/dL)</option>
              <option value="Ferritin">Ferritin (ng/mL)</option>
              <option value="Vitamin D (25-OH)">Vitamin D (ng/mL)</option>
            </select>
            <input
              id="input-manual-lab-val"
              type="number"
              step="0.01"
              placeholder="Value"
              class="m3-input tabular"
              style="width: 96px; padding: 6px 10px; font-size: 12px;"
            />
            <button id="btn-save-manual-lab" type="submit" class="m3-pill">Add Observation</button>
          </form>
        </div>
      </section>

      <!-- Biomarker Grid -->
      <div class="lab-grid">
        ${t.map(r=>{const o=r.status.toLowerCase().includes("optimal"),u=o?"var(--m3-teal-tint)":"var(--m3-amber-tint)",l=o?"var(--m3-on-teal)":"var(--m3-on-amber)",n=(r.draws||[]).map(p=>p.value);return`
              <div
                class="m3-card clickable-tile"
                data-open-metric="${te(r.metric_key)}"
                style="padding: 14px 15px; display: flex; flex-direction: column; justify-content: space-between; gap: 8px;"
              >
                <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 6px;">
                  <div>
                    <div style="font-size: 14px; font-weight: 800;">${te(r.name)}</div>
                    <div class="tabular" style="font-size: 11px; color: var(--m3-ink-2);">LOINC ${te(r.loinc_code)}</div>
                  </div>
                  <span style="font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 999px; background: ${u}; color: ${l};">
                    ${te(r.status)}
                  </span>
                </div>

                <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
                  <div>
                    <span class="tabular" style="font-size: 24px; font-weight: 800;">
                      ${r.latest_value.toFixed(r.latest_value%1===0?0:1)}
                    </span>
                    <span style="font-size: 12px; color: var(--m3-ink-2); font-weight: 600;">${te(r.unit)}</span>
                  </div>
                  ${n.length>=2?fe(n,"var(--m3-teal)",64,24):""}
                </div>

                <div class="tabular" style="font-size: 11px; color: var(--m3-ink-2);">
                  Trail: ${te(r.history_text)} • Optimal ≤ ${r.optimal_high||r.ref_high}
                </div>
              </div>
            `}).join("")}
      </div>

      <!-- Body Composition Longitudinal Summary -->
      <div class="m3-pair">
        <div class="m3-pair-l clickable-tile" data-open-metric="weight" style="display: flex; flex-direction: column; gap: 6px;">
          <span style="font-size: 13px; font-weight: 700;">EWMA Trend Weight</span>
          <div class="tabular" style="font-size: 24px; font-weight: 800;">
            ${i?i.ewma_weight_lb.toFixed(1):"171.4"} lb
          </div>
          <div class="tabular" style="font-size: 11px; color: var(--m3-ink-2);">
            α = 0.25 exponential smoothing filters daily water noise
          </div>
        </div>
        <div class="m3-pair-r clickable-tile" data-open-metric="body_fat" style="display: flex; flex-direction: column; gap: 6px;">
          <span style="font-size: 13px; font-weight: 700;">Lean Mass Retention</span>
          <div class="tabular" style="font-size: 24px; font-weight: 800;">
            ${i?.lean_mass_lb?i.lean_mass_lb.toFixed(1):"148.1"} lb
          </div>
          <div class="tabular" style="font-size: 11px; color: var(--m3-teal); font-weight: 700;">
            ${i&&i.lean_delta_lb>=0?"+":""}${i?i.lean_delta_lb.toFixed(1):"+4.2"} lb lean mass all time
          </div>
        </div>
      </div>
    </div>
  `}function te(e){return String(e||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}const ee=[{key:"all",label:"All",defaultMuscle:"chest",muscles:[]},{key:"chest",label:"Chest",defaultMuscle:"chest",muscles:["chest"]},{key:"back",label:"Back",defaultMuscle:"lats",muscles:["lats","middle_back","lower_back","back","traps"]},{key:"shoulders",label:"Shoulders",defaultMuscle:"shoulders",muscles:["shoulders","delts"]},{key:"legs",label:"Legs",defaultMuscle:"quadriceps",muscles:["quadriceps","hamstrings","glutes","calves","adductors","abductors","legs"]},{key:"biceps",label:"Biceps",defaultMuscle:"biceps",muscles:["biceps","forearms"]},{key:"triceps",label:"Triceps",defaultMuscle:"triceps",muscles:["triceps"]},{key:"core",label:"Core",defaultMuscle:"core",muscles:["core","abs","obliques"]}],Fe=[{equipKey:"olympic_bar:45",label:"45 lb Barbell",equipment:"olympic_bar",tare:45,loadMode:"plates_per_side"},{equipKey:"olympic_bar:0",label:"Fixed / EZ Bar",equipment:"olympic_bar",tare:0,loadMode:"stack_total"},{equipKey:"dumbbell_pair:0",label:"Dumbbells (per hand)",equipment:"dumbbell_pair",tare:0,loadMode:"per_hand"},{equipKey:"dumbbell_single:0",label:"Single Dumbbell",equipment:"dumbbell_single",tare:0,loadMode:"stack_total"},{equipKey:"smith:20",label:"20 lb Smith",equipment:"smith",tare:20,loadMode:"plates_per_side"},{equipKey:"smith:15",label:"15 lb Smith",equipment:"smith",tare:15,loadMode:"plates_per_side"},{equipKey:"cable:0",label:"Cable Stack",equipment:"cable",tare:0,loadMode:"stack_total"},{equipKey:"machine:0",label:"Machine",equipment:"machine",tare:0,loadMode:"stack_total"},{equipKey:"sled:125",label:"125 lb Sled",equipment:"sled",tare:125,loadMode:"plates_per_side"},{equipKey:"sled:118",label:"118 lb Sled",equipment:"sled",tare:118,loadMode:"plates_per_side"},{equipKey:"bodyweight:0",label:"Bodyweight",equipment:"bodyweight",tare:0,loadMode:"bodyweight_plus"}],Pe=[{value:"olympic_bar",label:"45 lb Barbell",tare:45,loadMode:"plates_per_side"},{value:"dumbbell_pair",label:"Dumbbells (per hand)",tare:0,loadMode:"per_hand"},{value:"dumbbell_single",label:"Single Dumbbell",tare:0,loadMode:"stack_total"},{value:"cable",label:"Cable Stack",tare:0,loadMode:"stack_total"},{value:"machine",label:"Machine",tare:0,loadMode:"stack_total"},{value:"smith",label:"Smith Machine (20 lb)",tare:20,loadMode:"plates_per_side"},{value:"sled",label:"Leg Press Sled (125 lb)",tare:125,loadMode:"plates_per_side"},{value:"bodyweight",label:"Bodyweight",tare:0,loadMode:"bodyweight_plus"}],oe={olympic_45:{label:"45 lb Barbell",equipKey:"olympic_bar:45",equipment:"olympic_bar",tare:45,mode:"plates_per_side"},smith_20:{label:"20 lb Smith",equipKey:"smith:20",equipment:"smith",tare:20,mode:"plates_per_side"},smith_15:{label:"15 lb Smith",equipKey:"smith:15",equipment:"smith",tare:15,mode:"plates_per_side"},sled_125:{label:"125 lb Sled",equipKey:"sled:125",equipment:"sled",tare:125,mode:"plates_per_side"},sled_118:{label:"118 lb Sled",equipKey:"sled:118",equipment:"sled",tare:118,mode:"plates_per_side"},dumbbell_2x:{label:"2× Per-Hand DB",equipKey:"dumbbell_pair:0",equipment:"dumbbell_pair",tare:0,mode:"per_hand"}};function Q(e){const t=(e||"").toLowerCase().trim();for(const i of ee)if(i.key!=="all"&&i.muscles.includes(t))return i.key;return"other"}function ne(e){const t=ee.find(i=>i.key===e);return t?t.label:"Other"}function vt(e){return ne(Q(e))}function Ee(e){const t=new Set,i=[];for(const r of e.target_muscles||[]){const o=Q(r);o!=="other"&&!t.has(o)&&(t.add(o),i.push(o))}return i}function ht(e){const t=[];for(const i of e){const r=ee.find(o=>o.key===i);r&&t.push(...r.muscles)}return t}function Be(e,t){const i=oe[e]||oe.olympic_45,r=t.reduce((u,l)=>u+l,0);if(i.mode==="per_hand"){const u=r||40;return{displayLb:u,totalLb:u*2,formula:`=2*${u}`}}const o=i.tare+2*r;return{displayLb:o,totalLb:o,formula:`=${i.tare}+2*(${t.length?t.join("+"):"0"})`}}function qe(e){if(e.catalog_lifts&&e.catalog_lifts.length>0)return e.catalog_lifts;const t=new Map;for(const i of e.splits||[])for(const r of i.items||[])t.has(r.slug)||t.set(r.slug,r);return Array.from(t.values())}function $e(e,t){const i=t.equipKeyOverrides[e.slug]||e.default_equip_key||`${e.equipment}:${Math.round(e.tare_lb||0)}`,r=e.equipment_history?.[i];if(r)return{equipKey:i,equipment:r.equipment,tare:r.tare_lb,loadMode:r.load_mode,label:r.label,hist:r};const o=Fe.find(u=>u.equipKey===i);return o?{equipKey:o.equipKey,equipment:o.equipment,tare:o.tare,loadMode:o.loadMode,label:o.label}:{equipKey:i,equipment:e.equipment,tare:e.tare_lb,loadMode:e.load_mode,label:je(e.equipment,e.tare_lb)}}function ze(e){const t=new Map;if(!e||!e.sets)return t;for(const i of e.sets){const r=i.exercise_slug||i.exercise_id||"";if(!r)continue;const o=t.get(r)||[];o.push(i),t.set(r,o)}return t}function Re(e){return e.restEndAt?Math.max(0,Math.ceil((e.restEndAt-Date.now())/1e3)):0}function bt(e,t){const i=qe(e),r=e.program_overview,o=r?.program,u=o?.days||[],l=r?.weekly_lifts,n=r?.muscle_recency||{},p=u.find(v=>v.id===t.selectedDayId)||u.find(v=>v.id===r?.next_up_day_id)||u[0],f=e.active_workout||null,s=ze(f),h=s.size,x=f?.sets?.length||0,c=e.today_date||t.selectedDate,d=!!(t.selectedDate&&c&&t.selectedDate!==c),m=t.searchQuery.trim(),g=m.toLowerCase(),y={all:i.length};for(const v of i){const q=Q(v.primary_muscle);y[q]=(y[q]||0)+1}const $=ee.filter(v=>v.key==="all"||(y[v.key]||0)>0||t.selectedCategory===v.key);let M=[];g&&(M=i.filter(v=>{const q=vt(v.primary_muscle).toLowerCase();return v.name.toLowerCase().includes(g)||v.primary_muscle.toLowerCase().includes(g)||q.includes(g)||v.equipment.toLowerCase().includes(g)}));const T=g?i.some(v=>v.name.toLowerCase()===g):!0,I=Re(t),D=`${Math.floor(I/60)}:${String(I%60).padStart(2,"0")}`,A=M.length>0?M:i,O=A.find(v=>v.slug===t.calcTargetSlug)||A[0],H=Be(t.calcEquipKey,t.calcPlatesPerSide),R=t.selectedCategory!=="all"?t.selectedCategory:p&&Ee(p)[0]||"chest",z=l?.status==="hit"?"background: var(--m3-teal-tint); color: var(--m3-on-teal);":l?.status==="behind"?"background: hsla(12, 82%, 56%, 0.16); color: var(--m3-coral);":"background: var(--m3-surface-dim); color: var(--m3-ink-2);";return`
    <div id="view-lift" style="display: flex; flex-direction: column; gap: 12px;">
      <!-- 1. Flexible Week + Honest Weekly Lift Floor Strip -->
      ${l?`
          <section class="m3-card" style="padding: 13px 15px; display: flex; flex-direction: column; gap: 9px;">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
              <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                <span class="tabular" style="font-size: 12px; font-weight: 800; padding: 3px 10px; border-radius: 999px; ${z}">
                  ${_(l.status_text)}
                </span>
                ${r&&r.days_since_last>=21?`<span style="font-size: 11.5px; color: var(--m3-ink-2);">Back after ${r.days_since_last}d</span>`:""}
              </div>

              <div style="display: flex; align-items: center; gap: 6px;">
                <label
                  style="display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 999px; font-size: 11.5px; font-weight: 700; cursor: pointer; background: ${d?"var(--m3-amber-tint)":"var(--m3-surface-dim)"}; color: ${d?"var(--m3-on-amber)":"var(--m3-ink)"};"
                  title="Pick date to log or backfill"
                >
                  <span>${d?`Backfill: ${he(t.selectedDate)}`:`Today · ${he(t.selectedDate)}`}</span>
                  <input
                    id="input-lift-date"
                    type="date"
                    value="${_(t.selectedDate)}"
                    max="${_(c)}"
                    style="position: absolute; opacity: 0; width: 1px; height: 1px; pointer-events: none;"
                  />
                  <span style="opacity: 0.7; display: inline-flex;">${S("chevron_down",13)}</span>
                </label>
                ${d?'<button type="button" id="btn-reset-lift-today" class="m3-pill" style="padding: 4px 9px; font-size: 11px;">Today</button>':""}
              </div>
            </div>

            <div class="week-rhythm-grid">
              ${l.days.map(v=>{const q=v.date===t.selectedDate,V=v.lifted?`<span style="display: inline-flex;">${S("check",11,2.6)}</span>`:v.rhythm_tag==="lift"?'<span title="Usual lift day" style="width: 5px; height: 5px; border-radius: 999px; background: var(--m3-teal); opacity: 0.65;"></span>':v.rhythm_tag==="active"?'<span title="Usual active/sports day" style="width: 5px; height: 5px; border-radius: 999px; background: var(--m3-amber); opacity: 0.7;"></span>':'<span style="width: 5px; height: 5px;"></span>';return`
                    <button
                      type="button"
                      class="week-day-pill"
                      data-pick-lift-date="${v.date}"
                      data-selected="${q?"true":"false"}"
                      data-lifted="${v.lifted?"true":"false"}"
                      ${v.is_future?'disabled style="opacity: 0.45; cursor: default;"':""}
                      title="${_(v.lifted?`${v.date}: ${v.workout_title||"Lifted"}`:v.date)}"
                    >
                      <span style="font-size: 10px; font-weight: 700; opacity: 0.75;">${v.short_label}</span>
                      <span class="tabular" style="font-size: 12.5px; font-weight: 800;">${v.day_num}</span>
                      ${V}
                    </button>
                  `}).join("")}
            </div>
          </section>
        `:""}

      <!-- 2. Command Card: Mode Switch + Search + Schedule Strip / Muscle Filter -->
      <section class="m3-seam">
        <div class="m3-seam-top" style="padding: 13px 15px; display: flex; flex-direction: column; gap: 10px;">
          <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;">
            <div class="m3-seg" role="group" aria-label="Browse Mode">
              <button type="button" data-lift-mode="schedule" data-on="${t.browseMode==="schedule"?"true":"false"}">
                Schedule
              </button>
              <button type="button" data-lift-mode="muscle" data-on="${t.browseMode==="muscle"?"true":"false"}">
                By Muscle
              </button>
            </div>

            <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
              <div class="m3-seg" role="group" aria-label="Rest Timer">
                <button type="button" data-rest-sec="60" data-on="false">60s</button>
                <button type="button" data-rest-sec="90" data-on="false">90s</button>
                <button type="button" data-rest-sec="120" data-on="false">120s</button>
              </div>
              <button
                type="button"
                id="btn-toggle-plate-calc"
                class="m3-pill"
                style="padding: 5px 10px; background: ${t.calcOpen?"var(--m3-teal-tint)":"var(--m3-surface-dim)"}; color: ${t.calcOpen?"var(--m3-on-teal)":"var(--m3-ink)"};"
              >${S("scale",14)} Plates</button>
            </div>
          </div>

          <!-- Global Search Across All Exercises + Add New -->
          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
            <div style="position: relative; flex: 1; min-width: 190px;">
              <input
                id="input-lift-search"
                type="search"
                value="${_(t.searchQuery)}"
                placeholder="Search all ${i.length} exercises…"
                class="m3-input"
                style="padding: 9px 34px 9px 13px; font-size: 13.5px;"
                aria-label="Search all exercises"
              />
              ${m?`<button
                       type="button"
                       id="btn-clear-lift-search"
                       aria-label="Clear search"
                       style="position: absolute; right: 8px; top: 50%; transform: translateY(-50%); width: 22px; height: 22px; border-radius: 999px; background: var(--m3-surface-hi); color: var(--m3-ink-2); display: flex; align-items: center; justify-content: center;"
                     >${S("close",12,2.2)}</button>`:""}
            </div>
            <button
              type="button"
              id="btn-toggle-create-ex"
              class="${t.createFormOpen?"m3-pill":"m3-btn-tonal"}"
              style="padding: 9px 12px;"
            >${t.createFormOpen?"Cancel":`${S("plus",14,2.3)} New`}</button>
          </div>

          <!-- Context Strip: Search info OR Rotating Schedule OR Muscle Chips -->
          ${g?`
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; font-size: 12px; color: var(--m3-ink-2);">
                <span><strong style="color: var(--m3-ink);">${M.length}</strong> match${M.length===1?"":"es"} for “${_(m)}”</span>
                ${T?"":`<button type="button" data-quick-create-ex="${_(m)}" class="m3-btn-tonal" style="padding: 4px 10px; font-size: 11.5px;">+ Create “${_(m)}”</button>`}
              </div>
            `:t.browseMode==="schedule"&&o?`
                <div style="display: flex; flex-direction: column; gap: 8px;">
                  <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
                    <div style="display: flex; align-items: center; gap: 7px; flex-wrap: wrap;">
                      <strong style="font-size: 13px;">${_(o.name)}</strong>
                      ${r?.next_up_day_name?`<span style="font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 999px; background: var(--m3-teal-tint); color: var(--m3-on-teal);">Next Up: ${_(r.next_up_day_name)}</span>`:""}
                      ${r?.next_up_reason?`<span style="font-size: 11.5px; color: var(--m3-ink-2);">${_(r.next_up_reason)}</span>`:""}
                    </div>
                    <button type="button" id="btn-toggle-schedule-editor" class="m3-pill" style="padding: 4px 10px; font-size: 11.5px;">
                      ${t.scheduleEditorOpen?`Close ${S("chevron_up",13)}`:`Edit Schedule ${S("chevron_down",13)}`}
                    </button>
                  </div>

                  <div class="m3-carousel" style="gap: 6px;">
                    ${u.map(v=>{const q=p?.id===v.id,V=r?.next_up_day_id===v.id;return`
                          <button
                            type="button"
                            class="m3-chip m3-carousel-item"
                            data-select-program-day="${_(v.id)}"
                            data-sel="${q?"true":"false"}"
                            style="display: inline-flex; align-items: center; gap: 6px;"
                          >${_(v.name)}${V?'<span style="width: 6px; height: 6px; border-radius: 999px; background: currentColor; opacity: 0.75;"></span>':""}</button>
                        `}).join("")}
                  </div>
                </div>
              `:`
                <div class="m3-carousel" style="gap: 6px;">
                  ${$.map(v=>`
                      <button
                        type="button"
                        class="m3-chip m3-carousel-item"
                        data-lift-cat="${v.key}"
                        data-sel="${t.selectedCategory===v.key?"true":"false"}"
                      >${v.label} <span class="tabular" style="opacity: 0.7; font-weight: 600;">${y[v.key]||0}</span></button>
                    `).join("")}
                </div>
              `}
        </div>

        <!-- Collapsible Schedule & Split Editor Drawer -->
        ${t.scheduleEditorOpen&&r?wt(r,t):""}

        <!-- Collapsible Add New Exercise Drawer -->
        ${t.createFormOpen?`
            <form id="form-create-exercise" class="m3-seam-mid" style="padding: 14px 15px; display: flex; flex-direction: column; gap: 10px;">
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
                <strong style="font-size: 13.5px;">Add New Exercise</strong>
                <span style="font-size: 11px; color: var(--m3-ink-2);">Added to your catalog &amp; muscle group</span>
              </div>

              <div class="new-ex-grid">
                <label class="span-full">
                  <span style="display: block; font-size: 11px; color: var(--m3-ink-2); font-weight: 600; margin-bottom: 3px;">Exercise Name</span>
                  <input
                    id="in-new-ex-name"
                    type="text"
                    required
                    value="${_(t.createDraftName||m)}"
                    placeholder="e.g. Bulgarian Split Squat, Cable Fly…"
                    class="m3-input"
                  />
                </label>

                <label>
                  <span style="display: block; font-size: 11px; color: var(--m3-ink-2); font-weight: 600; margin-bottom: 3px;">Muscle Group</span>
                  <select id="in-new-ex-cat" class="m3-input">
                    ${ee.filter(v=>v.key!=="all").map(v=>`<option value="${v.defaultMuscle}" ${v.key===R?"selected":""}>${v.label}</option>`).join("")}
                  </select>
                </label>

                <label>
                  <span style="display: block; font-size: 11px; color: var(--m3-ink-2); font-weight: 600; margin-bottom: 3px;">Equipment</span>
                  <select id="in-new-ex-equip" class="m3-input">
                    ${Pe.map(v=>`<option value="${v.value}">${v.label}</option>`).join("")}
                  </select>
                </label>

                <label>
                  <span style="display: block; font-size: 11px; color: var(--m3-ink-2); font-weight: 600; margin-bottom: 3px;">Default Sets</span>
                  <input id="in-new-ex-sets" type="number" min="1" max="12" value="4" class="m3-input tabular" />
                </label>

                <label>
                  <span style="display: block; font-size: 11px; color: var(--m3-ink-2); font-weight: 600; margin-bottom: 3px;">Default Reps</span>
                  <input id="in-new-ex-reps" type="number" min="1" max="50" value="10" class="m3-input tabular" />
                </label>
              </div>

              <div style="display: flex; justify-content: flex-end;">
                <button type="submit" id="btn-submit-create-ex" class="m3-btn-fill" style="padding: 8px 16px;">Create Exercise</button>
              </div>
            </form>
          `:""}

        <!-- Collapsible Bar & Plate Calculator -->
        ${t.calcOpen?`
            <div class="m3-seam-bot" style="padding: 13px 15px; display: flex; flex-direction: column; gap: 9px;">
              <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;">
                <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                  <strong style="font-size: 12px;">Plate Calc:</strong>
                  <select id="select-calc-target" class="m3-input" style="width: auto; padding: 5px 10px; font-size: 12px;">
                    ${A.map(v=>`<option value="${_(v.slug)}" ${v.slug===O?.slug?"selected":""}>${_(v.name)}</option>`).join("")}
                  </select>
                </div>

                <div style="display: flex; align-items: center; gap: 8px;">
                  <span class="tabular" style="font-size: 13px; font-weight: 800; color: var(--m3-teal);">
                    ${H.formula} → ${H.totalLb.toFixed(1)} lb
                  </span>
                  <button type="button" id="btn-apply-calc" class="m3-btn-tonal" style="padding: 5px 11px;">Apply</button>
                </div>
              </div>

              <div class="m3-carousel" style="gap: 5px;">
                ${Object.entries(oe).map(([v,q])=>`
                    <button type="button" class="m3-chip m3-carousel-item" data-calc-equip="${v}" data-sel="${t.calcEquipKey===v?"true":"false"}">${_(q.label)}</button>
                  `).join("")}
              </div>

              <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 6px;">
                <span style="font-size: 11px; color: var(--m3-ink-2); font-weight: 600;">Per side/hand:</span>
                ${[45,35,25,10,5,2.5].map(v=>`<button type="button" class="m3-pill tabular" data-add-plate="${v}" style="padding: 5px 10px;">+${v}</button>`).join("")}
                <button type="button" id="btn-clear-plates" class="m3-pill" style="padding: 5px 10px; color: var(--m3-coral);">
                  Clear (${t.calcPlatesPerSide.length?t.calcPlatesPerSide.join("+"):"0"})
                </button>
              </div>
            </div>
          `:""}
      </section>

      <!-- 3. Main Exercise Results Stage (Separated container for flicker-free search updates!) -->
      <div id="lift-results-stage" style="display: flex; flex-direction: column; gap: 12px;">
        ${He(e,t,i,p,s,n,M,m)}
      </div>

      <!-- 4. Single Unified Bottom Utility Bar (Active Session + Wall-Clock Rest Timer) -->
      ${h>0||I>0||t.queuedOfflineCount>0?`
          <div id="lift-utility-bar" class="lift-utility-bar">
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12px;">
              ${h>0?`<strong class="tabular" style="color: var(--m3-teal);">${d?he(t.selectedDate):"Today"}: ${h} lift${h===1?"":"s"} · ${x} sets</strong>
                     <button type="button" id="btn-toggle-session-review" class="m3-pill" style="padding: 4px 9px; font-size: 11px;">
                       ${t.sessionReviewOpen?"Hide":"Review"}
                     </button>`:""}
              ${t.queuedOfflineCount>0?`<button type="button" id="btn-flush-offline-bar" class="m3-btn-tonal" style="padding: 4px 9px; font-size: 11px;">Sync ${t.queuedOfflineCount} offline</button>`:""}
            </div>

            ${I>0?`
                <div id="rest-timer-live" style="display: flex; align-items: center; gap: 5px;">
                  <span id="rest-timer-clock" class="tabular" style="font-size: 13px; font-weight: 800; color: var(--m3-teal); min-width: 56px; display: inline-flex; align-items: center; gap: 4px;">${S("timer",14)} ${D}</span>
                  <button type="button" data-rest-delta="-15" class="m3-pill tabular" style="padding: 3px 8px; font-size: 11px;">-15s</button>
                  <button type="button" data-rest-delta="30" class="m3-pill tabular" style="padding: 3px 8px; font-size: 11px;">+30s</button>
                  <button type="button" id="btn-rest-cancel" class="m3-pill" style="padding: 4px 7px; color: var(--m3-ink-2);" aria-label="Cancel timer">${S("close",13)}</button>
                </div>
              `:""}

            ${t.sessionReviewOpen&&f?kt(f):""}
          </div>
        `:""}
    </div>
  `}function He(e,t,i,r,o,u,l,n){if(n.toLowerCase())return l.length===0?`
        <div class="m3-card" style="padding: 22px 16px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 10px;">
          <div style="font-size: 14px; font-weight: 700;">No exercises found matching “${_(n)}”</div>
          <div style="font-size: 12px; color: var(--m3-ink-2);">Add it to your catalog under any muscle group to start logging immediately.</div>
          <button type="button" data-quick-create-ex="${_(n)}" class="m3-btn-fill" style="padding: 8px 16px;">+ Add “${_(n)}”</button>
        </div>
      `:`<div style="display: flex; flex-direction: column; gap: 8px;">${l.map(s=>ie(s,t,o.get(s.slug))).join("")}</div>`;if(t.browseMode==="schedule"&&r){const s=Ee(r);if(s.length===0)return`
        <div class="m3-card" style="padding: 18px; font-size: 13px; color: var(--m3-ink-2);">
          No muscle groups assigned to <strong>${_(r.name)}</strong> yet. Click <strong>Edit Schedule</strong> to pick target muscles.
        </div>
      `;const h=new Set(s),x=[];for(const m of i)o.has(m.slug)&&!h.has(Q(m.primary_muscle))&&x.push(m);const c=s.map(m=>{const g=i.filter(z=>Q(z.primary_muscle)===m),y=u[m],$=y?y.days_ago===0?"Trained today":y.days_ago>0?`${y.days_ago}d ago`:"No logs yet":"",M=g.some(z=>o.has(z.slug)),T=`${r.id}:${m}`,I=!!t.expandedMusclePools[T],D=g.filter(z=>o.has(z.slug)),A=g.filter(z=>!o.has(z.slug)),O=Math.max(2,D.length),H=I?[...D,...A]:[...D,...A.slice(0,Math.max(0,O-D.length))],R=Math.max(0,g.length-H.length);return`
          <section style="display: flex; flex-direction: column; gap: 7px;">
            <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px;">
              <div style="display: flex; align-items: center; gap: 7px;">
                <span style="font-size: 11.5px; font-weight: 800; letter-spacing: 0.04em; color: ${M?"var(--m3-teal)":"var(--m3-ink-2)"}; display: inline-flex; align-items: center; gap: 4px;">
                  ${ne(m).toUpperCase()}${M?S("check",13,2.5):""}
                </span>
                ${$?`<span class="tabular" style="font-size: 11px; color: var(--m3-ink-2);">· ${_($)}</span>`:""}
              </div>
              <span class="tabular" style="font-size: 11px; color: var(--m3-ink-2);">${g.length} lifts</span>
            </div>

            <div style="display: flex; flex-direction: column; gap: 8px;">
              ${H.map(z=>ie(z,t,o.get(z.slug))).join("")}
            </div>

            ${R>0||I?`
                <button
                  type="button"
                  class="m3-pill"
                  data-toggle-muscle-pool="${_(T)}"
                  style="align-self: flex-start; padding: 5px 11px; font-size: 11.5px; color: var(--m3-ink-2);"
                >
                  ${I?`Show fewer ${ne(m)} lifts ${S("chevron_up",13)}`:`+ ${R} more ${ne(m)} lifts ${S("chevron_down",13)}`}
                </button>
              `:""}
          </section>
        `}).join(""),d=x.length>0?`
        <section style="display: flex; flex-direction: column; gap: 7px;">
          <div style="font-size: 11.5px; font-weight: 800; letter-spacing: 0.04em; color: var(--m3-teal); padding: 0 4px;">
            ALSO LOGGED IN THIS SESSION (${x.length})
          </div>
          <div style="display: flex; flex-direction: column; gap: 8px;">
            ${x.map(m=>ie(m,t,o.get(m.slug))).join("")}
          </div>
        </section>
      `:"";return c+d}if(t.selectedCategory!=="all"){const s=i.filter(h=>Q(h.primary_muscle)===t.selectedCategory);return s.length===0?`
        <div class="m3-card" style="padding: 20px; text-align: center; font-size: 13px; color: var(--m3-ink-2);">
          No exercises in ${_(ne(t.selectedCategory))} yet. Click <strong>+ New</strong> to add one.
        </div>
      `:`<div style="display: flex; flex-direction: column; gap: 8px;">${s.map(h=>ie(h,t,o.get(h.slug))).join("")}</div>`}return ee.filter(s=>s.key!=="all").filter(s=>i.some(h=>Q(h.primary_muscle)===s.key)).map(s=>{const h=i.filter(d=>Q(d.primary_muscle)===s.key),x=u[s.key],c=x?x.days_ago===0?"Trained today":x.days_ago>0?`${x.days_ago}d ago`:"No logs yet":"";return`
        <section style="display: flex; flex-direction: column; gap: 7px;">
          <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px;">
            <div style="display: flex; align-items: center; gap: 7px;">
              <span style="font-size: 11.5px; font-weight: 800; letter-spacing: 0.04em; color: var(--m3-ink-2);">${s.label.toUpperCase()}</span>
              ${c?`<span class="tabular" style="font-size: 11px; color: var(--m3-ink-2);">· ${_(c)}</span>`:""}
            </div>
            <span class="tabular" style="font-size: 11px; color: var(--m3-ink-2);">${h.length} lifts</span>
          </div>
          <div style="display: flex; flex-direction: column; gap: 8px;">
            ${h.map(d=>ie(d,t,o.get(d.slug))).join("")}
          </div>
        </section>
      `}).join("")}function ie(e,t,i){const r=$e(e,t),o=r.hist?.last_display_lb??e.last_display_lb,u=t.weightOverrides[e.slug]??o,l=t.setsOverrides[e.slug]??(i?.length||r.hist?.last_sets||e.target_sets),n=t.repsOverrides[e.slug]??(i?.[0]?.reps||r.hist?.last_reps||e.target_reps),f=r.loadMode==="per_hand"||r.equipment==="dumbbell_pair"?"lb/h":"lb",s=!!(i&&i.length>0),h=t.expandedSlug===e.slug,x=s?i[0].load_mode==="per_hand"||i[0].equipment==="dumbbell_pair"?i[0].per_side_or_hand_lb||i[0].total_weight_lb/2:i[0].total_weight_lb:0,c=s&&(Math.abs(u-x)>.05||l!==i.length||n!==i[0].reps||r.equipment!==i[0].equipment),d=new Map;e.equipment_history&&Object.values(e.equipment_history).forEach(g=>{d.set(g.equip_key,g.sessions>0?`${g.label} (${g.last_display_lb} ${g.load_mode==="per_hand"?"lb/h":"lb"})`:g.label)}),Fe.forEach(g=>{d.has(g.equipKey)||d.set(g.equipKey,g.label)});const m=s?`Logged ${i.length}×${i[0].reps} @ ${x} ${i[0].load_mode==="per_hand"?"lb/hand":"lb"} · ${je(i[0].equipment,i[0].tare_lb)}`:e.subtitle;return`
    <article
      class="m3-card"
      style="padding: 13px 15px; border: 1.5px solid ${s?"var(--m3-teal)":"transparent"}; display: flex; flex-direction: column; gap: 10px;"
    >
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;">
        <div style="min-width: 0; flex: 1;">
          <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
            <strong style="font-size: 14.5px;">${_(e.name)}</strong>
            <span class="tabular" style="font-size: 11px; padding: 2px 7px; border-radius: 999px; background: var(--m3-surface-dim); font-weight: 700;">
              ${l} × ${n}
            </span>
            <button
              type="button"
              class="m3-pill"
              data-open-metric="lift:${_(e.slug)}"
              style="padding: 2px 7px; font-size: 11px; color: var(--m3-teal);"
              title="View history for ${_(e.name)}"
            >Trend ${S("chevron_right",12)}</button>
          </div>
          <div class="tabular" style="font-size: 11.5px; color: ${s?"var(--m3-teal)":"var(--m3-ink-2)"}; margin-top: 2px;">
            ${_(m)}
          </div>
        </div>

        <div style="display: flex; align-items: center; gap: 7px;">
          ${fe(e.sparkline||[],"var(--m3-teal)",50,20)}

          <button
            type="button"
            class="m3-pill tabular"
            data-expand-slug="${_(e.slug)}"
            style="min-height: 38px; padding: 6px 11px; font-size: 13px; font-weight: 800;"
            title="Edit weight, sets, reps, or equipment"
          >
            ${u.toFixed(u%1===0?0:1)} ${f} ${S("edit",13)}
          </button>

          <button
            type="button"
            id="btn-log-${_(e.slug)}"
            data-log-lift="${_(e.slug)}"
            class="${s&&!c?"m3-btn-tonal":"m3-btn-fill"}"
            style="min-height: 38px; min-width: 88px;"
          >
            ${s?c?"Update":`${S("check",14,2.4)} Logged`:`Log ${l}×${n}`}
          </button>

          ${s?`<button
                   type="button"
                   data-remove-logged-slug="${_(e.slug)}"
                   class="m3-pill"
                   style="min-height: 38px; padding: 0 9px; color: var(--m3-ink-2);"
                   title="Remove from today's workout"
                   aria-label="Remove ${_(e.name)} from session"
                 >${S("close",14)}</button>`:""}
        </div>
      </div>

      ${h?`
          <div style="padding-top: 10px; border-top: 1px solid var(--m3-hairline); display: flex; flex-direction: column; gap: 9px;">
            <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;">
              <div style="display: flex; align-items: center; gap: 5px; flex-wrap: wrap;">
                <button type="button" class="lift-stepper-btn tabular" data-step-weight="${_(e.slug)}:-5">-5</button>
                <button type="button" class="lift-stepper-btn tabular" data-step-weight="${_(e.slug)}:-2.5">-2.5</button>
                <input
                  type="number"
                  step="0.5"
                  value="${u}"
                  data-input-weight="${_(e.slug)}"
                  class="m3-input tabular"
                  style="width: 78px; min-height: 38px; text-align: center; padding: 6px;"
                />
                <button type="button" class="lift-stepper-btn tabular" data-step-weight="${_(e.slug)}:2.5">+2.5</button>
                <button type="button" class="lift-stepper-btn tabular" data-step-weight="${_(e.slug)}:5">+5</button>
              </div>

              <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                <label style="display: inline-flex; align-items: center; gap: 4px;">
                  <span style="font-size: 12px; font-weight: 700;">Sets</span>
                  <input type="number" min="1" max="12" step="1" value="${l}" data-input-sets="${_(e.slug)}" class="m3-input tabular" style="width: 54px; min-height: 38px; text-align: center; padding: 6px;" />
                </label>
                <label style="display: inline-flex; align-items: center; gap: 4px;">
                  <span style="font-size: 12px; font-weight: 700;">Reps</span>
                  <input type="number" min="1" max="50" step="1" value="${n}" data-input-reps="${_(e.slug)}" class="m3-input tabular" style="width: 56px; min-height: 38px; text-align: center; padding: 6px;" />
                </label>
              </div>
            </div>

            <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;">
              <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 12px;">
                <span style="font-weight: 700; color: var(--m3-ink-2);">Equipment:</span>
                <select data-select-equip="${_(e.slug)}" class="m3-input" style="width: auto; padding: 6px 10px; font-size: 12px;">
                  ${Array.from(d.entries()).map(([g,y])=>`<option value="${_(g)}" ${g===r.equipKey?"selected":""}>${_(y)}</option>`).join("")}
                </select>
              </label>

              <button type="button" class="m3-pill" data-open-calc-slug="${_(e.slug)}" style="padding: 6px 11px; font-size: 11.5px;">
                ${S("scale",14)} Plate Calc
              </button>
            </div>
          </div>
        `:""}
    </article>
  `}function wt(e,t){const i=e.presets||[],r=e.program.preset_key,o=[{k:"mon",l:"Mon"},{k:"tue",l:"Tue"},{k:"wed",l:"Wed"},{k:"thu",l:"Thu"},{k:"fri",l:"Fri"},{k:"sat",l:"Sat"},{k:"sun",l:"Sun"}],u=ee.filter(l=>l.key!=="all");return`
    <div id="schedule-editor-drawer" class="m3-seam-mid" style="padding: 14px 15px; display: flex; flex-direction: column; gap: 13px;">
      <!-- 1. 1-Tap Split Presets -->
      <div style="display: flex; flex-direction: column; gap: 6px;">
        <div style="font-size: 11.5px; font-weight: 800;">Quick Split Presets (1-Tap Switch)</div>
        <div style="display: flex; flex-wrap: wrap; gap: 6px;">
          ${i.map(l=>`
              <button
                type="button"
                class="m3-chip"
                data-apply-preset="${_(l.preset_key)}"
                data-sel="${l.preset_key===r?"true":"false"}"
              >${_(l.name)}</button>
            `).join("")}
        </div>
      </div>

      <!-- 2. Weekly Lift Floor + Optional Soft Weekday Rhythm -->
      <div style="display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 12px; padding-top: 8px; border-top: 1px solid var(--m3-hairline);">
        <label style="display: flex; flex-direction: column; gap: 4px;">
          <span style="font-size: 11.5px; font-weight: 800;">Weekly Lift Floor</span>
          <div style="display: flex; align-items: center; gap: 6px;">
            <input id="in-prog-weekly-target" type="number" min="1" max="7" value="${t.scheduleDraftTarget}" class="m3-input tabular" style="width: 64px; text-align: center; padding: 6px;" />
            <span style="font-size: 12px; color: var(--m3-ink-2);">lifts / week</span>
          </div>
        </label>

        <div style="display: flex; flex-direction: column; gap: 5px; flex: 1; min-width: 240px;">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px;">
            <span style="font-size: 11.5px; font-weight: 800;">Usual Weekday Rhythm (Optional Soft Cues)</span>
            <span style="font-size: 10.5px; color: var(--m3-ink-2);">Tap to cycle: — / Lift / Active</span>
          </div>
          <div class="week-rhythm-grid">
            ${o.map(l=>{const n=t.scheduleDraftRhythm[l.k]||"",p=n==="lift"?"Lift":n==="active"?"Active":"—",f=n==="lift"?"var(--m3-teal-tint)":n==="active"?"var(--m3-amber-tint)":"var(--m3-surface-dim)",s=n==="lift"?"var(--m3-on-teal)":n==="active"?"var(--m3-on-amber)":"var(--m3-ink-2)";return`
                  <button
                    type="button"
                    data-cycle-rhythm="${l.k}"
                    style="border-radius: 12px; padding: 6px 2px; background: ${f}; color: ${s}; display: flex; flex-direction: column; align-items: center; gap: 1px; font-size: 10.5px; font-weight: 700;"
                  >
                    <span>${l.l}</span>
                    <span style="font-size: 9.5px; opacity: 0.9;">${p}</span>
                  </button>
                `}).join("")}
          </div>
        </div>
      </div>

      <!-- 3. Custom Rotation Days & Target Muscle Groups -->
      <div style="display: flex; flex-direction: column; gap: 8px; padding-top: 8px; border-top: 1px solid var(--m3-hairline);">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
          <span style="font-size: 11.5px; font-weight: 800;">Rotation Days (Muscle-Anchored)</span>
          <button type="button" id="btn-add-draft-day" class="m3-pill" style="padding: 4px 10px; font-size: 11px;">+ Add Day</button>
        </div>

        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${t.scheduleDraftDays.map((l,n)=>`
              <div style="background: var(--m3-surface-dim); border-radius: 16px; padding: 10px 12px; display: flex; flex-direction: column; gap: 7px;">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span class="tabular" style="font-size: 11px; font-weight: 800; color: var(--m3-ink-2);">Day ${n+1}</span>
                  <input
                    type="text"
                    value="${_(l.name)}"
                    data-draft-day-name="${n}"
                    class="m3-input"
                    style="flex: 1; padding: 5px 10px; font-size: 12.5px; background: var(--m3-surface);"
                  />
                  ${t.scheduleDraftDays.length>1?`<button type="button" data-remove-draft-day="${n}" class="m3-pill" style="padding: 4px 8px; color: var(--m3-coral);" aria-label="Remove day">${S("close",13)}</button>`:""}
                </div>
                <div style="display: flex; flex-wrap: wrap; gap: 5px;">
                  ${u.map(p=>{const f=l.categories.includes(p.key);return`
                        <button
                          type="button"
                          class="m3-chip"
                          data-toggle-day-cat="${n}:${p.key}"
                          data-sel="${f?"true":"false"}"
                          style="padding: 3px 9px; font-size: 11px; display: inline-flex; align-items: center; gap: 4px;"
                        >${f?S("check",12,2.4):""}${p.label}</button>
                      `}).join("")}
                </div>
              </div>
            `).join("")}
        </div>

        <div style="display: flex; align-items: center; justify-content: flex-end; gap: 8px;">
          <button type="button" id="btn-save-schedule-draft" class="m3-btn-fill" style="padding: 8px 16px;">Save Schedule</button>
        </div>
      </div>
    </div>
  `}function kt(e){const t=ze(e);return`
    <div style="width: 100%; border-top: 1px solid var(--m3-hairline); padding-top: 8px; margin-top: 4px; display: flex; flex-direction: column; gap: 4px;">
      ${Array.from(t.entries()).map(([r,o])=>{const u=o[0],l=u.load_mode==="per_hand"||u.equipment==="dumbbell_pair"?u.per_side_or_hand_lb||u.total_weight_lb/2:u.total_weight_lb,n=u.load_mode==="per_hand"||u.equipment==="dumbbell_pair"?"lb/h":"lb";return`
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; padding: 4px 0;">
          <span><strong>${_(u.exercise_name||r)}</strong> · <span class="tabular" style="color: var(--m3-ink-2);">${o.length}×${u.reps} @ ${l} ${n}</span></span>
          <button type="button" data-remove-logged-slug="${_(r)}" class="m3-pill" style="padding: 2px 8px; font-size: 11px; color: var(--m3-coral);">Remove</button>
        </div>
      `}).join("")}
      <div style="display: flex; justify-content: flex-end; padding-top: 4px;">
        <button type="button" id="btn-delete-active-workout" class="m3-pill" style="padding: 4px 10px; font-size: 11px; color: var(--m3-coral);">
          Delete Session
        </button>
      </div>
    </div>
  `}function je(e,t){switch(e){case"olympic_bar":return t>0?`${t} lb barbell`:"Fixed / EZ bar";case"smith":return t>0?`${t} lb Smith`:"Smith machine";case"sled":return t>0?`${t} lb sled`:"Leg press sled";case"dumbbell_pair":return"Dumbbells";case"dumbbell_single":return"Single Dumbbell";case"cable":case"cable_stack":return"Cable";case"bodyweight":return"Bodyweight";default:return t>0?`${e} (${t} lb)`:e}}function he(e){if(!e)return"";const t=e.split("-").map(r=>parseInt(r,10));return t.length!==3?e:new Date(t[0],t[1]-1,t[2]).toLocaleDateString(void 0,{month:"short",day:"numeric"})}function _(e){return String(e||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Ie(e,t){const i=e.week_strip[e.selected_index]||e.week_strip[e.week_strip.length-1]||{date:e.selected_date,title:"Today",steps:0,distance_mi:0,total_kcal:0,azm:0,rhr:51,hrv:62,spo2:98,vo2:49,readiness:84,readiness_open:83,sleep_score:88,sleep_open:87,sleep_text:"7h 45m",cardio_load:412},r=1e4,o=45,u=e.recent_runs?.[0],l=e.recent_workouts?.[0],n=e.body,p=i.readiness>=80?"Optimal Recovery":i.readiness>=65?"Steady Baseline":"Prioritize Rest",f=i.sleep_score>=82?"Deep Restorative":"Solid Continuity";return`
    <div id="view-today" style="display: flex; flex-direction: column; gap: 12px;">
      <!-- Beat 1: Concentric Hero + Readiness/Sleep 2-Up Pair -->
      <div class="m3-split-12">
        <div class="span-7 m3-hero clickable-tile" data-open-metric="steps" style="padding: 18px 20px; display: flex; flex-direction: column; justify-content: space-between; gap: 14px;">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 14px;">
            <div style="display: flex; flex-direction: column; gap: 8px;">
              <span style="font-size: 11px; font-weight: 800; letter-spacing: 0.04em; color: var(--m3-on-teal); opacity: 0.85;">
                DAILY MOVEMENT • ${le(i.title.toUpperCase())}
              </span>
              <div>
                <div class="tabular" style="font-size: 32px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.05; color: var(--m3-on-teal);">
                  ${i.steps.toLocaleString()}
                </div>
                <div style="font-size: 12px; font-weight: 600; color: var(--m3-on-teal); opacity: 0.82;">
                  of ${r.toLocaleString()} steps
                </div>
              </div>
              <div style="display: flex; align-items: baseline; gap: 6px;">
                <span class="tabular" style="font-size: 20px; font-weight: 800; color: var(--m3-amber);">${i.azm}</span>
                <span style="font-size: 12px; font-weight: 700; color: var(--m3-on-teal); opacity: 0.84;">Active Zone Min / ${o}</span>
              </div>
            </div>

            ${Qe(i.steps/r,i.azm/o)}
          </div>

          <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px;">
            <div style="background: var(--m3-hero-pill); border-radius: 16px; padding: 8px 10px;">
              <div style="font-size: 11px; color: var(--m3-ink-2); font-weight: 600;">Distance</div>
              <div class="tabular" style="font-size: 14px; font-weight: 800;">${i.distance_mi.toFixed(2)} mi</div>
            </div>
            <div style="background: var(--m3-hero-pill); border-radius: 16px; padding: 8px 10px;">
              <div style="font-size: 11px; color: var(--m3-ink-2); font-weight: 600;">Total Energy</div>
              <div class="tabular" style="font-size: 14px; font-weight: 800;">${i.total_kcal.toLocaleString()} kcal</div>
            </div>
            <div style="background: var(--m3-hero-pill); border-radius: 16px; padding: 8px 10px;">
              <div style="font-size: 11px; color: var(--m3-ink-2); font-weight: 600;">Logged Lifts</div>
              <div class="tabular" style="font-size: 14px; font-weight: 800;">${e.total_workouts} wks</div>
            </div>
          </div>
        </div>

        <div class="span-5 m3-pair" style="align-content: stretch;">
          <div class="m3-pair-l clickable-tile" data-open-metric="readiness" style="display: flex; flex-direction: column; justify-content: space-between; gap: 10px;">
            <div style="display: flex; align-items: center; justify-content: space-between;">
              <span style="font-size: 13px; font-weight: 700;">Readiness</span>
              <span style="font-size: 11px; color: var(--m3-teal); font-weight: 700;">History ${S("chevron_right",13)}</span>
            </div>
            <div style="display: flex; align-items: center; gap: 10px;">
              ${_e(i.readiness,"var(--m3-teal)","var(--m3-teal-track)")}
              <div>
                <div style="font-size: 12px; font-weight: 700;">${p}</div>
                <div class="tabular" style="font-size: 11px; color: var(--m3-ink-2);">Open: ${Math.round(i.readiness_open)} pts</div>
              </div>
            </div>
            <div class="tabular" style="font-size: 11px; color: var(--m3-ink-2);">
              HRV ${Math.round(i.hrv)} ms • RHR ${Math.round(i.rhr)} bpm
            </div>
          </div>

          <div class="m3-pair-r clickable-tile" data-open-metric="sleep" style="display: flex; flex-direction: column; justify-content: space-between; gap: 10px;">
            <div style="display: flex; align-items: center; justify-content: space-between;">
              <span style="font-size: 13px; font-weight: 700;">Sleep</span>
              <span style="font-size: 11px; color: var(--m3-blue); font-weight: 700;">History ${S("chevron_right",13)}</span>
            </div>
            <div style="display: flex; align-items: center; gap: 10px;">
              ${_e(i.sleep_score,"var(--m3-blue)","var(--m3-blue-track)")}
              <div>
                <div class="tabular" style="font-size: 13px; font-weight: 800;">${le(i.sleep_text)}</div>
                <div style="font-size: 11px; color: var(--m3-ink-2);">${f}</div>
              </div>
            </div>
            <div class="tabular" style="font-size: 11px; color: var(--m3-ink-2);">
              Open Sleep: ${Math.round(i.sleep_open)} • Eff ${Math.round(e.sleep?.efficiency_pct||92)}%
            </div>
          </div>
        </div>
      </div>

      <!-- Beat 2: Steps Capsule Chart + Cardio Load / RHR 2-Up Pair -->
      <div class="m3-split-12">
        <div class="span-7 m3-card" style="padding: 15px 16px; display: flex; flex-direction: column; gap: 10px;">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
            <div>
              <div style="font-size: 13px; font-weight: 700;">Steps &amp; Hourly Cadence</div>
              <div class="tabular" style="font-size: 11px; color: var(--m3-ink-2);">
                ${t==="24h"?"24h distribution across today":"Last 7 days vs 10,000 goal"}
              </div>
            </div>
            <div class="m3-seg">
              <button type="button" id="btn-step-24h" data-step-mode="24h" data-on="${t==="24h"?"true":"false"}">24h</button>
              <button type="button" id="btn-step-7d" data-step-mode="7d" data-on="${t==="7d"?"true":"false"}">7d</button>
            </div>
          </div>
          <div style="width: 100%; height: 122px;">
            <canvas id="stepsCapsuleCanvas" style="width: 100%; height: 100%;"></canvas>
          </div>
        </div>

        <div class="span-5 m3-pair">
          <div class="m3-pair-l clickable-tile" data-open-metric="vo2" style="display: flex; flex-direction: column; justify-content: space-between; gap: 8px;">
            <div style="display: flex; align-items: center; justify-content: space-between;">
              <span style="font-size: 13px; font-weight: 700;">Cardio Load</span>
              <span style="font-size: 11px; color: var(--m3-amber); font-weight: 700;">TRIMP</span>
            </div>
            <div>
              <div class="tabular" style="font-size: 24px; font-weight: 800;">${Math.round(i.cardio_load)}</div>
              <div style="font-size: 11px; color: var(--m3-ink-2);">Target sweet spot: 360–460</div>
            </div>
            <div style="height: 8px; border-radius: 999px; background: var(--m3-amber-track); overflow: hidden;">
              <div style="height: 100%; width: ${Math.min(100,Math.round(i.cardio_load/520*100))}%; background: var(--m3-amber); border-radius: 999px;"></div>
            </div>
          </div>

          <div class="m3-pair-r clickable-tile" data-open-metric="rhr" style="display: flex; flex-direction: column; justify-content: space-between; gap: 8px;">
            <div style="display: flex; align-items: center; justify-content: space-between;">
              <span style="font-size: 13px; font-weight: 700;">Resting HR</span>
              <span style="font-size: 11px; color: var(--m3-coral); font-weight: 700;">History ${S("chevron_right",13)}</span>
            </div>
            <div style="display: flex; align-items: baseline; gap: 4px;">
              <span class="tabular" style="font-size: 24px; font-weight: 800;">${Math.round(i.rhr)}</span>
              <span style="font-size: 12px; color: var(--m3-ink-2); font-weight: 600;">bpm</span>
            </div>
            <div style="width: 100%; height: 36px;">
              <canvas id="rhrMiniWaveCanvas" style="width: 100%; height: 100%;"></canvas>
            </div>
          </div>
        </div>
      </div>

      <!-- Beat 3: Overnight Health Metrics Carousel -->
      <div class="m3-card" style="padding: 14px 16px; display: flex; flex-direction: column; gap: 10px;">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <strong style="font-size: 13px;">Overnight Health Vitals (Fitbit Air → Google Health)</strong>
          <span style="font-size: 11px; color: var(--m3-ink-2);">Tap any metric for history</span>
        </div>
        <div class="m3-carousel vitals-row">
          <div class="m3-carousel-item clickable-tile" data-open-metric="hrv" style="background: var(--m3-surface-dim); border-radius: 18px; padding: 11px 12px;">
            <div style="font-size: 11px; color: var(--m3-ink-2); font-weight: 600;">HRV (RMSSD)</div>
            <div class="tabular" style="font-size: 18px; font-weight: 800; margin-top: 2px;">${Math.round(i.hrv)} ms</div>
            <div style="font-size: 11px; color: var(--m3-teal); font-weight: 700;">In personal range</div>
          </div>
          <div class="m3-carousel-item clickable-tile" data-open-metric="rhr" style="background: var(--m3-surface-dim); border-radius: 18px; padding: 11px 12px;">
            <div style="font-size: 11px; color: var(--m3-ink-2); font-weight: 600;">Sleeping RHR</div>
            <div class="tabular" style="font-size: 18px; font-weight: 800; margin-top: 2px;">${Math.round(i.rhr)} bpm</div>
            <div style="font-size: 11px; color: var(--m3-teal); font-weight: 700;">Optimal dip</div>
          </div>
          <div class="m3-carousel-item" style="background: var(--m3-surface-dim); border-radius: 18px; padding: 11px 12px;">
            <div style="font-size: 11px; color: var(--m3-ink-2); font-weight: 600;">SpO2</div>
            <div class="tabular" style="font-size: 18px; font-weight: 800; margin-top: 2px;">${(i.spo2||98).toFixed(0)}%</div>
            <div style="font-size: 11px; color: var(--m3-ink-2);">96–99% baseline</div>
          </div>
          <div class="m3-carousel-item" style="background: var(--m3-surface-dim); border-radius: 18px; padding: 11px 12px;">
            <div style="font-size: 11px; color: var(--m3-ink-2); font-weight: 600;">Breathing Rate</div>
            <div class="tabular" style="font-size: 18px; font-weight: 800; margin-top: 2px;">14.2 brpm</div>
            <div style="font-size: 11px; color: var(--m3-ink-2);">Steady</div>
          </div>
          <div class="m3-carousel-item clickable-tile" data-open-metric="vo2" style="background: var(--m3-surface-dim); border-radius: 18px; padding: 11px 12px;">
            <div style="font-size: 11px; color: var(--m3-ink-2); font-weight: 600;">Cardio Fitness</div>
            <div class="tabular" style="font-size: 18px; font-weight: 800; margin-top: 2px;">${(i.vo2||49.4).toFixed(1)}</div>
            <div style="font-size: 11px; color: var(--m3-amber); font-weight: 700;">mL/kg/min</div>
          </div>
        </div>
      </div>

      <!-- Beat 4: Recent Garmin .FIT Run + Strength Session Seam Stack AND Weight EWMA + Body Comp -->
      <div class="m3-split-12">
        <div class="span-7 m3-seam">
          <div class="m3-seam-top clickable-tile" data-switch-tab="fitness" style="padding: 14px 16px; display: flex; align-items: center; justify-content: space-between; gap: 10px;">
            <div>
              <div style="font-size: 11px; font-weight: 800; color: var(--m3-amber);">LATEST GARMIN .FIT RUN</div>
              <div style="font-size: 14px; font-weight: 800; margin-top: 1px;">
                ${le(u?.title||"Garmin Aerobic Run (.FIT)")}
              </div>
              <div class="tabular" style="font-size: 12px; color: var(--m3-ink-2); margin-top: 2px;">
                ${u?`${(u.distance_m/1609.344).toFixed(2)} mi • Avg HR ${u.avg_hr} bpm • VDOT ${u.vdot_open.toFixed(1)} • TRIMP ${Math.round(u.trimp)}`:"Upload or generate a .FIT run in Fitness tab"}
              </div>
            </div>
            <span class="m3-pill">Splits ${S("chevron_right",13)}</span>
          </div>

          <div class="m3-seam-bot clickable-tile" data-switch-tab="lift" style="padding: 14px 16px; display: flex; align-items: center; justify-content: space-between; gap: 10px;">
            <div>
              <div style="font-size: 11px; font-weight: 800; color: var(--m3-teal);">LATEST STRENGTH SESSION</div>
              <div style="font-size: 14px; font-weight: 800; margin-top: 1px;">
                ${le(l?.title||"Push / Chest & Triceps")}
              </div>
              <div class="tabular" style="font-size: 12px; color: var(--m3-ink-2); margin-top: 2px;">
                ${l?`${l.local_date} • ${l.sets?.length||0} working sets (${le(l.source)})`:"Tap + Lift to log sets in 1 tap"}
              </div>
            </div>
            <span class="m3-btn-tonal">+ Lift</span>
          </div>
        </div>

        <div class="span-5 m3-pair">
          <div class="m3-pair-l" style="display: flex; flex-direction: column; justify-content: space-between; gap: 8px;">
            <div class="clickable-tile" data-open-metric="weight" style="display: flex; align-items: center; justify-content: space-between;">
              <span style="font-size: 13px; font-weight: 700;">Weight (EWMA)</span>
              <span style="font-size: 11px; color: var(--m3-teal); font-weight: 700;">History ${S("chevron_right",13)}</span>
            </div>
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px;">
              <div>
                <div class="tabular" style="font-size: 22px; font-weight: 800;">
                  ${n?n.ewma_weight_lb.toFixed(1):"171.4"} <span style="font-size: 12px; font-weight: 600;">lb</span>
                </div>
                <div class="tabular" style="font-size: 11px; color: var(--m3-ink-2);">
                  Scale: ${n?n.weight_lb.toFixed(1):"171.6"} lb (${n&&n.delta_vs_peak<=0?"":"+"}${n?n.delta_vs_peak.toFixed(1):"-8.4"} vs peak)
                </div>
              </div>
              ${n?.sparkline?.length?fe(n.sparkline,"var(--m3-teal)",62,24):""}
            </div>
            <form id="form-quick-weight" style="display: flex; gap: 5px; margin-top: 2px;">
              <input
                id="input-quick-weight"
                type="number"
                step="0.1"
                placeholder="${n?n.weight_lb.toFixed(1):"171.5"} lb"
                class="m3-input tabular"
                style="padding: 6px 9px; font-size: 12px;"
                aria-label="Quick log weight in pounds"
              />
              <button id="btn-quick-weight-save" type="submit" class="m3-btn-fill" style="padding: 6px 11px;">Log</button>
            </form>
          </div>

          <div class="m3-pair-r clickable-tile" data-open-metric="body_fat" style="display: flex; flex-direction: column; justify-content: space-between; gap: 8px;">
            <div style="display: flex; align-items: center; justify-content: space-between;">
              <span style="font-size: 13px; font-weight: 700;">Body Comp</span>
              <span style="font-size: 11px; color: var(--m3-teal); font-weight: 700;">History ${S("chevron_right",13)}</span>
            </div>
            <div>
              <div class="tabular" style="font-size: 22px; font-weight: 800;">
                ${n?.body_fat_pct?n.body_fat_pct.toFixed(1):"13.6"}%
              </div>
              <div style="font-size: 11px; color: var(--m3-ink-2);">Body Fat</div>
            </div>
            <div class="tabular" style="font-size: 11px; color: var(--m3-teal); font-weight: 700;">
              Lean Mass: ${n?.lean_mass_lb?n.lean_mass_lb.toFixed(1):"148.1"} lb
            </div>
          </div>
        </div>
      </div>
    </div>
  `}function le(e){return String(e||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function _t(e,t,i){const r=e.overview;if(!r)return Ie(e,i);const o=r.pillars.filter(x=>x.enabled),u=o.filter(x=>x.role==="focus"),l=o.filter(x=>x.role!=="focus"),n=r.pillars.length-o.length,p=r.preferences?.feature_flags,f=!!p?.tool_wearable_intraday,s=!!(p?.pillar_cardio||p?.pillar_sleep||p?.pillar_weight||p?.pillar_body_fat||p?.pillar_flexibility||p?.pillar_screen_time),h=u.map(x=>x.label).join(" + ")||"Pick 1–2 Focus Pillars";return`
    <div id="view-overview" style="display: flex; flex-direction: column; gap: 14px;">
      <!-- Beat 1: Calm Active Phase Banner -->
      <section class="m3-hero" style="padding: 18px 20px; display: flex; flex-direction: column; gap: 12px;">
        <div style="display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 12px;">
          <div style="display: flex; flex-direction: column; gap: 4px; max-width: 640px;">
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
              <span style="font-size: 11px; font-weight: 800; letter-spacing: 0.05em; color: var(--m3-on-teal); opacity: 0.82;">
                ACTIVE PHASE • SINCE ${B(r.phase.start_date)}
              </span>
              <span class="tabular" style="font-size: 11px; font-weight: 800; padding: 2px 9px; border-radius: 999px; background: var(--m3-hero-pill); color: var(--m3-on-teal);">
                ${r.on_track_count} / ${r.enabled_count} on track
              </span>
            </div>
            <h2 style="margin: 0; font-size: 21px; font-weight: 800; letter-spacing: -0.02em; color: var(--m3-on-teal);">
              ${B(r.phase.name)}
            </h2>
            <div style="font-size: 13px; color: var(--m3-on-teal); opacity: 0.88;">
              Focusing on <strong>${B(h)}</strong>${l.length>0?` while holding <strong>${B(l.map(x=>x.label).join(", "))}</strong> at baseline.`:"."}
            </div>
          </div>

          <div style="display: flex; align-items: center; gap: 7px; flex-wrap: wrap;">
            ${s?`<button type="button" id="btn-hero-checkin" class="m3-btn-fill" style="padding: 8px 15px;">
                     + Check-In
                   </button>`:""}
            <button
              type="button"
              id="btn-hero-lift"
              data-switch-tab="lift"
              class="${s?"m3-pill":"m3-btn-fill"}"
              style="${s?"background: var(--m3-hero-pill); color: var(--m3-on-teal);":"padding: 8px 15px;"}"
            >
              + Log Lift
            </button>
            <button type="button" id="btn-hero-customize" class="m3-pill" style="background: var(--m3-hero-pill); color: var(--m3-on-teal);">
              ${S("settings",14)} Settings
            </button>
          </div>
        </div>
      </section>

      <!-- Beat 2: Active Focus Pillars (1-2 Large Glass-Box Cards) -->
      ${u.length>0?`
          <section style="display: flex; flex-direction: column; gap: 8px;">
            <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px;">
              <span style="font-size: 11px; font-weight: 800; letter-spacing: 0.05em; color: var(--m3-teal);">
                PRIMARY FOCUS (${u.length}) — MEANINGFUL PROGRESSION
              </span>
              <span style="font-size: 11px; color: var(--m3-ink-2);">
                Computed live from raw logs • tap "Under the Hood" for exact math
              </span>
            </div>
            <div class="pillar-grid-focus" style="${u.length===1?"grid-template-columns: minmax(0, 1fr);":""}">
              ${u.map(x=>Ce(x,!!t[x.key],!0)).join("")}
            </div>
          </section>
        `:""}

      <!-- Beat 3: Maintenance Baseline Guardrails -->
      ${l.length>0?`
          <section style="display: flex; flex-direction: column; gap: 8px;">
            <div style="display: flex; align-items: center; justify-content: space-between; padding: 0 4px;">
              <span style="font-size: 11px; font-weight: 800; letter-spacing: 0.05em; color: var(--m3-ink-2);">
                MAINTENANCE BASELINE (${l.length}) — HOLD ABOVE FLOOR
              </span>
              <span style="font-size: 11px; color: var(--m3-ink-2);">
                Alerts only if drifting below guardrail
              </span>
            </div>
            <div class="pillar-grid-maint">
              ${l.map(x=>Ce(x,!!t[x.key],!1)).join("")}
            </div>
          </section>
        `:""}

      <!-- Calm Feature-Flag Expand Footer -->
      <div class="m3-card" style="padding: 12px 16px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px;">
        <div style="color: var(--m3-ink-2);">
          Showing <strong>${o.length} of ${r.pillars.length}</strong> life pillars
          ${n>0?` • ${n} feature-flagged off to keep your view calm`:" • All pillars active"}
        </div>
        <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
          <button type="button" id="btn-footer-customize" class="m3-btn-tonal" style="padding: 5px 11px;">
            ${S("settings",14)} Manage Pillars
          </button>
        </div>
      </div>

      ${f?`
          <div style="margin-top: 6px; display: flex; flex-direction: column; gap: 8px;">
            <div style="font-size: 11px; font-weight: 800; letter-spacing: 0.05em; color: var(--m3-ink-2); padding: 0 4px;">
              DAILY WEARABLE INTRADAY (FEATURE-FLAGGED)
            </div>
            ${Ie(e,i)}
          </div>
        `:""}
    </div>
  `}function Ce(e,t,i){const r=`var(${e.color_token||"--m3-teal"})`,o=$t(e.color_token),u=St(e.status),l=e.score_model==="percentile"?"Percentile":"Optimum",n=e.has_data?Math.max(4,Math.min(100,Math.round(e.score))):0,p=Math.max(5,Math.min(98,Math.round(e.target_or_floor||75)));return`
    <article
      class="m3-card"
      data-pillar-card="${B(e.key)}"
      style="padding: ${i?"17px 18px":"15px 16px"}; display: flex; flex-direction: column; gap: 11px; border: 1.5px solid ${e.status==="slipping"?"var(--m3-coral)":i?"var(--m3-hairline)":"transparent"};"
    >
      <!-- Top Row: Name + Model Tag + Status Pill -->
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
        <div style="display: flex; align-items: center; gap: 7px;">
          <strong style="font-size: ${i?"16px":"15px"}; letter-spacing: -0.01em;">${B(e.label)}</strong>
          <span
            style="font-size: 10.5px; font-weight: 700; padding: 2px 7px; border-radius: 999px; background: var(--m3-surface-dim); color: var(--m3-ink-2);"
            title="${B(e.score_model_note)}"
          >${l}</span>
        </div>

        <span class="tabular" style="font-size: 11px; font-weight: 800; padding: 3px 9px; border-radius: 999px; ${u}">
          ${B(e.status_label)}
        </span>
      </div>

      <!-- Core Stat Row: 0-100 Gauge + Primary Raw Metric Right Beside It -->
      <div style="display: flex; align-items: center; gap: 14px;">
        <div style="flex-shrink: 0;">
          ${_e(e.has_data?e.score:0,r,o)}
        </div>

        <div style="min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 3px;">
          <div class="tabular" style="font-size: ${i?"16px":"14.5px"}; font-weight: 800; line-height: 1.25; color: var(--m3-ink);">
            ${B(e.primary_raw)}
          </div>
          ${e.secondary_raw?`<div class="tabular" style="font-size: 12px; color: var(--m3-ink-2);">${B(e.secondary_raw)}</div>`:""}
          <div class="tabular" style="font-size: 11.5px; font-weight: 700; color: ${e.delta_30d>0?"var(--m3-teal)":e.delta_30d<0?"var(--m3-coral)":"var(--m3-ink-2)"};">
            ${B(e.delta_text)}
          </div>
        </div>
      </div>

      <!-- Objective Target / Maintenance Floor Guardrail Bar -->
      <div style="display: flex; flex-direction: column; gap: 4px;">
        <div style="display: flex; justify-content: space-between; font-size: 11px; color: var(--m3-ink-2);" class="tabular">
          <span>${e.has_data?`${Math.round(e.score)} / 100`:"No data"}</span>
          <span>${i?`Phase Target: ${Math.round(e.target_or_floor)}`:`Maintenance Floor: ${Math.round(e.target_or_floor)}`}</span>
        </div>
        <div style="position: relative; height: 7px; border-radius: 999px; background: var(--m3-surface-dim); overflow: visible;">
          <div style="width: ${n}%; height: 100%; border-radius: 999px; background: ${r}; transition: width 220ms ease;"></div>
          <div
            title="${i?"Phase Target":"Maintenance Floor"}: ${Math.round(e.target_or_floor)}"
            style="position: absolute; top: -2px; left: ${p}%; width: 2.5px; height: 11px; border-radius: 2px; background: var(--m3-ink); opacity: 0.55;"
          ></div>
        </div>
      </div>

      <!-- Seamless Actions: Under the Hood + History Chart -->
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-top: 2px;">
        <button
          type="button"
          class="m3-pill"
          data-toggle-hood="${B(e.key)}"
          style="padding: 5px 11px; font-size: 11.5px;"
        >
          ${t?`Hide Breakdown ${S("chevron_up",14)}`:`Details ${S("chevron_down",14)}`}
        </button>

        <button
          type="button"
          class="m3-btn-tonal"
          data-open-metric="${B(e.metric_key)}"
          style="padding: 5px 11px; font-size: 11.5px;"
        >
          History ${S("chevron_right",14)}
        </button>
      </div>

      <!-- Expandable Glass-Box Breakdown -->
      ${t?`
          <div style="border-top: 1px solid var(--m3-hairline); padding-top: 10px; display: flex; flex-direction: column; gap: 7px;">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 11px; color: var(--m3-ink-2); flex-wrap: wrap;">
              <span>${B(e.score_model_note)}</span>
              <code style="font-size: 10.5px; background: var(--m3-surface-dim); padding: 1px 6px; border-radius: 6px;">${B(e.formula_version)}</code>
            </div>

            ${e.breakdown&&e.breakdown.length>0?e.breakdown.map(f=>`
                  <div
                    class="${f.metric_key?"clickable-tile":""}"
                    ${f.metric_key?`data-open-metric="${B(f.metric_key)}"`:""}
                    style="background: var(--m3-surface-dim); border-radius: 14px; padding: 8px 11px; display: flex; align-items: center; justify-content: space-between; gap: 10px;"
                  >
                    <div style="min-width: 0;">
                      <div style="font-size: 12px; font-weight: 700;">
                        ${B(f.label)}
                        ${f.weight_pct>0?`<span style="font-size: 10.5px; color: var(--m3-ink-2); font-weight: 600;"> (${f.weight_pct}%)</span>`:""}
                      </div>
                      ${f.note?`<div style="font-size: 11px; color: var(--m3-ink-2); margin-top: 1px;">${B(f.note)}</div>`:""}
                    </div>
                    <div style="text-align: right; flex-shrink: 0;">
                      <div class="tabular" style="font-size: 12.5px; font-weight: 800;">${B(f.raw_value)}</div>
                      ${f.max_points>0?`<div class="tabular" style="font-size: 10.5px; color: var(--m3-teal); font-weight: 700;">${f.points} / ${f.max_points} pts</div>`:'<div style="font-size: 10.5px; color: var(--m3-ink-2);">Context</div>'}
                    </div>
                  </div>
                `).join(""):'<div style="font-size: 12px; color: var(--m3-ink-2);">Log an entry via <strong>+ Check-In</strong> to populate this formula.</div>'}
          </div>
        `:""}
    </article>
  `}function $t(e){switch(e){case"--m3-blue":return"var(--m3-blue-track)";case"--m3-amber":return"var(--m3-amber-track)";case"--m3-coral":return"var(--m3-coral-track)";default:return"var(--m3-teal-track)"}}function St(e){switch(e){case"focus_improving":case"improving":case"holding":return"background: var(--m3-teal-tint); color: var(--m3-on-teal);";case"focus_steady":return"background: var(--m3-amber-tint); color: var(--m3-on-amber);";case"slipping":return"background: hsla(12, 82%, 56%, 0.16); color: var(--m3-coral);";default:return"background: var(--m3-surface-dim); color: var(--m3-ink-2);"}}function B(e){return String(e||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Et(e){const t=e.sleep||{local_date:e.selected_date,efficiency_pct:92,deep_min:98,rem_min:108,light_min:248,awake_min:28,nadir_hr_bpm:47,nadir_time:"03:40 AM",bedtime_label:"11:08 PM – 6:52 AM",sleep_score_open:88},r=(e.week_strip[e.selected_index]||e.week_strip[e.week_strip.length-1])?.sleep_score||t.sleep_score_open||88,o=(t.deep_min||96)+(t.rem_min||106)+(t.light_min||245),u=(t.deep_min||96)+(t.rem_min||106),l=Math.round(u/Math.max(1,o)*100),n=p=>`${Math.floor(p/60)}h ${String(p%60).padStart(2,"0")}m`;return`
    <div id="view-sleep" style="display: flex; flex-direction: column; gap: 12px;">
      <!-- Sleep Hero + Stages Donut -->
      <section class="m3-seam">
        <div class="m3-seam-top clickable-tile" data-open-metric="sleep" style="padding: 18px 20px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px;">
          <div style="display: flex; flex-direction: column; gap: 6px;">
            <span style="font-size: 11px; font-weight: 800; color: var(--m3-blue); letter-spacing: 0.04em;">
              SLEEP ARCHITECTURE • ${be(t.bedtime_label||"11:10 PM – 6:55 AM")}
            </span>
            <div style="display: flex; align-items: baseline; gap: 10px;">
              <span class="tabular" style="font-size: 32px; font-weight: 800; letter-spacing: -0.02em;">${n(o)}</span>
              <span class="badge-trend tabular" style="background: var(--m3-blue-tint); color: var(--m3-on-blue);">Score ${Math.round(r)}</span>
            </div>
            <div class="tabular" style="font-size: 12px; color: var(--m3-ink-2);">
              Restorative (Deep + REM): <strong>${n(u)} (${l}%)</strong> • Open Score: ${Math.round(t.sleep_score_open||87)}
            </div>
          </div>

          ${Xe(t.deep_min||96,t.rem_min||106,t.light_min||245,t.awake_min||26,t.efficiency_pct||92)}
        </div>

        <div class="m3-seam-bot" style="padding: 14px 16px; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px;">
          <div style="background: var(--m3-surface-dim); border-radius: 16px; padding: 10px;">
            <div style="font-size: 11px; color: var(--m3-blue); font-weight: 800; display: inline-flex; align-items: center; gap: 5px;"><span style="width: 7px; height: 7px; border-radius: 999px; background: currentColor;"></span>Deep</div>
            <div class="tabular" style="font-size: 15px; font-weight: 800; margin-top: 2px;">${n(t.deep_min||96)}</div>
          </div>
          <div style="background: var(--m3-surface-dim); border-radius: 16px; padding: 10px;">
            <div style="font-size: 11px; color: var(--m3-teal); font-weight: 800; display: inline-flex; align-items: center; gap: 5px;"><span style="width: 7px; height: 7px; border-radius: 999px; background: currentColor;"></span>REM</div>
            <div class="tabular" style="font-size: 15px; font-weight: 800; margin-top: 2px;">${n(t.rem_min||106)}</div>
          </div>
          <div style="background: var(--m3-surface-dim); border-radius: 16px; padding: 10px;">
            <div style="font-size: 11px; color: var(--m3-amber); font-weight: 800; display: inline-flex; align-items: center; gap: 5px;"><span style="width: 7px; height: 7px; border-radius: 999px; background: currentColor;"></span>Light</div>
            <div class="tabular" style="font-size: 15px; font-weight: 800; margin-top: 2px;">${n(t.light_min||245)}</div>
          </div>
          <div style="background: var(--m3-surface-dim); border-radius: 16px; padding: 10px;">
            <div style="font-size: 11px; color: var(--m3-coral); font-weight: 800; display: inline-flex; align-items: center; gap: 5px;"><span style="width: 7px; height: 7px; border-radius: 999px; background: currentColor;"></span>Awake</div>
            <div class="tabular" style="font-size: 15px; font-weight: 800; margin-top: 2px;">${t.awake_min||26}m</div>
          </div>
        </div>
      </section>

      <!-- Bedtime Consistency | Sleeping HR Dip Pair -->
      <div class="m3-pair">
        <div class="m3-pair-l" style="display: flex; flex-direction: column; gap: 6px;">
          <span style="font-size: 13px; font-weight: 700;">Bedtime Window</span>
          <div class="tabular" style="font-size: 18px; font-weight: 800;">${be(t.bedtime_label||"11:08 PM – 6:52 AM")}</div>
          <div style="font-size: 11px; color: var(--m3-teal); font-weight: 700;">Within ±22 min of 14d median</div>
        </div>
        <div class="m3-pair-r clickable-tile" data-open-metric="rhr" style="display: flex; flex-direction: column; gap: 6px;">
          <span style="font-size: 13px; font-weight: 700;">Sleeping HR Nadir</span>
          <div class="tabular" style="font-size: 18px; font-weight: 800;">
            ${Math.round(t.nadir_hr_bpm||47)} bpm <span style="font-size: 12px; font-weight: 600; color: var(--m3-ink-2);">@ ${be(t.nadir_time||"03:40 AM")}</span>
          </div>
          <div style="font-size: 11px; color: var(--m3-ink-2);">Hammock recovery curve</div>
        </div>
      </div>

      <!-- 14-Day Sleep Duration Capsule Chart -->
      <div class="m3-card" style="padding: 15px 16px; display: flex; flex-direction: column; gap: 8px;">
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <strong style="font-size: 13px;">14-Day Sleep Duration vs 7.75h Target</strong>
          <span class="tabular" style="font-size: 11px; color: var(--m3-ink-2);">Dashed line = 7.75h target</span>
        </div>
        <div style="width: 100%; height: 126px;">
          <canvas id="sleep14dCanvas" style="width: 100%; height: 100%;"></canvas>
        </div>
      </div>
    </div>
  `}function be(e){return String(e||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}const zt={today:"pillar:strength",fitness:"lift:bench-press",sleep:"pillar:sleep",health:"lab:apob",lift:"lift:bench-press"};function Mt(){const t=(document.getElementById("m3-app")?.getAttribute("data-forced-viewport")||"").toLowerCase();if(t==="mobile"||t==="desktop")return{viewport:t,forced:t};const i=new URLSearchParams(window.location.search).get("viewport")?.toLowerCase();return i==="mobile"||i==="desktop"?{viewport:i,forced:i}:{viewport:window.innerWidth<760?"mobile":"desktop",forced:null}}const Ne=Mt(),a={theme:localStorage.getItem("autofit_theme")||"light",viewport:Ne.viewport,activeTab:"today",selectedDate:"",stepMode:"24h",liftQuery:"",liftPeriod:"all",calDrawerOpen:!1,syncDrawerOpen:!1,checkinDrawerOpen:!1,checkinShowAll:!1,customizeDrawerOpen:!1,expandedPillars:{},explorerOpen:!1,activeMetric:"pillar:strength",activeHorizon:"all",bootstrap:null,trend:null,toastMessage:null,lift:{browseMode:"schedule",selectedDate:ue(),selectedDayId:null,expandedMusclePools:{},searchQuery:"",selectedCategory:"all",scheduleEditorOpen:!1,scheduleDraftName:"",scheduleDraftTarget:3,scheduleDraftRhythm:{},scheduleDraftDays:[],createFormOpen:!1,createDraftName:"",calcOpen:!1,sessionReviewOpen:!1,expandedSlug:null,weightOverrides:{},setsOverrides:{},repsOverrides:{},equipKeyOverrides:{},calcTargetSlug:null,calcEquipKey:"olympic_45",calcPlatesPerSide:[45,10,2.5],restEndAt:Number(sessionStorage.getItem("autofit_rest_end_at")||"0"),simulateOffline:!1,queuedOfflineCount:0}};let we=null,Z=null;function w(e){a.toastMessage=e,k(),we&&window.clearTimeout(we),we=window.setTimeout(()=>{a.toastMessage=null;const t=document.getElementById("m3-toast-banner");t&&t.remove()},3400)}function ge(){if(Z&&(window.clearInterval(Z),Z=null),!a.lift.restEndAt||a.lift.restEndAt<=Date.now()){a.lift.restEndAt=0,sessionStorage.removeItem("autofit_rest_end_at");return}Z=window.setInterval(()=>{const e=Re(a.lift);if(e<=0){a.lift.restEndAt=0,sessionStorage.removeItem("autofit_rest_end_at"),Z&&window.clearInterval(Z),Z=null,w("Rest complete — ready for next set!");return}const t=document.getElementById("rest-timer-clock");t&&(t.innerHTML=`${S("timer",14)} ${Math.floor(e/60)}:${String(e%60).padStart(2,"0")}`)},500)}function Ae(e){a.lift.restEndAt=Date.now()+e*1e3,sessionStorage.setItem("autofit_rest_end_at",String(a.lift.restEndAt)),ge(),k()}function Lt(e){if(!a.lift.restEndAt)return;const t=a.lift.restEndAt+e*1e3;if(t<=Date.now()){Ke();return}a.lift.restEndAt=t,sessionStorage.setItem("autofit_rest_end_at",String(a.lift.restEndAt)),ge(),k()}function Ke(){a.lift.restEndAt=0,sessionStorage.removeItem("autofit_rest_end_at"),ge(),k()}async function L(e){try{const t=e||(a.activeTab==="lift"?a.lift.selectedDate:a.selectedDate||void 0),i=await C.getBootstrap(t);a.bootstrap=i,a.selectedDate=i.selected_date,i.today_date&&!a.lift.selectedDate&&(a.lift.selectedDate=i.today_date);const r=await re();a.lift.queuedOfflineCount=r.length,await Y(a.activeMetric,a.activeHorizon,!1),ge(),k()}catch(t){w(`Offline / cached mode: ${t.message}`),k()}}async function Y(e,t,i=!0){a.activeMetric=e,a.activeHorizon=t;try{a.trend=await C.getTrend(e,t)}catch{}i&&k()}function k(){const e=document.getElementById("m3-app");if(!e)return;e.setAttribute("data-mode",a.theme),e.setAttribute("data-viewport",a.viewport);const t=a.bootstrap;if(!t){e.innerHTML=`
      <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 12px;">
        <div style="width: 44px; height: 44px; border-radius: 14px; background: var(--m3-teal); color: var(--m3-canvas); display: flex; align-items: center; justify-content: center;">${S("spark",22,2.2)}</div>
        <strong style="font-size: 15px;">Loading Autofit…</strong>
      </div>
    `;return}const i=t.week_strip[t.selected_index]||t.week_strip[t.week_strip.length-1],r=t.integrations?.google_health,o=t.overview?.preferences?.feature_flags||{pillar_cardio:!1,pillar_sleep:!1,pillar_weight:!1,pillar_body_fat:!1,pillar_flexibility:!1,pillar_screen_time:!1,view_health_labs:!1,tool_ols_calibration:!1,tool_wearable_intraday:!1},u=o.pillar_cardio||o.pillar_sleep||o.pillar_weight||o.pillar_body_fat||o.pillar_flexibility||o.pillar_screen_time;a.activeTab==="health"&&!o.view_health_labs&&(a.activeTab="today"),a.activeTab==="sleep"&&!o.pillar_sleep&&(a.activeTab="today"),!u&&a.checkinDrawerOpen&&(a.checkinDrawerOpen=!1);const l=o.pillar_cardio?"Fitness":"Lifts",n={today:"Overview",fitness:o.pillar_cardio?"Fitness & Lifts":"Lifts & Progression",sleep:"Sleep & Recovery",health:"Clinical Health",lift:"Lift Logger"},p=(t.week_strip||[]).map((h,x)=>{const c=x===t.selected_index;return`
        <button
          type="button"
          id="cal-day-${h.date}"
          class="cal-btn"
          data-select-date="${h.date}"
          data-sel="${c?"true":"false"}"
        >
          <span style="font-size: 11px; color: var(--m3-ink-2);">${h.day_letter}</span>
          ${Je(h.steps/1e4,h.day_num,c)}
        </button>
      `}).join("");let f="";switch(a.activeTab){case"today":f=_t(t,a.expandedPillars,a.stepMode);break;case"fitness":f=gt(t,a.liftQuery,a.liftPeriod);break;case"sleep":f=Et(t);break;case"health":f=xt(t);break;case"lift":f=bt(t,a.lift);break}const s=a.activeTab==="sleep"||a.activeTab==="today"&&o.tool_wearable_intraday;e.innerHTML=`
    <div class="app-shell">
      <!-- Desktop Left Navigation Rail (Feature-Flagged) -->
      <aside id="m3-rail" aria-label="Primary Navigation">
        <div style="display: flex; flex-direction: column; align-items: center; gap: 18px; width: 100%;">
          <button
            type="button"
            id="rail-fab-lift"
            data-switch-tab="lift"
            data-active="${a.activeTab==="lift"?"true":"false"}"
            style="width: 56px; height: 56px; border-radius: 18px; background: var(--m3-teal); color: var(--m3-canvas); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; font-size: 12px; font-weight: 700;"
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
            <span>Lift</span>
          </button>

          <nav style="display: flex; flex-direction: column; gap: 14px; width: 100%;">
            ${pe("today","Overview",'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>')}
            ${pe("fitness",l,'<path d="M3 17l5-5 4 4 8-9"/><path d="M16 7h4v4"/>')}
            ${o.pillar_sleep?pe("sleep","Sleep",'<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'):""}
            ${o.view_health_labs?pe("health","Health",'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>'):""}
          </nav>
        </div>

        <div style="display: flex; flex-direction: column; align-items: center; gap: 6px;">
          <button type="button" data-action="open-customize" class="rail-util-btn" title="Settings &amp; Pillars" aria-label="Settings">${S("settings",19)}</button>
          <button type="button" data-action="open-sync" class="rail-util-btn" title="Sync &amp; Export" aria-label="Sync and Export" style="position: relative;">
            ${S("sync",18)}${r?.status==="expiring_soon"?'<span style="position: absolute; top: 6px; right: 6px; width: 6px; height: 6px; border-radius: 999px; background: var(--m3-amber);"></span>':""}
          </button>
          <button type="button" data-action="toggle-theme" class="rail-util-btn" title="${a.theme==="light"?"Switch to Dark Theme":"Switch to Light Theme"}" aria-label="Toggle Theme">${S(a.theme==="light"?"dark_mode":"light_mode",18)}</button>
        </div>
      </aside>

      <!-- Main Content Stage -->
      <main class="main-stage">
        <div class="stage-inner">
          <!-- Calm Context Bar -->
          <div style="display: flex; flex-direction: column; gap: 10px;">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
              <div style="display: flex; align-items: center; gap: 10px;">
                <h1 id="top-view-title" style="margin: 0; font-size: 19px; font-weight: 800; letter-spacing: -0.02em;">
                  ${n[a.activeTab]}
                </h1>
                ${o.tool_wearable_intraday?`<button
                         type="button"
                         id="btn-device-pill"
                         data-toggle-sync="true"
                         style="background: var(--m3-surface); padding: 5px 10px 5px 8px; border-radius: 9999px; display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; font-weight: 600;"
                       >
                         <span style="width: 7px; height: 7px; border-radius: 9999px; background: var(--m3-teal);"></span>
                         <span>Fitbit Air</span>
                         <span class="tabular" style="color: var(--m3-ink-2); font-weight: 500;">${i?.battery_pct||92}%</span>
                       </button>`:""}
              </div>

              <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                ${u?`<button
                         type="button"
                         id="btn-open-checkin"
                         class="m3-pill"
                         style="background: var(--m3-surface); padding: 6px 11px;"
                       >
                         ${a.checkinDrawerOpen?"Close Check-In":"+ Check-In"}
                       </button>`:""}
                <button
                  type="button"
                  id="btn-toggle-explorer"
                  class="m3-btn-tonal"
                  style="padding: 6px 11px;"
                >
                  ${a.explorerOpen?"Hide Chart":"Trends"}
                </button>
                ${o.tool_ols_calibration?`<button
                         type="button"
                         id="btn-tune-scores"
                         class="m3-pill"
                         style="background: var(--m3-surface); padding: 6px 11px;"
                       >Tune</button>`:""}
                <button
                  type="button"
                  data-action="open-customize"
                  class="m3-pill mobile-only-ctrl"
                  style="background: var(--m3-surface); padding: 7px 9px;"
                  title="Settings"
                  aria-label="Settings"
                >${S("settings",16)}</button>
                <button
                  type="button"
                  data-action="open-sync"
                  class="m3-pill mobile-only-ctrl"
                  style="background: var(--m3-surface); padding: 7px 9px;"
                  title="Sync &amp; Export"
                  aria-label="Sync and Export"
                >${S("sync",16)}</button>
                <button
                  type="button"
                  data-action="toggle-theme"
                  class="m3-pill mobile-only-ctrl"
                  style="background: var(--m3-surface); padding: 7px 9px;"
                  title="Toggle Theme"
                  aria-label="Toggle Theme"
                >${S(a.theme==="light"?"dark_mode":"light_mode",16)}</button>
              </div>
            </div>

            ${s?`<div id="week-strip" style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 3px;">
                     ${p}
                   </div>`:""}
          </div>

          ${ot(t,a.checkinDrawerOpen,a.checkinShowAll)}
          ${pt(t,a.customizeDrawerOpen)}
          ${ct(t,a.calDrawerOpen&&o.tool_ols_calibration)}
          ${ut(t,a.syncDrawerOpen,a.lift.simulateOffline,a.lift.queuedOfflineCount)}

          ${a.explorerOpen?et(a.trend,t.metric_catalog||[],a.activeHorizon,a.activeTab!=="fitness"):""}

          ${f}
        </div>
      </main>

      <!-- Mobile Sticky Frosted Pill Dock + Squircle + Lift FAB (Feature-Flagged) -->
      <div id="m3-floating-dock" role="navigation" aria-label="Mobile Navigation">
        <div class="dock-pill">
          ${ce("today","Overview")}
          ${ce("fitness",l)}
          ${o.pillar_sleep?ce("sleep","Sleep"):""}
          ${o.view_health_labs?ce("health","Health"):""}
        </div>
        <button
          type="button"
          id="dock-fab-lift"
          data-switch-tab="lift"
          data-active="${a.activeTab==="lift"?"true":"false"}"
          class="dock-fab"
          aria-label="Log Lift"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
          <span style="font-size: 10px;">Lift</span>
        </button>
      </div>
    </div>

    ${a.toastMessage?`<div id="m3-toast-banner" class="m3-toast" role="status">${It(a.toastMessage)}</div>`:""}
  `,We(t),Tt(e,t)}function pe(e,t,i){return`
    <button type="button" id="rail-nav-${e}" data-switch-tab="${e}" data-active="${a.activeTab===e?"true":"false"}" class="rail-btn">
      <span class="rail-pill">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1">${i}</svg>
      </span>
      <span>${t}</span>
    </button>
  `}function ce(e,t){return`
    <button type="button" id="dock-nav-${e}" data-switch-tab="${e}" data-active="${a.activeTab===e?"true":"false"}" class="dock-tab">
      <span>${t}</span>
    </button>
  `}function We(e){if(a.explorerOpen&&a.trend&&tt(document.getElementById("longTermCanvas"),document.getElementById("trend-scrub-readout"),a.trend),a.activeTab==="today"){const t=document.getElementById("stepsCapsuleCanvas");if(a.stepMode==="24h"){const i=e.intraday?.hourly_steps||new Array(24).fill(0),r=i.map((o,u)=>u===0?"12a":u===6?"6a":u===12?"12p":u===18?"6p":u===23?"11p":"");ve(t,i,r,"--m3-teal")}else{const i=(e.week_strip||[]).map(o=>o.steps),r=(e.week_strip||[]).map(o=>o.day_letter);ve(t,i,r,"--m3-teal",1e4)}Ue(document.getElementById("rhrMiniWaveCanvas"),e.intraday?.intraday_hr||[56,54,53,52,51,52,50],"--m3-coral")}if(a.activeTab==="sleep"){const t=e.intraday?.sleep_14d||[];ve(document.getElementById("sleep14dCanvas"),t.map(i=>i.hours),t.map(i=>i.label),"--m3-blue",7.75)}}function Tt(e,t){e.querySelectorAll('[data-action="toggle-theme"]').forEach(l=>{l.addEventListener("click",()=>{a.theme=a.theme==="light"?"dark":"light",localStorage.setItem("autofit_theme",a.theme),k()})}),e.querySelectorAll("[data-switch-tab]").forEach(l=>{l.addEventListener("click",n=>{n.preventDefault(),n.stopPropagation();const p=l.getAttribute("data-switch-tab");p&&(a.activeTab=p,a.calDrawerOpen=!1,a.syncDrawerOpen=!1,a.checkinDrawerOpen=!1,a.customizeDrawerOpen=!1,a.explorerOpen=p==="fitness",p==="fitness"&&!a.activeMetric.startsWith("lift:")&&a.activeMetric!=="vo2"?Y("lift:bench-press",a.activeHorizon,!0):p==="lift"?L(a.lift.selectedDate):k(),window.scrollTo({top:0,behavior:"instant"}))})});const i=()=>{a.checkinDrawerOpen=!a.checkinDrawerOpen,a.checkinDrawerOpen&&(a.customizeDrawerOpen=!1,a.syncDrawerOpen=!1,a.calDrawerOpen=!1),k()},r=()=>{a.customizeDrawerOpen=!a.customizeDrawerOpen,a.customizeDrawerOpen&&(a.checkinDrawerOpen=!1,a.syncDrawerOpen=!1,a.calDrawerOpen=!1),k()};document.getElementById("btn-open-checkin")?.addEventListener("click",i),document.getElementById("btn-hero-checkin")?.addEventListener("click",i),document.getElementById("btn-close-checkin")?.addEventListener("click",()=>{a.checkinDrawerOpen=!1,k()}),document.getElementById("btn-toggle-all-checkin")?.addEventListener("click",()=>{a.checkinShowAll=!a.checkinShowAll,k()}),e.querySelectorAll('[data-action="open-customize"]').forEach(l=>{l.addEventListener("click",r)}),document.getElementById("btn-hero-customize")?.addEventListener("click",r),document.getElementById("btn-footer-customize")?.addEventListener("click",r),document.getElementById("btn-close-customize")?.addEventListener("click",()=>{a.customizeDrawerOpen=!1,k()}),document.getElementById("btn-tune-scores")?.addEventListener("click",()=>{a.calDrawerOpen=!a.calDrawerOpen,k()}),document.getElementById("btn-close-cal")?.addEventListener("click",()=>{a.calDrawerOpen=!1,k()});const o=()=>{a.syncDrawerOpen=!a.syncDrawerOpen,a.syncDrawerOpen&&(a.checkinDrawerOpen=!1,a.customizeDrawerOpen=!1),k()};e.querySelectorAll('[data-action="open-sync"]').forEach(l=>{l.addEventListener("click",o)}),document.getElementById("btn-device-pill")?.addEventListener("click",o),document.getElementById("btn-close-sync")?.addEventListener("click",()=>{a.syncDrawerOpen=!1,k()}),document.getElementById("btn-toggle-explorer")?.addEventListener("click",()=>{const l=!a.explorerOpen;if(a.explorerOpen=l,l){const n=zt[a.activeTab]||"pillar:strength";if(a.activeTab!=="fitness"&&a.activeMetric!==n){Y(n,a.activeHorizon,!0);return}}k()}),document.getElementById("btn-close-explorer")?.addEventListener("click",()=>{a.explorerOpen=!1,k()}),e.querySelectorAll("[data-toggle-hood]").forEach(l=>{l.addEventListener("click",n=>{n.stopPropagation();const p=l.getAttribute("data-toggle-hood")||"";p&&(a.expandedPillars[p]=!a.expandedPillars[p],k())})}),e.querySelectorAll("[data-toggle-flag]").forEach(l=>{l.addEventListener("click",async()=>{const n=l.getAttribute("data-toggle-flag"),p=t.overview?.preferences;if(!n||!p)return;const f={...p,feature_flags:{...p.feature_flags,[n]:!p.feature_flags[n]}};try{await C.updatePreferences(f),await L(a.selectedDate)}catch(s){w(`Flag update failed: ${s.message}`)}})}),e.querySelectorAll("[data-toggle-focus]").forEach(l=>{l.addEventListener("click",async()=>{const n=l.getAttribute("data-toggle-focus")||"",p=t.overview?.phase;if(!n||!p)return;const f=[...p.focus_pillars||[]],s=f.indexOf(n);if(s>=0){if(f.length===1){w("Keep at least 1 Focus pillar in your active phase.");return}f.splice(s,1)}else f.length>=2&&f.shift(),f.push(n);try{await C.updateActivePhase({...p,focus_pillars:f}),await L(a.selectedDate)}catch(h){w(`Phase update failed: ${h.message}`)}})}),document.getElementById("form-phase-editor")?.addEventListener("submit",async l=>{l.preventDefault();const n=t.overview?.phase;if(!n)return;const p=document.getElementById("in-phase-name")?.value.trim()||n.name,f=document.getElementById("in-phase-start")?.value||n.start_date,s=parseFloat(document.getElementById("in-phase-floor")?.value||"75"),h={...n.floors||{}};["strength","cardio","sleep","weight","body_fat","flexibility","screen_time"].forEach(x=>{h[x]=Number.isFinite(s)?s:75});try{await C.updateActivePhase({...n,name:p,start_date:f,floors:h}),w(`Updated phase "${p}"!`),await L(a.selectedDate)}catch(x){w(`Phase save failed: ${x.message}`)}}),document.getElementById("form-formula-prefs")?.addEventListener("submit",async l=>{l.preventDefault();const n=t.overview?.preferences;if(!n)return;const p=document.getElementById("in-pref-sex")?.value||n.sex,f=parseInt(document.getElementById("in-pref-age")?.value||String(n.age),10),s=parseFloat(document.getElementById("in-pref-weight")?.value||String(n.weight_target_lb)),h=parseFloat(document.getElementById("in-pref-bflo")?.value||String(n.bf_opt_low)),x=parseFloat(document.getElementById("in-pref-bfhi")?.value||String(n.bf_opt_high)),c=parseInt(document.getElementById("in-pref-screen")?.value||String(n.screen_time_target_min),10),d=parseInt(document.getElementById("in-pref-mob")?.value||String(n.mobility_weekly_target_min),10);try{await C.updatePreferences({...n,sex:p,age:Number.isFinite(f)?f:n.age,weight_target_lb:Number.isFinite(s)?s:n.weight_target_lb,bf_opt_low:Number.isFinite(h)?h:n.bf_opt_low,bf_opt_high:Number.isFinite(x)?x:n.bf_opt_high,screen_time_target_min:Number.isFinite(c)?c:n.screen_time_target_min,mobility_weekly_target_min:Number.isFinite(d)?d:n.mobility_weekly_target_min}),w("Formulas updated — all scores recalculated on demand!"),await L(a.selectedDate)}catch(m){w(`Formula save failed: ${m.message}`)}}),document.getElementById("form-unified-checkin")?.addEventListener("submit",async l=>{l.preventDefault();const n=m=>{const g=document.getElementById(m)?.value?.trim()||"";if(!g)return 0;const y=parseFloat(g);return Number.isFinite(y)?y:0},p=m=>(document.getElementById(m)?.value?.trim()||"")!=="",f=document.getElementById("in-chk-date")?.value||a.selectedDate,s=n("in-chk-screen-h"),h=n("in-chk-screen-m"),x=p("in-chk-screen-h")||p("in-chk-screen-m")?Math.round(s*60+h):0,c=[];p("in-rom-ankle")&&c.push({test_slug:"ankle_ktw_cm",value_num:n("in-rom-ankle"),unit:"cm"}),p("in-rom-reach")&&c.push({test_slug:"sit_reach_in",value_num:n("in-rom-reach"),unit:"in"}),p("in-rom-shoulder")&&c.push({test_slug:"shoulder_flex_deg",value_num:n("in-rom-shoulder"),unit:"deg"}),p("in-rom-squat")&&c.push({test_slug:"deep_squat_score",value_num:n("in-rom-squat"),unit:"/5"});const d={local_date:f,weight_lb:n("in-chk-weight"),body_fat_pct:n("in-chk-bf"),waist_in:n("in-chk-waist"),screen_time_min:x,mobility_min:Math.round(n("in-chk-mob-min")),sleep_hours:n("in-chk-sleep-hrs"),sleep_efficiency_pct:n("in-chk-sleep-eff"),cardio_min:n("in-chk-cardio-min"),cardio_distance_mi:n("in-chk-cardio-mi"),cardio_avg_hr:Math.round(n("in-chk-cardio-hr")),mobility_tests:c};try{const m=await C.logCheckin(d);a.checkinDrawerOpen=!1;const g=m.logged?.length?m.logged.join(", "):"check-in";w(`Saved ${g} — scores updated!`),await L(f)}catch(m){w(`Check-in failed: ${m.message}`)}}),e.querySelectorAll("[data-select-date]").forEach(l=>{l.addEventListener("click",()=>{const n=l.getAttribute("data-select-date");n&&L(n)})}),e.querySelectorAll("[data-open-metric]").forEach(l=>{l.addEventListener("click",n=>{const p=n.target;if(p!==l&&(p.tagName==="INPUT"||p.tagName==="BUTTON"||p.closest("form")))return;const f=l.getAttribute("data-open-metric");f&&(a.explorerOpen=!0,Y(f,a.activeHorizon,!0).then(()=>{document.getElementById("trend-explorer-card")?.scrollIntoView({behavior:"smooth",block:"nearest"})}))})}),e.querySelectorAll("[data-metric-chip]").forEach(l=>{l.addEventListener("click",()=>{const n=l.getAttribute("data-metric-chip");n&&Y(n,a.activeHorizon,!0)})}),e.querySelectorAll("[data-hz-btn]").forEach(l=>{l.addEventListener("click",()=>{const n=l.getAttribute("data-hz-btn");n&&Y(a.activeMetric,n,!0)})}),e.querySelectorAll("[data-step-mode]").forEach(l=>{l.addEventListener("click",()=>{a.stepMode=l.getAttribute("data-step-mode")||"24h",k()})}),document.getElementById("form-quick-weight")?.addEventListener("submit",async l=>{l.preventDefault();const n=document.getElementById("input-quick-weight"),p=parseFloat(n?.value||"");if(!p||p<60||p>500){w("Enter a valid body weight in lb");return}try{await C.logBody(p,t.body?.body_fat_pct,a.selectedDate),w(`Logged ${p.toFixed(1)} lb — EWMA & outbound ledger updated!`),await L(a.selectedDate)}catch(f){w(`Weight log failed: ${f.message}`)}}),document.getElementById("form-calibration")?.addEventListener("submit",async l=>{l.preventDefault();const n=parseFloat(document.getElementById("in-cal-r")?.value||"84"),p=parseFloat(document.getElementById("in-cal-s")?.value||"88"),f=parseFloat(document.getElementById("in-cal-c")?.value||"412");try{await C.saveCalibration(n,p,f,a.selectedDate),a.calDrawerOpen=!1,w("OLS Calibration curve updated!"),await L(a.selectedDate)}catch(s){w(`Calibration error: ${s.message}`)}}),document.getElementById("btn-toggle-offline-sim")?.addEventListener("click",()=>{a.lift.simulateOffline=!a.lift.simulateOffline,w(a.lift.simulateOffline?"Offline mode ON: sets will save locally and sync when online":"Back online: syncing queued workouts…"),a.lift.simulateOffline||me().then(async l=>{a.lift.queuedOfflineCount=l.remaining,l.flushed>0?(w(`Synced ${l.flushed} queued workout(s)`),await L(a.lift.selectedDate)):k()})}),document.getElementById("btn-flush-offline")?.addEventListener("click",async()=>{a.lift.simulateOffline=!1;const l=await me();a.lift.queuedOfflineCount=l.remaining,w(`Synced ${l.flushed} queued workout(s)`),await L(a.lift.selectedDate)}),document.getElementById("btn-trigger-sync")?.addEventListener("click",async()=>{try{await C.triggerSync(),w("Connector sync poll completed."),await L(a.selectedDate)}catch(l){w(`Sync note: ${l.message}`)}}),document.getElementById("form-xlsx-url")?.addEventListener("submit",async l=>{l.preventDefault();const n=document.getElementById("input-xlsx-url")?.value.trim();if(n)try{w("Importing Google Sheet (.xlsx)…");const p=await C.importXLSXUrl(n);w(`Imported ${p.summary.workouts_imported||""} workouts cleanly!`),await L()}catch(p){w(`.xlsx import failed: ${p.message}`)}}),document.getElementById("input-xlsx-file")?.addEventListener("change",async l=>{const n=l.target.files?.[0];if(n)try{w(`Parsing ${n.name}…`);const p=await C.importXLSXFile(n);w(`Backfilled ${p.summary.workouts_imported||""} workouts!`),await L()}catch(p){w(`Upload error: ${p.message}`)}}),e.querySelectorAll("[data-lift-period]").forEach(l=>{l.addEventListener("click",()=>{const n=l.getAttribute("data-lift-period");n&&(a.liftPeriod=n,k())})});const u=document.getElementById("input-filter-lifts");u&&u.addEventListener("input",()=>{a.liftQuery=u.value;const l=u.selectionStart||u.value.length;k();const n=document.getElementById("input-filter-lifts");n&&(n.focus(),n.setSelectionRange(l,l))}),document.getElementById("btn-sample-fit")?.addEventListener("click",async()=>{try{const l=await C.generateSampleFIT();w(`Decoded binary .FIT: ${l.activity.splits.length} mile splits • VDOT ${l.activity.vdot_open.toFixed(1)}`),await L(a.selectedDate)}catch(l){w(`.FIT decode error: ${l.message}`)}}),document.getElementById("input-fit-upload")?.addEventListener("change",async l=>{const n=l.target.files?.[0];if(n)try{const p=await C.importFITFile(n);w(`Imported ${n.name} • VDOT ${p.activity.vdot_open.toFixed(1)}`),await L(a.selectedDate)}catch(p){w(`.FIT upload failed: ${p.message}`)}}),document.getElementById("btn-load-sample-shlink")?.addEventListener("click",async()=>{try{const l=await C.getSampleSHLink(),n=document.getElementById("input-shlink-uri");n&&(n.value=l.shlink),w("Generated A256GCM encrypted shlink:/ — click Decrypt & Import!")}catch(l){w(`Sample shlink error: ${l.message}`)}}),document.getElementById("form-shlink-import")?.addEventListener("submit",async l=>{l.preventDefault();const n=document.getElementById("input-shlink-uri")?.value.trim();if(n)try{const p=await C.importMedical({shlink:n});w(`Decrypted JWE & imported ${p.observations_imported} FHIR R4 LOINC biomarkers!`),await L(a.selectedDate)}catch(p){w(`shlink:/ decrypt error: ${p.message}`)}}),document.getElementById("input-fhir-file")?.addEventListener("change",async l=>{const n=l.target.files?.[0];if(n)try{const p=await n.text(),f=await C.importMedical({fhir_json:JSON.parse(p)});w(`Imported ${f.observations_imported} FHIR R4 observations!`),await L(a.selectedDate)}catch(p){w(`FHIR JSON error: ${p.message}`)}}),document.getElementById("form-manual-lab")?.addEventListener("submit",async l=>{l.preventDefault();const n=document.getElementById("select-manual-biomarker")?.value,p=parseFloat(document.getElementById("input-manual-lab-val")?.value||"");if(!(!n||!p||p<=0))try{await C.importMedical({biomarker:n,value:p,local_date:a.selectedDate}),w(`Saved ${n}: ${p}`),await L(a.selectedDate)}catch(f){w(`Lab save error: ${f.message}`)}}),Ot(e,t)}function Dt(e){const t=e.program_overview?.program;t&&(a.lift.scheduleDraftName=t.name,a.lift.scheduleDraftTarget=t.weekly_lift_target||3,a.lift.scheduleDraftRhythm={...t.weekday_rhythm||{}},a.lift.scheduleDraftDays=(t.days||[]).map(i=>({id:i.id,name:i.name,categories:Ee(i)})))}function Ot(e,t){if(a.activeTab!=="lift")return;const i=t.program_overview,r=i?.program,o=r?.days||[],u=o.find(c=>c.id===a.lift.selectedDayId)||o.find(c=>c.id===i?.next_up_day_id)||o[0],l=qe(t),n=new Map;l.forEach(c=>n.set(c.slug,c));const p=async(c,d,m=!1)=>{const g=t.active_workout,y=a.lift.selectedDate||t.today_date||ue();if(c.length===0){g?.id&&(await C.deleteWorkout(g.id),a.lift.sessionReviewOpen=!1,w(d),await L(y));return}const $=c.map((A,O)=>({...A,set_index:O+1})),M=g?.id||lt(),T=g?.title||(a.lift.browseMode==="schedule"&&u?u.name:$[0]?.exercise_name||"Gym Session"),I=g?.program_day_id||(a.lift.browseMode==="schedule"&&u?u.id:""),D=await rt({id:M,local_date:y,program_day_id:I||void 0,status:"completed",title:T,sets:$},a.lift.simulateOffline);a.lift.queuedOfflineCount=D.queuedCount,m&&Ae(90),D.synced?(w(d),await L(y)):w(`Saved offline (${D.queuedCount} pending sync)`)};e.querySelectorAll("[data-pick-lift-date]").forEach(c=>{c.addEventListener("click",()=>{const d=c.getAttribute("data-pick-lift-date");d&&(a.lift.selectedDate=d,a.lift.sessionReviewOpen=!1,L(d))})}),document.getElementById("input-lift-date")?.addEventListener("change",c=>{const d=c.target.value;d&&(a.lift.selectedDate=d,a.lift.sessionReviewOpen=!1,L(d))}),document.getElementById("btn-reset-lift-today")?.addEventListener("click",()=>{const c=t.today_date||ue();a.lift.selectedDate=c,a.lift.sessionReviewOpen=!1,L(c)}),e.querySelectorAll("[data-lift-mode]").forEach(c=>{c.addEventListener("click",()=>{const d=c.getAttribute("data-lift-mode");d&&(a.lift.browseMode=d,k())})}),e.querySelectorAll("[data-select-program-day]").forEach(c=>{c.addEventListener("click",()=>{const d=c.getAttribute("data-select-program-day");d&&(a.lift.selectedDayId=d,k())})}),document.getElementById("btn-toggle-schedule-editor")?.addEventListener("click",()=>{a.lift.scheduleEditorOpen=!a.lift.scheduleEditorOpen,a.lift.scheduleEditorOpen&&(Dt(t),a.lift.createFormOpen=!1,a.lift.calcOpen=!1),k()}),e.querySelectorAll("[data-apply-preset]").forEach(c=>{c.addEventListener("click",async()=>{const d=c.getAttribute("data-apply-preset")||"";if(d)try{await C.saveProgram({preset_key:d}),a.lift.selectedDayId=null,a.lift.scheduleEditorOpen=!1,w("Switched schedule preset!"),await L(a.lift.selectedDate)}catch(m){w(`Preset switch failed: ${m.message}`)}})}),document.getElementById("in-prog-weekly-target")?.addEventListener("change",c=>{const d=parseInt(c.target.value,10);d>=1&&d<=7&&(a.lift.scheduleDraftTarget=d)}),e.querySelectorAll("[data-cycle-rhythm]").forEach(c=>{c.addEventListener("click",()=>{const d=c.getAttribute("data-cycle-rhythm")||"";if(!d)return;const m=a.lift.scheduleDraftRhythm[d]||"",g=m===""?"lift":m==="lift"?"active":"";g?a.lift.scheduleDraftRhythm[d]=g:delete a.lift.scheduleDraftRhythm[d],k()})}),e.querySelectorAll("[data-draft-day-name]").forEach(c=>{c.addEventListener("input",()=>{const d=parseInt(c.getAttribute("data-draft-day-name")||"-1",10);d>=0&&a.lift.scheduleDraftDays[d]&&(a.lift.scheduleDraftDays[d].name=c.value)})}),e.querySelectorAll("[data-toggle-day-cat]").forEach(c=>{c.addEventListener("click",()=>{const[d,m]=(c.getAttribute("data-toggle-day-cat")||"").split(":"),g=parseInt(d||"-1",10),y=a.lift.scheduleDraftDays[g];if(!y||!m)return;const $=y.categories.indexOf(m);$>=0?y.categories.splice($,1):y.categories.push(m),k()})}),document.getElementById("btn-add-draft-day")?.addEventListener("click",()=>{a.lift.scheduleDraftDays.push({id:`day-custom-${Date.now()}`,name:`Day ${a.lift.scheduleDraftDays.length+1}`,categories:["chest"]}),k()}),e.querySelectorAll("[data-remove-draft-day]").forEach(c=>{c.addEventListener("click",()=>{const d=parseInt(c.getAttribute("data-remove-draft-day")||"-1",10);d>=0&&a.lift.scheduleDraftDays.length>1&&(a.lift.scheduleDraftDays.splice(d,1),k())})}),document.getElementById("btn-save-schedule-draft")?.addEventListener("click",async()=>{const c=a.lift.scheduleDraftDays.map((d,m)=>({id:d.id,position:m+1,name:d.name.trim()||`Day ${m+1}`,target_muscles:ht(d.categories)}));try{await C.saveProgram({name:a.lift.scheduleDraftName||r?.name||"Custom Split",preset_key:"custom",weekly_lift_target:a.lift.scheduleDraftTarget,weekday_rhythm:a.lift.scheduleDraftRhythm,days:c}),a.lift.scheduleEditorOpen=!1,a.lift.selectedDayId=null,w("Schedule saved!"),await L(a.lift.selectedDate)}catch(d){w(`Save failed: ${d.message}`)}}),e.querySelectorAll("[data-lift-cat]").forEach(c=>{c.addEventListener("click",()=>{const d=c.getAttribute("data-lift-cat")||"all";a.lift.selectedCategory=d,a.lift.browseMode="muscle",k()})});const f=c=>{c.querySelectorAll("[data-toggle-muscle-pool]").forEach(d=>{d.addEventListener("click",()=>{const m=d.getAttribute("data-toggle-muscle-pool")||"";m&&(a.lift.expandedMusclePools[m]=!a.lift.expandedMusclePools[m],k())})}),c.querySelectorAll("[data-quick-create-ex]").forEach(d=>{d.addEventListener("click",()=>{a.lift.createDraftName=d.getAttribute("data-quick-create-ex")||"",a.lift.createFormOpen=!0,a.lift.calcOpen=!1,a.lift.scheduleEditorOpen=!1,k(),document.getElementById("in-new-ex-name")?.focus()})}),c.querySelectorAll("[data-open-metric]").forEach(d=>{d.addEventListener("click",m=>{m.stopPropagation();const g=d.getAttribute("data-open-metric");g&&(a.explorerOpen=!0,Y(g,a.activeHorizon,!0).then(()=>{document.getElementById("trend-explorer-card")?.scrollIntoView({behavior:"smooth",block:"nearest"})}))})}),c.querySelectorAll("[data-open-calc-slug]").forEach(d=>{d.addEventListener("click",()=>{const m=d.getAttribute("data-open-calc-slug");m&&(a.lift.calcTargetSlug=m),a.lift.calcOpen=!0,a.lift.createFormOpen=!1,a.lift.scheduleEditorOpen=!1,k(),document.getElementById("view-lift")?.scrollIntoView({behavior:"smooth",block:"start"})})}),c.querySelectorAll("[data-expand-slug]").forEach(d=>{d.addEventListener("click",()=>{const m=d.getAttribute("data-expand-slug");a.lift.expandedSlug=a.lift.expandedSlug===m?null:m,k()})}),c.querySelectorAll("[data-step-weight]").forEach(d=>{d.addEventListener("click",()=>{const[m,g]=(d.getAttribute("data-step-weight")||"").split(":"),y=n.get(m);if(!y)return;const $=$e(y,a.lift),M=a.lift.weightOverrides[m]??$.hist?.last_display_lb??y.last_display_lb;a.lift.weightOverrides[m]=Math.max(0,M+parseFloat(g||"0")),k()})}),c.querySelectorAll("[data-input-weight]").forEach(d=>{d.addEventListener("change",()=>{const m=d.getAttribute("data-input-weight")||"",g=parseFloat(d.value);m&&!Number.isNaN(g)&&g>=0&&(a.lift.weightOverrides[m]=g,k())})}),c.querySelectorAll("[data-input-sets]").forEach(d=>{d.addEventListener("change",()=>{const m=d.getAttribute("data-input-sets")||"",g=parseInt(d.value,10);m&&g>0&&g<=20&&(a.lift.setsOverrides[m]=g,k())})}),c.querySelectorAll("[data-input-reps]").forEach(d=>{d.addEventListener("change",()=>{const m=d.getAttribute("data-input-reps")||"",g=parseInt(d.value,10);m&&g>0&&(a.lift.repsOverrides[m]=g,k())})}),c.querySelectorAll("[data-select-equip]").forEach(d=>{d.addEventListener("change",()=>{const m=d.getAttribute("data-select-equip")||"",g=n.get(m);if(!g)return;const y=d.value;a.lift.equipKeyOverrides[m]=y;const $=g.equipment_history?.[y];$&&$.last_display_lb>0&&(a.lift.weightOverrides[m]=$.last_display_lb),k()})}),c.querySelectorAll("[data-log-lift]").forEach(d=>{d.addEventListener("click",async()=>{const m=d.getAttribute("data-log-lift")||"",g=n.get(m);if(!g)return;const y=$e(g,a.lift),$=a.lift.weightOverrides[m]??y.hist?.last_display_lb??g.last_display_lb,M=a.lift.setsOverrides[m]??(y.hist?.last_sets||g.target_sets),T=a.lift.repsOverrides[m]??(y.hist?.last_reps||g.target_reps),I=y.loadMode==="per_hand"||y.equipment==="dumbbell_pair",D=I?$*2:$,A=I?$:y.tare>0&&D>=y.tare?(D-y.tare)/2:D,O=[];for(let z=0;z<M;z++)O.push({exercise_id:g.exercise_id,exercise_slug:g.slug,exercise_name:g.name,set_index:z+1,equipment:y.equipment,tare_lb:y.tare,load_mode:y.loadMode,per_side_or_hand_lb:A,total_weight_lb:D,reps:T});const R=[...(t.active_workout?.sets||[]).filter(z=>(z.exercise_slug||z.exercise_id)!==g.slug&&z.exercise_id!==g.exercise_id),...O];await p(R,`Logged ${M}×${T} ${g.name} (${$} ${I?"lb/h":"lb"})`,!0)})}),c.querySelectorAll("[data-remove-logged-slug]").forEach(d=>{d.addEventListener("click",async()=>{const m=d.getAttribute("data-remove-logged-slug")||"",g=n.get(m),y=(t.active_workout?.sets||[]).filter($=>($.exercise_slug||$.exercise_id)!==m&&(!g||$.exercise_id!==g.exercise_id));await p(y,`Removed ${g?.name||m} from session`,!1)})})},s=document.getElementById("lift-results-stage");s&&f(s);const h=document.getElementById("lift-utility-bar");h&&f(h);const x=document.getElementById("input-lift-search");x&&x.addEventListener("input",()=>{a.lift.searchQuery=x.value;const c=document.getElementById("lift-results-stage");if(c){const d=a.lift.searchQuery.trim(),m=d.toLowerCase(),g=m?l.filter(y=>y.name.toLowerCase().includes(m)||y.primary_muscle.toLowerCase().includes(m)||y.equipment.toLowerCase().includes(m)):[];c.innerHTML=He(t,a.lift,l,u,ze(t.active_workout),i?.muscle_recency||{},g,d),f(c)}}),document.getElementById("btn-clear-lift-search")?.addEventListener("click",()=>{a.lift.searchQuery="",k(),document.getElementById("input-lift-search")?.focus()}),document.getElementById("btn-toggle-create-ex")?.addEventListener("click",()=>{a.lift.createFormOpen=!a.lift.createFormOpen,a.lift.createFormOpen&&(a.lift.createDraftName=a.lift.searchQuery.trim(),a.lift.calcOpen=!1,a.lift.scheduleEditorOpen=!1),k(),a.lift.createFormOpen&&document.getElementById("in-new-ex-name")?.focus()}),document.getElementById("form-create-exercise")?.addEventListener("submit",async c=>{c.preventDefault();const d=document.getElementById("in-new-ex-name")?.value.trim()||"",m=document.getElementById("in-new-ex-cat")?.value||"chest",g=document.getElementById("in-new-ex-equip")?.value||"machine",y=parseInt(document.getElementById("in-new-ex-sets")?.value||"4",10),$=parseInt(document.getElementById("in-new-ex-reps")?.value||"10",10);if(!d){w("Enter an exercise name");return}const M=Pe.find(T=>T.value===g);try{const T=await C.createExercise({name:d,primary_muscle:m,default_equipment:g,default_tare_lb:M?.tare||0,load_mode:M?.loadMode||"stack_total",default_sets:Number.isFinite(y)&&y>0?y:4,default_reps:Number.isFinite($)&&$>0?$:10});a.lift.createFormOpen=!1,a.lift.createDraftName="",a.lift.searchQuery=T.exercise.name,a.lift.expandedSlug=T.exercise.slug,w(`Added "${T.exercise.name}" — ready to log!`),await L(a.lift.selectedDate)}catch(T){w(`Could not create exercise: ${T.message}`)}}),document.getElementById("btn-toggle-plate-calc")?.addEventListener("click",()=>{a.lift.calcOpen=!a.lift.calcOpen,a.lift.calcOpen&&(a.lift.createFormOpen=!1,a.lift.scheduleEditorOpen=!1),k()}),document.getElementById("select-calc-target")?.addEventListener("change",c=>{a.lift.calcTargetSlug=c.target.value,k()}),e.querySelectorAll("[data-calc-equip]").forEach(c=>{c.addEventListener("click",()=>{const d=c.getAttribute("data-calc-equip")||"olympic_45";a.lift.calcEquipKey=d,d==="dumbbell_2x"&&(a.lift.calcPlatesPerSide=[45]),k()})}),e.querySelectorAll("[data-add-plate]").forEach(c=>{c.addEventListener("click",()=>{const d=parseFloat(c.getAttribute("data-add-plate")||"0");d>0&&(a.lift.calcPlatesPerSide=[...a.lift.calcPlatesPerSide,d],k())})}),document.getElementById("btn-clear-plates")?.addEventListener("click",()=>{a.lift.calcPlatesPerSide=[],k()}),document.getElementById("btn-apply-calc")?.addEventListener("click",()=>{const c=a.lift.calcTargetSlug&&n.get(a.lift.calcTargetSlug)||l[0];if(!c)return;const d=oe[a.lift.calcEquipKey]||oe.olympic_45,m=Be(a.lift.calcEquipKey,a.lift.calcPlatesPerSide);a.lift.weightOverrides[c.slug]=m.displayLb,a.lift.equipKeyOverrides[c.slug]=d.equipKey,a.lift.calcOpen=!1,w(`Applied ${m.formula} (${m.totalLb.toFixed(1)} lb) to ${c.name}`)}),e.querySelectorAll("[data-rest-sec]").forEach(c=>{c.addEventListener("click",()=>{const d=parseInt(c.getAttribute("data-rest-sec")||"90",10);Ae(d)})}),e.querySelectorAll("[data-rest-delta]").forEach(c=>{c.addEventListener("click",()=>{const d=parseInt(c.getAttribute("data-rest-delta")||"0",10);d&&Lt(d)})}),document.getElementById("btn-rest-cancel")?.addEventListener("click",Ke),document.getElementById("btn-toggle-session-review")?.addEventListener("click",()=>{a.lift.sessionReviewOpen=!a.lift.sessionReviewOpen,k()}),document.getElementById("btn-delete-active-workout")?.addEventListener("click",async()=>{t.active_workout?.id&&await p([],"Deleted session",!1)}),document.getElementById("btn-flush-offline-bar")?.addEventListener("click",async()=>{a.lift.simulateOffline=!1;const c=await me();a.lift.queuedOfflineCount=c.remaining,w(`Synced ${c.flushed} queued workout(s)`),await L(a.lift.selectedDate)})}function It(e){return String(e||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}"serviceWorker"in navigator&&window.addEventListener("load",()=>{navigator.serviceWorker.register("/sw.js").catch(()=>{})});window.addEventListener("online",()=>{a.lift.simulateOffline||me().then(async e=>{a.lift.queuedOfflineCount=e.remaining,e.flushed>0&&(w(`Synced ${e.flushed} queued workout(s)`),await L(a.selectedDate))})});let ke=null;window.addEventListener("resize",()=>{ke&&window.clearTimeout(ke),ke=window.setTimeout(()=>{if(!Ne.forced){const e=window.innerWidth<760?"mobile":"desktop";if(e!==a.viewport){a.viewport=e,k();return}}a.bootstrap&&We(a.bootstrap)},120)});L();
