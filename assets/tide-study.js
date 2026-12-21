const drawTide=(()=>{
 const field=document.createElement('canvas');
 field.width=field.height=120;
 const g=field.getContext('2d'),img=g.createImageData(120,120);
 return (ctx,d)=>{
  const rgb=drawingColors.line.split(',').map(Number);
  for(let y=0;y<120;y++)for(let x=0;x<120;x++){
   const j=4*((119-y)*120+x);
   img.data[j]=rgb[0];img.data[j+1]=rgb[1];img.data[j+2]=rgb[2];img.data[j+3]=d.b[y*120+x]*690;
  }
  g.putImageData(img,0,0);
  ctx.save();ctx.imageSmoothingEnabled=true;ctx.drawImage(field,186,36,528,528);
  ctx.fillStyle=drawingColors.solid;ctx.font='bold 20px system-ui';ctx.textAlign='center';
  ctx.restore();
 };
})();

