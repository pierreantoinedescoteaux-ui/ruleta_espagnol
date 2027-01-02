// Review library. Width and depth are plan dimensions. Projection is a
// separate factor so a circular top can read in perspective or face-on.
function drawPlinth(canvas,{width,depth,roundness=70,surface='wood',projection=.30,seed=1}){
  if(![width,depth,roundness,projection,seed].every(Number.isFinite) ||
     width<1||depth<1||width>1024||depth>1024||projection<.1||projection>1||
     roundness<0||roundness>100||!['grass','wood'].includes(surface))throw RangeError('plinth')
  const green=surface==='grass',d=depth*projection
  const lip=Math.min(11,Math.max(4,d*.19)),height=d+lip+2
  const signature=JSON.stringify([width,d,roundness,surface,seed])
  if(canvas.dataset.geometry!==signature){
    canvas.width=Math.ceil(width*2)
    canvas.height=Math.ceil(height*2)
    const c=canvas.getContext('2d')
    c.scale(canvas.width/width,canvas.height/height)
    const oval=(y,scale,colors)=>{
      const e=.48+.52*roundness/100, signed=t=>Math.sign(t)*Math.abs(t)**e
      const paint=c.createLinearGradient(0,y,0,y+d)
      colors.forEach((color,i)=>paint.addColorStop(i/(colors.length-1),color))
      c.fillStyle=paint
      c.beginPath()
      for(let i=0;i<128;i++){
        const a=i*Math.PI/64
        const r=.971*scale*(1+(1-roundness/100)*(.017*Math.sin(a*5+seed)+.011*Math.sin(a*9)))
        c.lineTo(width/2+(width/2)*r*signed(Math.cos(a)),y+d/2+d/2*r*signed(Math.sin(a)))
      }
      c.closePath()
      c.fill()
    }
    oval(1+lip,.977,green?['#805e38','#674334']:['#a65236','#873622'])
    oval(1+lip*.70,.996,green?['#52863b','#29612e']:['#48bda1','#0b857d'])
    oval(1+lip*.36,1,green?['#9cce3d','#60a325']:['#ffdd73','#ef9037'])
    oval(1,.994,green?['#b6e44a','#8bcc38','#b7e64d']:['#ffdb91','#ffbf69','#ffda88'])
    oval(1.5,.951,green?['#95d538','#aadc42','#92cd36']:['#ffb968','#ffcd89','#ffbd71'])
    canvas.dataset.geometry=signature
  }
  return {width,height,centerFromBase:height-1-d/2}
}
