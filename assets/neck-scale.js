// In this orthographic view one SVG unit = one millimetre, not a screen pixel.
// Neck width, chain path and vertical placement are illustrative. Body dimensions
// and the outline come from the same catalogue record as the printable STL.
window.neckScale=function(id,annotate=true){
  const fitting={dla:['fernarc',25.0235,1.76],estuary:['estuary',33.34045,1.67],neuralca:['silk',1.9,1.3]}[id];
  if(!fitting)return '';
  const [key,eye,drop]=fitting;
  const {drawing,spec:[w,h]}=window.atelier[key];
  const points=drawing.match(/[\d.]+,[\d.]+/g).map(p=>p.split(',').map(Number));
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const x=Math.min(...xs),y=Math.min(...ys);
  const sx=w/(Math.max(...xs)-x),sy=h/(Math.max(...ys)-y);
  const cy=144+drop;
  const gold=key==='silk'?'#a46049':'#a07438';
  const side=`<path d="M55 -1 C55 38 53 56 70 71 C91 88 132 86 173 111" stroke-width=".52"/>
    <path d="M25 -2 Q29 33 3 102 M7 113 Q12 105 42 102 T112 92" stroke-width=".4" opacity=".5"/>
    <path d="M55 41 Q55 81 ${eye} ${cy}" stroke="${gold}" stroke-width=".61"/>`;
  const dimension=(y,width,label)=>`<g transform="translate(0 ${y})">
    <path d="M${-width/2} -2v4m0 -2h${width}m0 -2v4" stroke="#77736a" stroke-width=".32"/>
    <text y="-3" fill="#3b3834" font-family="Arial,sans-serif" font-size="5.7" text-anchor="middle">${label}</text>
  </g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-136 0 272 340" width="1088" height="1360" role="img"
    aria-label="颈宽示例 110 毫米，主体宽 ${w.toFixed(2)} 毫米，高 ${h.toFixed(2)} 毫米">
    <rect x="-136" width="272" height="340" fill="#faf9f6"/>
    <g fill="none" stroke="#7c756c">${side}<g transform="scale(-1 1)">${side}</g>
      <path d="M-136 120 Q-88 188 0 265 Q88 188 136 120 M-136 135 Q-93 193 0 265 Q104 184 136 135" stroke-width=".45" opacity=".6"/>
    </g>
    <path transform="translate(${-w/2} 144) scale(${sx} ${sy}) translate(${-x} ${-y})" fill="${gold}" fill-rule="evenodd" d="${drawing}"/>
    ${annotate?dimension(27,110,'110 mm')+dimension(158+h,w,w.toFixed(2)+' mm')+`
    <g font-family="Arial,Microsoft YaHei,sans-serif" text-anchor="middle" fill="#494641">
      <text y="293" font-size="7">主体宽 ${w.toFixed(2)} × 高 ${h.toFixed(2)} mm</text>
      <text y="308" font-size="5.8">正面颈宽按 110 mm 示意，链长仅供参考</text>
    </g>`:''}
  </svg>`;
};
