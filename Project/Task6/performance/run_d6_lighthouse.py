"""Lighthouse D6 audit runner: baseline or before/after comparison."""
from __future__ import annotations
import argparse, json, shutil, subprocess, threading
from datetime import datetime, timezone
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas

HERE=Path(__file__).resolve().parent
PROJECT=HERE.parents[1]
SITE=PROJECT/"Task5"/"PeakFit_Frontend"
TARGETS=[
 {"id":"home-mobile","name":"Home","path":"/","device":"mobile","w":390,"h":844},
 {"id":"home-desktop","name":"Home","path":"/","device":"desktop","w":1440,"h":1000},
 {"id":"listing-mobile","name":"Product Listing","path":"/products.html","device":"mobile","w":390,"h":844},
 {"id":"details-mobile","name":"Product Details","path":"/product-details.html?id=dumbbells","device":"mobile","w":390,"h":844},
]
CATS=["performance","accessibility","best-practices","seo"]
METRICS=["first-contentful-paint","largest-contentful-paint","speed-index","total-blocking-time","cumulative-layout-shift","total-byte-weight"]

class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass

def start_server():
 server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(SITE)))
 threading.Thread(target=server.serve_forever,daemon=True).start()
 return server,f"http://127.0.0.1:{server.server_address[1]}"

def run_one(base,t,out):
 cmd=[shutil.which("lighthouse") or "lighthouse",base+t["path"],"--quiet","--output=json",f"--output-path={out/(t['id']+'.json')}","--chrome-flags=--headless=new --no-sandbox --disable-dev-shm-usage","--max-wait-for-load=45000"]
 if t["device"]=="desktop": cmd.append("--preset=desktop")
 subprocess.run(cmd,check=True,timeout=180,capture_output=True,text=True)
 raw=json.loads((out/(t["id"]+".json")).read_text(encoding="utf-8"))
 scores={k:round((raw.get("categories",{}).get(k,{}).get("score") or 0)*100,1) for k in CATS}
 audits=raw.get("audits",{})
 metrics={k:{"value":audits.get(k,{}).get("numericValue"),"display":audits.get(k,{}).get("displayValue")} for k in METRICS}
 return {"id":t["id"],"name":t["name"],"device":t["device"],"path":t["path"],"viewport":f"{t['w']}x{t['h']}","version":raw.get("lighthouseVersion"),"scores":scores,"metrics":metrics}

def capture(base,out):
 folder=out/"screenshots"; folder.mkdir(parents=True,exist_ok=True)
 with sync_playwright() as p:
  browser=p.chromium.launch(headless=True)
  for t in TARGETS:
   page=browser.new_page(viewport={"width":t["w"],"height":t["h"]},device_scale_factor=1)
   page.goto(base+t["path"],wait_until="networkidle",timeout=45000)
   page.wait_for_timeout(300)
   page.screenshot(path=str(folder/(t["id"]+".png")),full_page=True,animations="disabled")
   page.close()
  browser.close()

def fmt(a,k):
 return a["metrics"].get(k,{}).get("display") or "—"

def pdf_report(stage,after,out,before_dir=None):
 w,h=landscape(A4); path=out/("D6_Performance_Report.pdf" if stage=="compare" else "D6_Lighthouse_Baseline.pdf")
 pdf=canvas.Canvas(str(path),pagesize=(w,h))
 pdf.setTitle("PeakFit Sports D6 Lighthouse Report")
 pdf.setFillColorRGB(20/255,40/255,61/255); pdf.setFont("Helvetica-Bold",20)
 pdf.drawString(36,h-42,"PeakFit Sports — D6 Performance "+("Before / After" if stage=="compare" else "Baseline"))
 if stage=="compare" and before_dir:
  before=json.loads((before_dir/"summary.json").read_text())["audits"]
  bmap={x["id"]:x for x in before}
  headers=["Page / Device","Perf Before","Perf After","Δ","LCP Before","LCP After","TBT Before","TBT After"]
  widths=[142,65,65,40,75,75,68,68]
 else:
  headers=["Page / Device","Performance","Accessibility","Best Practices","SEO","LCP","TBT","CLS"]
  widths=[142,70,72,82,48,75,68,55]
 y=h-88; x=36; pdf.setFillColorRGB(.9,.93,.97); pdf.rect(36,y-7,sum(widths),21,fill=1,stroke=0)
 pdf.setFillColorRGB(20/255,40/255,61/255); pdf.setFont("Helvetica-Bold",7.5)
 for head,colw in zip(headers,widths): pdf.drawString(x+3,y,head); x+=colw
 y-=24
 for a in after:
  m=a["metrics"]
  if stage=="compare" and before_dir:
   b=bmap[a["id"]]; diff=a["scores"]["performance"]-b["scores"]["performance"]
   row=[a["name"]+" / "+a["device"],str(b["scores"]["performance"]),str(a["scores"]["performance"]),f"{diff:+.1f}",fmt(b,"largest-contentful-paint"),fmt(a,"largest-contentful-paint"),fmt(b,"total-blocking-time"),fmt(a,"total-blocking-time")]
  else:
   row=[a["name"]+" / "+a["device"],str(a["scores"]["performance"]),str(a["scores"]["accessibility"]),str(a["scores"]["best-practices"]),str(a["scores"]["seo"]),fmt(a,"largest-contentful-paint"),fmt(a,"total-blocking-time"),fmt(a,"cumulative-layout-shift")]
  x=36; pdf.setFillColorRGB(.15,.18,.22); pdf.setFont("Helvetica",7.5)
  for val,colw in zip(row,widths): pdf.drawString(x+3,y,str(val)[:22]); x+=colw
  y-=21
 if stage=="compare":
  y-=6; pdf.setFillColorRGB(20/255,40/255,61/255); pdf.setFont("Helvetica-Bold",10); pdf.drawString(36,y,"Implemented improvements")
  y-=15; pdf.setFillColorRGB(.2,.23,.28); pdf.setFont("Helvetica",8)
  for item in ["1. Removed the remote Google Fonts CSS import and adopted a system-first font stack.","2. Replaced the nested CSS @import chain with one first-party stylesheet bundle.","3. Added asynchronous image decoding and explicit fetch priority for primary imagery.","4. Kept below-the-fold product/gallery imagery lazy-loaded."]:
   pdf.drawString(42,y,item); y-=13
 pdf.setFillColorRGB(.35,.39,.45); pdf.setFont("Helvetica",7); pdf.drawString(36,22,"Lighthouse lab results vary. Before and after use identical routes, viewports and Lighthouse version."); pdf.showPage()
 if stage=="compare" and before_dir:
  for t in TARGETS:
   before=before_dir/"screenshots"/(t["id"]+".png"); after_img=out/"screenshots"/(t["id"]+".png")
   if not before.exists() or not after_img.exists(): continue
   pdf.setFillColorRGB(20/255,40/255,61/255); pdf.setFont("Helvetica-Bold",14); pdf.drawString(36,h-30,"Visual comparison — "+t["name"]+" / "+t["device"])
   for label,imgpath,x in [("Before",before,36),("After",after_img,w/2+5)]:
    img=ImageReader(str(imgpath)); iw,ih=img.getSize(); scale=min((w/2-58)/iw,(h-100)/ih); dw,dh=iw*scale,ih*scale
    pdf.setFillColorRGB(.3,.35,.42); pdf.setFont("Helvetica-Bold",9); pdf.drawString(x,h-48,label)
    pdf.drawImage(img,x,h-58-dh,width=dw,height=dh,preserveAspectRatio=True,anchor="c")
   pdf.showPage()
 pdf.save()
 return path

def main():
 parser=argparse.ArgumentParser()
 parser.add_argument("--stage",choices=["baseline","compare"],default="baseline")
 parser.add_argument("--baseline-dir",type=Path)
 args=parser.parse_args()
 out=HERE/"runs"/args.stage; out.mkdir(parents=True,exist_ok=True)
 server,base=start_server(); audits=[]
 try:
  for t in TARGETS:
   a=run_one(base,t,out); audits.append(a)
   print(f"PASS {a['name']} {a['device']}: Performance {a['scores']['performance']}",flush=True)
  capture(base,out)
 finally:
  server.shutdown(); server.server_close()
 summary={"stage":args.stage,"createdAtUtc":datetime.now(timezone.utc).isoformat(),"audits":audits}
 (out/"summary.json").write_text(json.dumps(summary,indent=2),encoding="utf-8")
 lines=["# D6 Lighthouse "+args.stage.title(),"", "| Page | Device | Performance | Accessibility | Best Practices | SEO |","|---|---|---:|---:|---:|---:|"]
 for a in audits:
  s=a["scores"]; lines.append(f"| {a['name']} | {a['device']} | {s['performance']} | {s['accessibility']} | {s['best-practices']} | {s['seo']} |")
 lines += ["","| Page | Device | FCP | LCP | Speed Index | TBT | CLS | Transfer size |","|---|---|---:|---:|---:|---:|---:|---:|"]
 for a in audits:
  lines.append("| "+a["name"]+" | "+a["device"]+" | "+" | ".join(fmt(a,k) for k in METRICS)+" |")
 (out/"D6_Lighthouse_Report.md").write_text("\n".join(lines),encoding="utf-8")
 report=pdf_report(args.stage,audits,out,args.baseline_dir)
 print("PDF:",report,flush=True); print("SUMMARY:",out/"summary.json",flush=True)
 return 0

if __name__=="__main__": raise SystemExit(main())
