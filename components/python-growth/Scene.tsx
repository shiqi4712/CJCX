import { useEffect, useRef } from "react";

const items = (n: number) => Array.from({ length: n }, (_, i) => i);
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const gold = "#ffcf69";
const mint = "#72f5dc";

function Night({ p, finale }: { p: number; finale: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(2,0,0,2,0,0);
    ctx.clearRect(0,0,400,240);
    for (let i = 1; i < 70; i++) {
      ctx.fillStyle = "white";
      ctx.globalAlpha = .47 + .4 * Math.sin(i + p * 13);
      ctx.fillRect(i * 139 % 400, i * i * 13 % 189, i % 3 ? 1.3 : 2, 1.6);
    }
    if (!finale) return;
    for (let i = 0; i < 10; i++) {
      const age = clamp((p - i * .086) * 3);
      ctx.strokeStyle = [mint, gold, "#ff88bb"][i % 3];
      ctx.globalAlpha = 1 - age;
      ctx.lineWidth = 2;
      for (let j = 0; j < 22; j++) {
        const x = 45 + i * 137 % 320;
        const y = 45 + i * 41 % 80 + age * age * 28;
        const dx = Math.cos(j * Math.PI / 11) * 58 * Math.sqrt(age);
        const dy = Math.sin(j * Math.PI / 11) * 58 * Math.sqrt(age);
        ctx.beginPath();
        ctx.moveTo(x + dx * .72, y + dy * .72);
        ctx.lineTo(x + dx, y + dy);
        ctx.stroke();
      }
    }
  }, [p, finale]);
  return <canvas ref={ref} width="800" height="480" aria-hidden="true"/>;
}

function Waterwheel({p}: {p:number}) {
  const count = Math.min(12, Math.floor(p * 21) + 1);
  return <>
    <path fill="#314b90" d="M0 145L56 94 136 153 255 144 337 82 400 147V230H0Z"/>
    <path fill="#172d65" d="M0 132Q65 169 150 164T400 114V213H0Z"/>
    {[15,48,67,111,283,307,351,381].map((x,i)=><path key={x} transform={'translate('+x+' 198) scale(' + (.6+i%3*.26)+')'} fill="#10214f" d="M-4 0V-14H-24L-10 -37H-19L-6 -57H-13L0 -87 13 -57H6L19 -37H10L24 -14H4V0Z"/>)}
    <rect y="197" width="400" height="43" fill="#2265a3"/>
    {items(30).map(i=><rect key={i} x={(i*47+p*130)%440-40} y={201+i*13%39} width={10+i%7*5} height="2" rx="1" fill={i%3 ? "#5ac8fc" : mint} opacity=".62"/>)}
    <g transform={'translate(200 117) rotate('+Math.max(0,p-.53)*315+')'}>
      <circle r="76" fill="#142958" fillOpacity=".58" stroke="#698bdc" strokeWidth="7"/>
      <circle r="68" fill="none" stroke="#8ebaff" strokeWidth="2"/>
      {items(count).map(i=><g key={i} transform={'rotate('+i*30+')'}>
        <path d="M-3 0L-5 -83H5L3 0Z" fill={gold}/>
        <rect x="-15" y="-91" width="30" height="15" rx="4" fill="#e46f36" stroke="#fff0b8" strokeWidth="2"/>
        <rect x="-14" y="-90" width="28" height="6" rx="3" fill={gold}/>
        <circle cy="-69" r="3" fill="#fff7d6"/>
      </g>)}
      <circle r="18" fill="#fa963f" stroke={gold} strokeWidth="4"/>
    </g>
    <path d="M154 204L200 117 246 204" stroke="#f6c378" strokeWidth="10" fill="none" strokeLinejoin="round"/>
    <circle cx="200" cy="117" r="10" fill="#162651" stroke="#fff6bc" strokeWidth="4"/>
    <text x="54" y="37" fill={mint} fontSize="15">{count} × 30°</text>
  </>;
}

function Route({p}:{p:number}) {
  const stops = [[40,176],[145,71],[252,178],[360,70]];
  const t = Math.min(3,p*3.5);
  const i = Math.min(2,Math.floor(t));
  const pos = stops[i].map((v,k)=>v+(stops[i+1][k]-v)*(t-i));
  return <>
    <path d="M40 176L145 71 252 178 360 70" fill="none" stroke="#132148" strokeWidth="30" strokeLinejoin="round"/>
    <path d="M40 176L145 71 252 178 360 70" fill="none" stroke={gold} strokeDasharray="6 6" strokeWidth="2"/>
    {stops.map(([x,y],j)=><g key={x}><circle cx={x} cy={y} r="11" fill={j<=t?mint:"#8b9ed8"}/><text x={x} y={y+(j%2?-35:36)}>{'ABCD'[j]}</text></g>)}
    <g transform={'translate('+pos.join(' ')+')'}>
      <rect x="-20" y="-22" width="26" height="22" rx="4" fill={gold}/><path d="M6 -16H14L21 -7V0H6Z" fill="#fb824d"/>
      {[-11,12].map(x=><circle key={x} cx={x} r="5" stroke="white" strokeWidth="2" fill="#10183b"/>)}
    </g>
  </>;
}

export default function Scene({index,p}:{index:number;p:number}) {
  const steps = Math.min(11, Math.floor(p*13));
  const seconds = 65-Math.floor(p*6);
  return <div style={{position:"relative",aspectRatio:"5 / 3"}}>
    <Night p={p} finale={index===5}/>
    <svg viewBox="0 0 400 240" textAnchor="middle" fill="white" fontWeight="700" aria-hidden="true">
      <path d="M340 18a21 21 0 1 0 23 27a22 22 0 0 1 -23 -27" fill="#ffedb6"/>
      {index===0 && <Waterwheel p={p}/>}
      {index===1 && <>
        <g transform={'translate(104 '+(134+Math.sin(p*15)*4)+')'}>
          <path d="M0 -40V-64" stroke={mint} strokeWidth="4"/><circle cy="-64" r="7" fill={gold}/>
          <rect x="-57" y="-42" width="114" height="85" rx="31" fill="#d7eeff"/>
          <rect x="-46" y="-30" width="92" height="60" rx="23" fill="#102347"/>
          {[-20,20].map(x=><rect key={x} x={x-5} y="-14" width="10" height={p%0.5<.04?3:16} rx="5" fill={mint}/>)}
          <path d="M-9 10Q0 19 9 10" fill="none" stroke={mint} strokeWidth="3"/>
        </g>
        <rect x="226" y="62" width="132" height="44" rx="19" fill="#5270d6"/>
        <text x="292" y="90">{p<.5?"你好":"早上好"}</text>
        <rect x="176" y="126" width="176" height="50" rx="20" fill={mint}/>
        <text x="264" y="157" fill="#112747">{p<.15||p>=.5&&p<.65?"…":p<.5?"你好，朋友！":"请再说一次吧"}</text>
      </>}
      {index===2 && <>
        <g transform={'translate(200 120) rotate('+(-45*Math.min(p*13,11))+')'}>
          {items(8).map(i=><g key={i} transform={'rotate('+i*45+')'}>
            <path d="M0 0L-38 -92A100 100 0 0 1 38 -92Z" fill={i===3?"#e99044":i%2?"#407dd7":"#6054bd"} stroke="#ccedff" strokeWidth="2"/>
            <text y="-68" fontSize="20">{i}</text>
          </g>)}
        </g>
        <circle cx="200" cy="120" r="36" fill="#182451"/><text x="200" y="126">{steps} 步</text>
        <path d="M187 8H213L200 37Z" fill={gold}/>
      </>}
      {index===3 && <Route p={p}/>}
      {index===4 && <>
        {items(60).map(i=><circle key={i} cx={i*133%400} cy={(i*43+p*210)%240} r={1+i%3} opacity=".55"/>)}
        <text x="200" y="78" letterSpacing="5">冰雪节倒计时</text>
        <text x="200" y="155" fontSize="61" fill={mint} fontFamily="monospace">{seconds>=60?"01:0"+(seconds-60):"00:59"}</text>
      </>}
      {index===5 && <>
        <path d="M160 72H240Q240 142 206 144V162H229V174H171V162H194V144Q160 142 160 72Z" fill={gold}/>
        <path d="M164 84H140Q140 124 179 124M236 84H260Q260 124 221 124" stroke={gold} strokeWidth="7" fill="none"/>
        <text x="200" y="116" fontSize="26" fill="#ae5516">&lt;/&gt;</text>
        <text x="200" y="209">五个项目 · 一场作品展</text>
      </>}
    </svg>
  </div>;
}
