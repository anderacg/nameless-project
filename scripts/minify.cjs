'use strict';
// The game's scripts made small for the site (scripts/build-web.py --bundle): a JSON list of files on stdin, {file: code} on stdout.
// Each file alone, as the classic script it is (the joined file still runs each as a script of its own): its top-level names kept
// (all the files share one global scope), local names shortened, comments and spaces dropped, function and class names kept (some
// code reads them). Needs terser 5 (npm install terser@5).
const fs=require('fs');
let terser;
try{terser=require('terser')}catch(e){console.error('terser is not installed: run npm install --no-save terser@5');process.exit(3)}
const OPTIONS={module:false,toplevel:false,keep_classnames:true,keep_fnames:true,mangle:true,format:{comments:false},
  compress:{pure_getters:false,keep_fargs:true,keep_infinity:true,passes:1}};
(async()=>{
  const files=JSON.parse(fs.readFileSync(0,'utf8')),out={};
  for(const f of files){
    const r=await terser.minify(fs.readFileSync(f,'utf8'),OPTIONS).catch(e=>{throw new Error(f+': '+e.message)});
    out[f]=r.code;
  }
  process.stdout.write(JSON.stringify(out));
})().catch(e=>{console.error(e.message);process.exit(1)});
