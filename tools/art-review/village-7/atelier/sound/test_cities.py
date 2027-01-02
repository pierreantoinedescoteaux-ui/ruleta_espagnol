"""Exercise the offline city picker, identical stage anchors and live cue continuity."""
from io import BytesIO
from shutil import which

from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

from loops import package, work


def compare(p,width):
    # All six frames are browser composites at the same clock sample.
    for name,control,choices in [
        ('light','light',[('original','Naturel'),('soft','Voile léger'),('cast','Décor et scène voilés')]),
        ('depth','depth',[('original','Vue actuelle'),('bay','Baie épurée'),('quiet','Baie épurée · relief')])]:
        step=round((width-28)*.6)+53
        sheet=Image.new('RGB',(width,step*3+10),'#fff8ea')
        font=ImageFont.truetype('DejaVuSans-Bold.ttf',16)
        draw=ImageDraw.Draw(sheet)
        for i,(value,title) in enumerate(choices):
            p.select_option('#'+control,value)
            if i and control=='depth':
                p.wait_for_function('!!inBay()')
            assert p.evaluate('displayed.beat===18')
            assert p.evaluate('!!inDepth()')==(control=='depth' and i==2)
            if i<2:
                assert p.evaluate("stage.toDataURL()===samples.wood")
            if control=='depth' and i==2:
                assert p.evaluate('''()=>{
                  const pose=displayed
                  setLighting('cast')
                  const frame=canvas.toDataURL()
                  setLighting('original')
                  return pose===displayed && frame!==canvas.toDataURL()
                }''')
            if control=='light' and i==2:
                assert p.evaluate('stage.toDataURL()!==samples.wood')
            pic=Image.open(BytesIO(p.locator('canvas').screenshot()))
            draw.text((16,i*step+13),chr(65+i)+'   '+title,font=font,fill='#302338')
            sheet.paste(pic,(14,i*step+42))
        label='focus' if name=='light' else name
        sheet.save(work/f'Cartagena-{label}-{width}.png')
        p.select_option('#'+control,'original')
    assert p.evaluate("displayed.beat===18 && stage.toDataURL()===samples.wood")


def verify_phones(p, cities):
    # Sample exactly one full-ensemble pose in every location. Let the audio
    # clock run, but stop requesting new poses for this visual comparison.
    p.evaluate('cancelAnimationFrame(raf); paint(18)')
    assert p.evaluate('displayed.age===2')
    p.evaluate('window.samples={}')
    for width in (320,412):
        p.set_viewport_size(dict(width=width,height=840))
        sheet=Image.new('RGB',(width*2,round(width*.68)*((len(cities)+1)//2)),'#fff8ea')
        depth=Image.new('RGB',(width*2,round(width*.68)*2),'#fff8ea')
        for i,(key,city) in enumerate(cities.items()):
            p.select_option('#city',key)
            p.wait_for_function('id=>currentCity===id&&!loading',arg=key)
            assert p.evaluate("""floor=>{
              if(currentFloor!==floor||document.documentElement.scrollWidth>innerWidth)return false
              if(art.city.naturalWidth!==600||art.city.naturalHeight!==360)return false
              if(!Object.entries(floors[floor]).every(([k,src])=>art[k].src===src))return false
              if(art.city.src!==plates[currentCity]||displayed.beat!==18)return false
              const pose=stage.toDataURL()
              samples[floor]??=pose
              return samples[floor]===pose
            }""",city['floor']),key
            # Verify unfaded heads, instruments and clothing against the
            # original through all four band clips and both floor families.
            assert p.evaluate("""()=>{
              const pose=displayed, transport=active, source=stage.toDataURL()
              setLighting('cast')
              const softened=stage.toDataURL(), a=stageArt()
              if(source===softened || a.source!==art.deck)return false
              for(const key of ['band','keys','rest','raise']){
                const ref=document.createElement('canvas')
                ref.width=art[key].width
                ref.height=art[key].height
                const c=ref.getContext('2d',{willReadFrequently:true})
                c.drawImage(art[key],0,0)
                for(let y=0;y<ref.height;y+=148){
                  const x=c.getImageData(0,y,ref.width,96).data
                  const z=a[key].getContext('2d').getImageData(0,y,ref.width,96).data
                  for(let i=0;i<x.length;i++)if(x[i]!==z[i])return false
                }
              }
              setLighting('soft')
              const same=stage.toDataURL()===source
              setLighting('original')
              return same&&pose===displayed&&transport===active
            }"""),key
            snap=Image.open(BytesIO(p.locator('canvas').screenshot()))
            assert snap.width==width-28
            sheet.paste(snap,(i%2*width+14,i//2*round(width*.68)+10))
            if key=='cartagena':
                compare(p,width)
            if key in ('cartagena','medellin'):
                y=(key=='medellin')*round(width*.68)+10
                depth.paste(snap,(14,y))
                p.click('#plain')
                assert p.evaluate("""()=>{
                    if(!plain || displayed.beat!==18 || !running)return false
                    return canvas.toDataURL()===samples[currentFloor]
                }""")
                depth.paste(Image.open(BytesIO(p.locator('canvas').screenshot())),(width+14,y))
                p.click('#plain')
                assert p.evaluate("!plain && displayed.beat===18")
        depth.save(work/f'depth-{width}.png')
        sheet.save(work/f'cities-{width}.png')
    assert p.evaluate('new Set(Object.values(samples)).size===Object.keys(places.floors).length')
    p.click('#stop')


def verify_transport(p):
    p.evaluate("setHomeCity('cartagena')")
    p.click('nav button:nth-child(2)')
    p.select_option('#mode','45')
    p.click('#play')
    p.wait_for_function('running&&ctx.currentTime>=active.when')
    # Preserve a pending entrance. Its scheduled time may pass during decode.
    assert p.evaluate("""async()=>{
      const band=active, players=[...active.players], until=deadline, now=ctx.currentTime
      requestLevel(4)
      const cue=scheduled
      setPlainBackdrop(true)
      await setHomeCity('medellin')
      if(!plain || canvas.toDataURL()!==stage.toDataURL())return false
      setPlainBackdrop(false)
      return active===band&&players.every((s,i)=>active.players[i]===s)&&deadline===until&&
        ctx.currentTime>=now&&(scheduled===cue||level===4)&&currentFloor==='meadow'
    }""")
    p.wait_for_function('level===4')
    p.click('#win')
    assert p.evaluate("""async()=>{
      const result=ending, sources=[...audience], start=fullAt
      await setHomeCity('cali')
      return running&&result===ending&&result.win&&!result.compact&&currentFloor==='wood'&&
        fullAt===start&&sources.length===3&&sources.every((s,i)=>s===audience[i])
    }""")
    p.click('#stop')
    # With no duet the short dissolve holds its final frame after tick stops.
    p.select_option('#duet','off')
    p.click('#play')
    p.wait_for_function('running&&ctx.currentTime>=active.when')
    p.click('#miss')
    assert p.evaluate("""async()=>{
      const result=ending
      await setHomeCity('salento')
      return result===ending&&result.compact&&result.still&&currentFloor==='meadow'
    }""")
    p.wait_for_function('displayed.beat>=ending.hit')
    assert p.evaluate("""async()=>{
      const frame=displayed, result=ending, prior=canvas.toDataURL()
      await setHomeCity('bogota')
      return displayed===frame&&ending===result&&!result.win&&!audience.length&&
        canvas.toDataURL()!==prior&&currentFloor==='wood'
    }""")
    p.click('#stop')


def run():
    html=package(compact=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        p=browser.new_page(offline=True,viewport=dict(width=320,height=700))
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.evaluate("""()=>{
          const decode=HTMLImageElement.prototype.decode
          window.decodes=0
          HTMLImageElement.prototype.decode=function(){window.decodes++;return decode.call(this)}
        }""")
        p.set_content(html)
        p.wait_for_function('ready')
        cities=p.evaluate('places.cities')
        assert p.evaluate("""async()=>{
          if(currentCity!=='cartagena'||decodes!==10)return false
          await setHomeCity('bogota')
          await setHomeCity('bogota')
          if(decodes!==11)return false
          await Promise.all(['medellin','salento','leticia','cali'].map(setHomeCity))
          if(currentCity!=='cali'||decodes!==13)return false
          const src=plates.leticia
          plates.leticia='data:image/webp;base64,AA=='
          await setHomeCity('leticia')
          plates.leticia=src
          if(currentCity!=='cartagena'||picker.value!==currentCity)return false
          const strip=floors.meadow.band
          floors.meadow.band='data:image/webp;base64,AA=='
          await setHomeCity('medellin')
          floors.meadow.band=strip
          if(currentCity!=='medellin'||currentFloor!=='wood')return false
          await setHomeCity('unknown')
          return currentCity==='cartagena'&&!ctx
        }""")
        p.click('nav button:last-child')
        p.click('#play')
        p.wait_for_function('running')
        verify_phones(p,cities)
        verify_transport(p)
        assert not errors,errors
        browser.close()
    print('PASS ·',len(cities),'cities · two phones · atomic floors · fallback · cue · win · held miss')


if __name__=='__main__':
    run()
