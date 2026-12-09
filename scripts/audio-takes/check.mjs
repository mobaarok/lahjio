// usage: node check.mjs <id...>  — checks public/audio/<id>.mp3 frame by frame
import { readFileSync } from "node:fs";
const BR=[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320],SR=[44100,48000,32000];
let bad=0;
for (const id of process.argv.slice(2)) {
  const b=readFileSync(`public/audio/${id}.mp3`); let at=0,n=0,zero=0,info=false,broken=false;
  if(b.toString('latin1',0,3)==='ID3')at=10+((b[6]<<21)|(b[7]<<14)|(b[8]<<7)|b[9]);
  while(at<b.length){ if(b[at]!==0xff||(b[at+1]&0xfe)!==0xfa){broken=true;break}
    const len=Math.floor(144*BR[b[at+2]>>4]*1000/SR[(b[at+2]>>2)&3])+((b[at+2]>>1)&1); const fr=b.subarray(at,at+len);
    const mono=(fr[3]>>6)===3, m=fr.toString('latin1',mono?21:36,mono?25:40); if(m==='Info'||m==='Xing')info=true;
    if(fr.subarray(4).every(x=>x===0))zero++; n++; at+=len }
  const sec=n*1152/44100;
  if (broken||info||zero<7||sec<1.2||sec>12) { bad++; console.log('PROBLEM',id,sec.toFixed(2),'pause frames',zero,'info',info,'broken',broken); }
}
console.log(`checked ${process.argv.length-2}, problems ${bad}`);
