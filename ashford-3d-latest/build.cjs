const fs=require('node:fs');
const path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8').replace(/\r\n/g,'\n');

const html=read('index.html').replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>{
 const license=file==='vendor/three.min.js'?'/*'+read('vendor/LICENSE')+'*/\n':'';
 return '<script>'+license+read(file)+'</script>'
});
const dir=path.join(__dirname,'dist');
fs.mkdirSync(dir,{recursive:true});
fs.writeFileSync(path.join(dir,'index.html'),html);
