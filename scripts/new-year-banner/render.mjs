// The New Year's banner (Maria, 30 December 2026: the solstice's banner "with new date and time"; "the event is on 1st of jan 7pm after all"): the solstice's
// picture with its words cleared (background.jpg) and the new ones over it. To change the day or the hour, edit the words
// below and run: node scripts/new-year-banner/render.mjs   (needs Chrome and EB Garamond in ~/Library/Fonts)
// It writes public/email/protoxronia-2027.jpg, shown by /protoxronia/, the confirmation and the invitation.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const time = '19:00';
const here = fileURLToPath(new URL('.', import.meta.url));
const out = fileURLToPath(new URL('../../public/email/protoxronia-2027.jpg', import.meta.url));
const b64 = (path) => fs.readFileSync(path).toString('base64');
const font = (name) => b64(os.homedir() + '/Library/Fonts/' + name);
const bg = 'data:image/jpeg;base64,' + b64(here + 'background.jpg');
const html=`<!doctype html><meta charset=utf-8><style>
@font-face{font-family:G;src:url(data:font/ttf;base64,${font('EBGaramond-Medium.ttf')})}
@font-face{font-family:G;font-style:italic;src:url(data:font/ttf;base64,${font('EBGaramond-MediumItalic.ttf')})}
*{margin:0}body{width:1120px;height:746px;background:url(${bg});font-family:G;position:relative;overflow:hidden}
div{position:absolute;white-space:nowrap}
.g{color:#fbf9cf;text-shadow:0 0 5px rgb(238 240 150/.85),0 0 14px rgb(225 230 130/.55),0 2px 3px rgb(0 0 40/.6)}
.w{color:#fff;text-shadow:0 0 6px rgb(200 215 255/.95),0 0 18px rgb(160 185 255/.7),0 2px 3px rgb(0 0 40/.6)}
.c{left:0;right:0;text-align:center}
b{font-weight:inherit}
</style><body>
<div class="c g" style="top:8px;font-size:62px;letter-spacing:.115em;text-indent:.115em"><b class=w style="font-size:82px">Π</b>ΡΩΤΟΧΡΟΝΙΑ <b class=w style="font-size:82px">2027</b></div>
<div class="c g" style="top:92px;font-size:50px;letter-spacing:.09em;font-style:italic"><b class=w style="font-size:64px;font-style:normal">1</b> Ιανουαρίου 2027</div>
<div class="c w" style="top:168px;font-size:41px;letter-spacing:.05em;font-style:italic">Φιλοσοφική Συνάντηση ~ Ελεύθερη Συμμετοχή</div>
<div class="g" style="left:752px;top:322px;width:270px;text-align:center;font-size:40px;line-height:1.25;letter-spacing:.04em;font-style:italic">Ώρα ${time}<br>Διαδικτυακώς</div>
</body>`;
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1120, height: 746 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
const png = os.tmpdir() + '/new-year-banner.png';
await page.screenshot({ path: png });
await browser.close();
execFileSync('magick', [png, '-strip', '-interlace', 'Plane', '-sampling-factor', '4:2:0', '-quality', '78', out]);
