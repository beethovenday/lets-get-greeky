"""Run reference-only Playwright checks and save uniquely named browser evidence."""
import argparse
import hashlib
import json
import os
from pathlib import Path
from urllib.parse import urlencode
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
REV = ROOT / "revisions/LGG-CMP-PREFERENCES/r01"
PREFIX = "LGG-CMP-PREFERENCES-r01"
SOURCE = REV / f"{PREFIX}.html"

def rgb(hex_color):
    return [int(hex_color[i:i+2], 16) / 255 for i in (1,3,5)]
def lum(hex_color):
    vals = [v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4 for v in rgb(hex_color)]
    return sum(a*b for a,b in zip(vals,(.2126,.7152,.0722)))
def contrast(a,b):
    x,y = sorted([lum(a),lum(b)])
    return (y+.05)/(x+.05)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, required=True)
    args=parser.parse_args()
    out=args.output.resolve()
    if out.is_relative_to(REV): raise ValueError("Do not write new evidence into a sealed revision")
    out.mkdir(parents=True, exist_ok=False)
    report={"reference_sha256":hashlib.sha256(SOURCE.read_bytes()).hexdigest(),"record_sha256":hashlib.sha256((REV/f"{PREFIX}.json").read_bytes()).hexdigest(),"checks":[],"captures":[],"status":"incomplete"}
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None, args=["--no-sandbox"])
            report["browser"]=browser.version
            page=browser.new_page()
            for appearance in ("light","dark"):
                record=json.loads((REV/f"{PREFIX}.json").read_text())
                tokens=record["visual_spec"]["tokens"][appearance]
                for a,b,min_ratio in [("on_selected","selected",4.5),("text","surface",4.5),("border","surface",3),("selected","page",3)]:
                    ratio=contrast(tokens[a],tokens[b])
                    assert ratio>=min_ratio,(appearance,a,b,ratio)
                    report["checks"].append({"appearance":appearance,"contrast":[a,b],"ratio":round(ratio,2)})
                for width,height,scale in [(320,700,100),(375,812,100),(390,844,100),(430,932,100),(320,700,150),(390,844,200),(844,390,150),(1024,768,100)]:
                    page.set_viewport_size({"width":width,"height":height})
                    for grading in ("canonical","proposed"):
                        page.goto(SOURCE.as_uri()+"?"+urlencode({"appearance":appearance,"scale":scale,"grading":grading}))
                        page.evaluate("document.fonts.ready")
                        before=page.locator(".joined .choice").evaluate_all("(els)=>els.map(e=>[e.offsetWidth,e.offsetHeight])")
                        page.locator('label:has(input[name=shuffle][value=off])').click()
                        assert page.locator('input[name=shuffle][value=off]').is_checked()
                        assert page.locator('input[name=shuffle]:checked').count()==1
                        assert before==page.locator(".joined .choice").evaluate_all("(els)=>els.map(e=>[e.offsetWidth,e.offsetHeight])")
                        page.locator('input[name=layout][value=alphabetical]').focus()
                        page.keyboard.press("ArrowLeft")
                        assert page.locator('input[name=layout][value=qwerty]').is_checked()
                        assert page.locator('input[name=layout]:checked').count()==1
                        flags=set()
                        for name in ("breve","diaeresis","breve","diaeresis"):
                            flags.add(tuple(page.locator(f'input[name={n}]').is_checked() for n in ("diaeresis","breve")))
                            page.locator(f'label:has(input[name={name}])').click()
                        assert len(flags)==4
                        for policy in ("attempt","exact","ignore"):
                            page.locator(f'label:has(input[name=accent][value={policy}])').click()
                            assert page.locator(f'input[name=accent][value={policy}]').is_checked()
                            assert page.locator('input[name=accent]:checked').count()==1
                        page.locator('label:has(input[name=breathing][value=off])').click()
                        assert page.locator('input[name=breathing][value=off]').is_checked()
                        page.get_by_role("button",name="Restore Default Grading Settings").click()
                        assert page.locator('input[name=accent][value=attempt]').is_checked()
                        assert page.locator('input[name=breathing][value=on]').is_checked()
                        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                        assert page.locator(".choice").evaluate_all("(els)=>els.every(e=>e.getBoundingClientRect().width>=44 && e.getBoundingClientRect().height>=44)")
                        assert page.locator("#targets label:has(input:checked)").evaluate_all("(els)=>els.every(e=>getComputedStyle(e).backgroundColor===getComputedStyle(document.querySelector('#targets label:has(input:not(:checked))')).backgroundColor && e.querySelector('.mark'))")
                        state={"appearance":appearance,"width":width,"height":height,"scale":scale,"grading":grading,"status":"pass"}
                        report["checks"].append(state)
                        if width==390 and scale==100:
                            for fixture in ("default","alternate"):
                                page.goto(SOURCE.as_uri()+"?"+urlencode({"appearance":appearance,"scale":scale,"grading":grading}))
                                if fixture=="alternate":
                                    page.locator('label:has(input[name=layout][value=qwerty])').click()
                                    page.locator('label:has(input[name=breve])').click()
                                    page.locator('label:has(input[name=shuffle][value=off])').click()
                                    page.locator('label:has(input[name=identify][value=on])').click()
                                    page.locator('label:has(input[name=breathing][value=off])').click()
                                    page.locator('label:has(input[name=accent][value=exact])').click()
                                file=out/f"{PREFIX}-{appearance}-{width}x{height}-{scale}-{grading}-{fixture}.png"
                                page.screenshot(path=file,full_page=True)
                                report["captures"].append({"file":file.name,"sha256":hashlib.sha256(file.read_bytes()).hexdigest(),"fixture":fixture,**state})
            browser.close()
        report["status"]="passed"
    except Exception as error:
        report["error"]=str(error)
        raise
    finally:
        (out/f"{PREFIX}-verification.json").write_text(json.dumps(report,indent=2)+"\n")
    print(f"PASS: {len(report['checks'])} checks; {len(report['captures'])} captures")

if __name__=="__main__": main()
