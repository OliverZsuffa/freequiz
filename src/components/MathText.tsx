import katex from 'katex'
import 'katex/dist/katex.min.css'
import type { ReactNode } from 'react'
type Props = { text: string; className?: string }
const delimiters = /\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)/g
const tableDivider = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/
function cells(line: string) { return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(cell => cell.trim()) }
function renderInline(text: string, keyPrefix: string): ReactNode[] {
 const parts: ReactNode[]=[];let lastIndex=0,index=0
 for(const match of text.matchAll(delimiters)){const start=match.index??0;if(start>lastIndex)parts.push(text.slice(lastIndex,start));const displayMode=match[1]!==undefined,formula=displayMode?match[1]:match[2];try{const html=katex.renderToString(formula,{displayMode,throwOnError:false,strict:'ignore',trust:false});parts.push(<span key={keyPrefix+index++} className={displayMode?'math-display':'math-inline'} dangerouslySetInnerHTML={{__html:html}}/>)}catch{parts.push(match[0])}lastIndex=start+match[0].length}
 if(lastIndex<text.length)parts.push(text.slice(lastIndex))
 return parts.map((part,i)=>typeof part==='string'?<span key={keyPrefix+'text-'+i}>{part}</span>:part)
}
export function MathText({text,className}:Props){
 const lines=text.split('\n'),blocks:ReactNode[]=[];let plain:string[]=[],index=0
 const flushPlain=()=>{if(!plain.length)return;blocks.push(<span key={'plain-'+index++} className="markdown-text">{renderInline(plain.join('\n'),'inline-'+index+'-')}</span>);plain=[]}
 while(index<lines.length){
  if(index+1<lines.length&&lines[index].includes('|')&&tableDivider.test(lines[index+1])){
   flushPlain();const header=cells(lines[index]);const alignments=cells(lines[index+1]).map(cell=>cell.startsWith(':')&&cell.endsWith(':')?'center':cell.endsWith(':')?'right':'left');index+=2;const rows:string[][]=[]
   while(index<lines.length&&lines[index].includes('|')&&lines[index].trim()){rows.push(cells(lines[index]));index++}
   const renderCell=(cell:string,key:string)=><span role="cell" className="markdown-table-cell">{renderInline(cell,key)}</span>
   blocks.push(<span key={'table-'+index} className="markdown-table-scroll"><span role="table" className="markdown-table">
    <span role="rowgroup"><span role="row" className="markdown-table-row markdown-table-head">{header.map((cell,i)=><span role="columnheader" className="markdown-table-cell" style={{textAlign:alignments[i] as 'left'|'center'|'right'}} key={'head-'+i}>{renderInline(cell,'head-'+i+'-')}</span>)}</span></span>
    <span role="rowgroup">{rows.map((row,rowIndex)=><span role="row" className="markdown-table-row" key={'row-'+rowIndex}>{header.map((_,columnIndex)=><span key={'cell-'+rowIndex+'-'+columnIndex} style={{textAlign:alignments[columnIndex] as 'left'|'center'|'right'}}>{renderCell(row[columnIndex]??'',rowIndex+'-'+columnIndex+'-')}</span>)}</span>)}</span>
   </span></span>)
  }else{plain.push(lines[index]);index++}
 }
 flushPlain();return <span className={['math-text',className].filter(Boolean).join(' ')}>{blocks}</span>
}
