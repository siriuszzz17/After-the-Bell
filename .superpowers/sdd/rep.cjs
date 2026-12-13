const fs=require('fs');
module.exports=(f,a,b)=>{let s=fs.readFileSync(f,'utf8');const c=s.includes('\r\n');s=s.replace(/\r\n/g,'\n');if(!s.includes(a))throw new Error(f+': '+a);s=s.replace(a,()=>b);fs.writeFileSync(f,c?s.replace(/\n/g,'\r\n'):s)};
