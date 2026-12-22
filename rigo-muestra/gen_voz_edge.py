import asyncio, edge_tts, json, subprocess, os
lines=[
 ("A","es-ES-AlvaroNeural","Imagina que el cajero te devuelve el dinero... y te pide perdón."),
 ("B","es-MX-JorgeNeural","¿Perdón por qué, bro?"),
 ("A","es-ES-AlvaroNeural","Dice que anoche se gastó tu sueldo en apuestas."),
 ("B","es-MX-JorgeNeural","¿Un cajero apostando? ¿A qué?"),
 ("A","es-ES-AlvaroNeural","A que tú ibas a venir hoy. Y ha perdido."),
 ("B","es-MX-JorgeNeural","Vale, ¿y mi dinero?"),
 ("A","es-ES-AlvaroNeural","Te lo devuelve en billetes de cincuenta... falsos de mentira."),
 ("B","es-MX-JorgeNeural","Eso no vale nada, tío."),
 ("A","es-ES-AlvaroNeural","Ya, pero mira la nota: lo siento, campeón, la próxima acierto."),
 ("B","es-MX-JorgeNeural","Pues dile que apueste a que mañana vengo con mi abuelo."),
 ("A","es-ES-AlvaroNeural","¿Tu abuelo qué va a hacer, pegarle al cajero?"),
 ("B","es-MX-JorgeNeural","No. Mi abuelo le cobra el alquiler de la esquina desde mil novecientos ochenta."),
]
async def main():
 os.makedirs("voz",exist_ok=True); out=[]
 for i,(who,v,t) in enumerate(lines,1):
  p=f"voz/linea-{i:02d}.mp3"
  await edge_tts.Communicate(t,v,rate="+10%").save(p)
  d=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p]))
  out.append({"i":i,"who":who,"text":t,"dur":round(d,2)}); print(i,who,round(d,2),flush=True)
 json.dump(out,open("voz/lineas.json","w"),ensure_ascii=False,indent=1)
 print("TOTAL",round(sum(x["dur"] for x in out),2))
asyncio.run(main())
