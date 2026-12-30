import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Fallback from "./Scene";
import { bladeProgress, buildExhibit, dialSteps, routeProgress, secondsLeft } from "./model";
import s from "./show.module.css";
import { introEnd } from "./units";

function introPosition(index:number, p:number) {
  // Assemble the wheel first, then let it keep spinning as the camera pulls back.
  if (index === 0) return p < .39 ? p / .39 * .525 : .525 + (p - .39) / .61 * .475;
  const t = Math.min(1, p / .4);
  // Show one full revolution, then the three remaining steps.
  if (index === 2) return (t < .5 ? t * 16 : 8 + (t - .5) * 6) / (11 * 1.14);
  if (index === 4) return Math.max(0, Math.min(1, (t - .3) / .6));
  return t;
}

function lessonCue(index:number, position:number) {
  switch (index) {
    case 0: {
      const blades = Math.floor(bladeProgress(position));
      return [blades < 6 ? "数学 · 圆周等分" : "编程 · for 循环",
        blades < 6 ? "360° ÷ 12 = 30°" : "画一片，转 30°，重复 12 次", "叶片", blades + " / 12"];
    }
    case 1:
      return position <= .5
        ? ["编程 · 输入与输出", "听到「你好」就打招呼", "回答", "你好，朋友！"]
        : ["编程 · if 条件判断", "换成「早上好」，没匹配上", "回答", "请再说一次"];
    case 2: {
      const steps = Math.floor(dialSteps(position) + 1e-8);
      return [steps < 8 ? "数学 · 整圈与余数" : "编程 · 取余运算",
        steps < 8 ? "从 0 出发，走 8 格回到原点" : "11 % 8 = 3，再走 3 格", "已走", steps + " / 11 格"];
    }
    case 3: {
      const stop = Math.floor(routeProgress(position));
      return [stop < 2 ? "编程 · 创建列表" : "编程 · 遍历列表",
        stop < 2 ? "把四个站点按顺序存起来" : "依次读出站名，逐站送达", "已到达", "ABCD".slice(0,stop+1).split("").join(" → ")];
    }
    default:
      return [position < .35 ? "数学 · 时间换算" : "编程 · 字符串补零",
        position < .35 ? "65 秒 = 1 分 5 秒" : "不足两位，前面补 0", "剩余", secondsLeft(position) + " 秒"];
  }
}

export default function Exhibit({index,p,spotlight,onSkipIntro}:{index:number;p:number;spotlight?:boolean;onSkipIntro?:()=>void}) {
  const frame = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof buildExhibit>>(null);
  const [failed,setFailed] = useState(false);
  const drag = useRef<number | null>(null);
  useEffect(() => {
    const el = canvas.current;
    if(!el) return;
    const gl = el.getContext("webgl2",{alpha:true, antialias:true});
    if (!gl) { setFailed(true); return; }
    const model = buildExhibit(el,gl,index);
    scene.current = model;
    const lost = () => setFailed(true);
    el.addEventListener("webglcontextlost",lost);
    return () => {
      el.removeEventListener("webglcontextlost",lost);
      scene.current = null;
      model.dispose();
    };
  },[index]);
  const presenting = spotlight && p < introEnd && !failed;
  // Keep the same WebGL canvas while it moves from the top layer into the card.
  useLayoutEffect(()=>{
    const layer = intro.current;
    if (!presenting || !layer?.showPopover || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    layer.popover = "manual";
    layer.showPopover();
    return () => { layer.removeAttribute("popover"); };
  },[presenting]);
  useLayoutEffect(()=>{
    const layer = intro.current;
    if (!presenting || !layer?.showPopover || !frame.current) return;
    const rect = frame.current.getBoundingClientRect();
    const t = Math.max(0, (p - .42) / .10);
    const focus = 1 - t*t*(3-2*t);
    const scale = Math.min(1.68, innerWidth * 1.43 / rect.width, innerHeight * .55 / rect.height);
    const x = (innerWidth / 2 - rect.left - rect.width / 2) * focus;
    const y = (innerHeight / 2 - rect.top - rect.height / 2) * focus;
    layer.style.setProperty("--focus",String(focus));
    layer.style.setProperty("--pose",`translate(${rect.left+x}px,${rect.top+y}px) scale(${1+(scale-1)*focus})`);
    layer.style.setProperty("--size",rect.width+"px");
  },[presenting,p]);
  const position = spotlight ? introPosition(index,p) : p;
  const cue = presenting ? lessonCue(index,position) : null;
  useEffect(()=>{if(!failed) scene.current?.draw(position)},[position,failed,index]);
  if (failed) return <Fallback index={index} p={p}/>;
  return <div className={s.model} ref={frame}>
    <div ref={intro} className={s.focusLayer}>
    <canvas ref={canvas} aria-label="左右拖动旋转模型" onPointerDown={e=>{
      drag.current=e.clientX;
      e.currentTarget.setPointerCapture(e.pointerId);
    }} onPointerMove={e=>{
      if(drag.current===null) return;
      scene.current?.rotate((e.clientX-drag.current)*.012);
      drag.current=e.clientX;
    }} onLostPointerCapture={()=>{drag.current=null}}/>
      {cue && <>
        <div className={s.lesson}>
          <div key={cue[0]} className={s.reveal}>
            <b>{cue[0]}</b>
            <strong>{cue[1]}</strong>
          </div>
        </div>
        <div className={s.counter}>{cue[2]} <b>{cue[3]}</b></div>
        <button type="button" onClick={onSkipIntro}>跳过开场</button>
      </>}
    </div>
    <small>拖动旋转</small>
  </div>;
}
