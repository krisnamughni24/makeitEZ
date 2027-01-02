// Turns LaTeX into MathML, so the page needs no formula library. Input: a JSON list of "D <tex>" (own line) or "I <tex>" (in the text).
import {createRequire} from "node:module";
const katex=createRequire(process.env.KATEX||import.meta.url)("katex");
let s="";for await(const c of process.stdin)s+=c;
const o={};for(const k of JSON.parse(s))o[k]=katex.renderToString(k.slice(2),{output:"mathml",displayMode:k[0]==="D",throwOnError:true}).replace(/^<span class="katex">|<\/span>$/g,"").replace(/<annotation[\s\S]*?<\/annotation>/g,"").replace(/<\/?semantics>/g,"");
process.stdout.write(JSON.stringify(o));
