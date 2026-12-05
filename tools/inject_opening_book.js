// 생성된 book.json을 index.html의 BOOK_DATA 마커 사이에 주입
// 사용법: node tools/inject_opening_book.js index.html book.json
const fs=require('fs');const [html,json]=process.argv.slice(2);
const {book}=JSON.parse(fs.readFileSync(json,'utf8'));
const lines=Object.keys(book).sort().map(k=>"        '"+k+"': '"+book[k]+"'").join(',\n');
let s=fs.readFileSync(html,'utf8');
s=s.replace(/\/\*BOOK_DATA_BEGIN\*\/[\s\S]*?\/\*BOOK_DATA_END\*\//,'/*BOOK_DATA_BEGIN*/\n'+lines+'\n        /*BOOK_DATA_END*/');
fs.writeFileSync(html,s);console.log(Object.keys(book).length+' entries injected');
