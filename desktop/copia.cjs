/* copia o jogo compilado (../dist) para app/, que vai dentro do instalador */
const fs=require('fs'),path=require('path');
const de=path.join(__dirname,'..','dist'),para=path.join(__dirname,'app');
fs.rmSync(para,{recursive:true,force:true});fs.cpSync(de,para,{recursive:true});
console.log('jogo copiado para',para);
