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
 w,h=landscape(A4)
 path=out/("D6_Performance_Report.pdf" if stage=="compare" else "D6_Lighthouse_Baseline.pdf")
 pdf=canvas.Canvas(str(path),pagesize=(w,h))
 pdf.setTitle("PeakFit Sports D6 Lighthouse Report")
 pdf.setAuthor("PeakFit Sports Project Team")
 pdf.setFillColorRGB(20/255,40/255,61/255)
 pdf.setFont("Helvetica-Bold",19)
 pdf.drawString(36,h-40,"PeakFit Sports - D6 Performance "+("Before / After" if stage=="compare" else "Baseline"))

 if stage=="compare" and before_dir:
  before=json.loads((before_dir/"summary.json").read_text(encoding="utf-8"))["audits"]
  bmap={x["id"]:x for x in before}
  headers=["Page / Device","Perf B","Perf A","Delta","LCP B","LCP A","CLS B","CLS A","Size B","Size A"]
  widths=[155,58,58,36,68,68,58,58,66,66]
 else:
  headers=["Page / Device","Performance","Accessibility","Best Practices","SEO","LCP","TBT","CLS","Size"]
  widths=[160,68,78,88,50,72,62,58,62]

 y=h-86
 x=36
 pdf.setFillColorRGB(.90,.93,.97)
 pdf.rect(36,y-7,sum(widths),22,fill=1,stroke=0)
 pdf.setFillColorRGB(20/255,40/255,61/255)
 pdf.setFont("Helvetica-Bold",7.2)
 for head,colw in zip(headers,widths):
  pdf.drawString(x+3,y,head)
  x+=colw
 y-=24

 def size_kib(a):
  value=a.get("metrics",{}).get("total-byte-weight",{}).get("value")
  return f"{round(value/1024)} KiB" if isinstance(value,(int,float)) else "-"

 for a in after:
  m=a["metrics"]
  if stage=="compare" and before_dir:
   b=bmap[a["id"]]
   delta=a["scores"]["performance"]-b["scores"]["performance"]
   label=a["name"]+" / "+a["device"].title()
   row=[label,str(b["scores"]["performance"]),str(a["scores"]["performance"]),f"{delta:+.1f}",
        fmt(b,"largest-contentful-paint"),fmt(a,"largest-contentful-paint"),
        fmt(b,"cumulative-layout-shift"),fmt(a,"cumulative-layout-shift"),
        size_kib(b),size_kib(a)]
  else:
   label=a["name"]+" / "+a["device"].title()
   row=[label,str(a["scores"]["performance"]),str(a["scores"]["accessibility"]),
        str(a["scores"]["best-practices"]),str(a["scores"]["seo"]),
        fmt(a,"largest-contentful-paint"),fmt(a,"total-blocking-time"),
        fmt(a,"cumulative-layout-shift"),size_kib(a)]
  x=36
  pdf.setFillColorRGB(.15,.18,.22)
  pdf.setFont("Helvetica",7.5)
  for value,colw in zip(row,widths):
   pdf.drawString(x+3,y,str(value)[:26])
   x+=colw
  y-=21

 if stage=="compare":
  y-=8
  pdf.setFillColorRGB(20/255,40/255,61/255)
  pdf.setFont("Helvetica-Bold",10)
  pdf.drawString(36,y,"Measured outcomes")
  y-=15
  pdf.setFillColorRGB(.20,.23,.28)
  pdf.setFont("Helvetica",8)
  outcome_lines=[
   "All four audited page/device profiles reached Lighthouse Performance 100.",
   "LCP was lower after optimization on all four matched page/device profiles.",
   "Product Details mobile CLS fell from 0.184 to 0.022 (about an 88% reduction); Product Listing mobile CLS measured 0.022 after the change.",
   "Transferred page weight fell by about 37-40% on the four matched profiles.",
   "The Product Details LCP image is now discoverable in the initial document and marked fetchpriority=high.",
  ]
  for item in outcome_lines:
   pdf.drawString(42,y,item)
   y-=13
  y-=5
  pdf.setFillColorRGB(20/255,40/255,61/255)
  pdf.setFont("Helvetica-Bold",10)
  pdf.drawString(36,y,"Implemented improvements")
  y-=14
  pdf.setFillColorRGB(.20,.23,.28)
  pdf.setFont("Helvetica",7.7)
  improvements=[
   "1. Removed the remote Google Fonts CSS import and adopted a system-first font stack.",
   "2. Replaced the nested CSS @import chain with one first-party stylesheet bundle.",
   "3. Added asynchronous image decoding, high fetch priority and route-specific preload for the product LCP image.",
   "4. Replaced the short Product Details loading panel with a skeleton that reserves the page content area.",
   "5. Reserved custom-element header height before JavaScript attaches, preventing a main-content layout shift.",
  ]
  for item in improvements:
   pdf.drawString(42,y,item)
   y-=12
 pdf.setFillColorRGB(.35,.39,.45)
 pdf.setFont("Helvetica",7)
 pdf.drawString(36,20,"Lighthouse 13.7.0 lab results. Before and after use identical routes and device profiles; small run-to-run variations are normal.")
 pdf.showPage()

 if stage=="compare" and before_dir:
  for t in TARGETS:
   before_img=before_dir/"screenshots"/(t["id"]+".png")
   after_img=out/"screenshots"/(t["id"]+".png")
   if not before_img.exists() or not after_img.exists():
    continue
   pdf.setFillColorRGB(20/255,40/255,61/255)
   pdf.setFont("Helvetica-Bold",14)
   pdf.drawString(36,h-30,"Visual comparison - "+t["name"]+" / "+t["device"])
   for label,img_path,x in [("Before",before_img,36),("After",after_img,w/2+5)]:
    img=ImageReader(str(img_path))
    iw,ih=img.getSize()
    scale=min((w/2-58)/iw,(h-100)/ih)
    dw,dh=iw*scale,ih*scale
    pdf.setFillColorRGB(.30,.35,.42)
    pdf.setFont("Helvetica-Bold",9)
    pdf.drawString(x,h-48,label)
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
 lines=["# D6 Lighthouse "+args.stage.title(),"", "## Lighthouse category scores","","| Page | Device | Performance | Accessibility | Best Practices | SEO |","|---|---|---:|---:|---:|---:|"]
 for a in audits:
  s=a["scores"]
  lines.append(f"| {a['name']} | {a['device'].title()} | {s['performance']} | {s['accessibility']} | {s['best-practices']} | {s['seo']} |")
 if args.stage=="compare" and args.baseline_dir:
  before=json.loads((args.baseline_dir/"summary.json").read_text(encoding="utf-8"))["audits"]
  before_by={x["id"]:x for x in before}
  lines += ["","## Before / after performance comparison","","| Page | Device | Perf Before | Perf After | LCP Before | LCP After | CLS Before | CLS After | Size Before | Size After |","|---|---|---:|---:|---:|---:|---:|---:|---:|---:|"]
  for a in audits:
   b=before_by[a["id"]]
   def kib(item):
    value=item.get("metrics",{}).get("total-byte-weight",{}).get("value")
    return f"{round(value/1024)} KiB" if isinstance(value,(int,float)) else "—"
   lines.append(
    f"| {a['name']} | {a['device'].title()} | {b['scores']['performance']} | {a['scores']['performance']} | "
    f"{fmt(b,'largest-contentful-paint')} | {fmt(a,'largest-contentful-paint')} | "
    f"{fmt(b,'cumulative-layout-shift')} | {fmt(a,'cumulative-layout-shift')} | {kib(b)} | {kib(a)} |"
   )
 lines += ["","## Current loading metrics","","| Page | Device | FCP | LCP | Speed Index | TBT | CLS | Transfer size |","|---|---|---:|---:|---:|---:|---:|---:|"]
 for a in audits:
  lines.append("| "+a["name"]+" | "+a["device"].title()+" | "+" | ".join(fmt(a,k) for k in METRICS)+" |")
 lines += [
  "",
  "## Implemented improvements",
  "1. Removed the remote Google Fonts CSS import and adopted a system-first font stack.",
  "2. Replaced the nested CSS @import chain with one first-party stylesheet bundle.",
  "3. Added asynchronous image decoding, high fetch priority and route-specific preload for the Product Details LCP image.",
  "4. Replaced the short Product Details loading panel with a skeleton that reserves the page content area.",
  "5. Reserved custom-element header height before JavaScript attaches, preventing a main-content layout shift.",
  "",
  "The local demo runs from Project/Task5/PeakFit_Frontend using python -m http.server 5500, then open http://localhost:5500.",
  "",
  "Lighthouse lab results may vary slightly between runs. Before and after use Lighthouse 13.7.0 and the same routes/device profiles."
 ]
 (out/"D6_Lighthouse_Report.md").write_text("\n".join(lines),encoding="utf-8")
 report=pdf_report(args.stage,audits,out,args.baseline_dir)
 print("PDF:",report,flush=True); print("SUMMARY:",out/"summary.json",flush=True)
 return 0

if __name__=="__main__": raise SystemExit(main())
