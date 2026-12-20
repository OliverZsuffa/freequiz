import { useLayoutEffect, useRef } from 'react'
type Props = { id: string; value: string; onChange: (value: string) => void; rows?: number; placeholder?: string }
const tableTemplate = '| Column 1 | Column 2 |\n| --- | --- |\n| Value | Value |'
export function MarkdownTextarea({id,value,onChange,rows=3,placeholder}:Props){
 const textareaRef=useRef<HTMLTextAreaElement>(null),pendingCursor=useRef<number|null>(null)
 useLayoutEffect(()=>{if(pendingCursor.current===null||!textareaRef.current)return;textareaRef.current.focus();textareaRef.current.setSelectionRange(pendingCursor.current,pendingCursor.current);pendingCursor.current=null},[value])
 function insertTable(){const textarea=textareaRef.current;if(!textarea)return;const start=textarea.selectionStart,end=textarea.selectionEnd,prefix=value.slice(0,start),suffix=value.slice(end);const before=prefix&&!prefix.endsWith('\n')?'\n\n':'';const after=suffix&&!suffix.startsWith('\n')?'\n\n':'';const insertion=before+tableTemplate+after;pendingCursor.current=start+insertion.length-after.length;onChange(prefix+insertion+suffix)}
 return <div className="markdown-editor"><div className="markdown-editor-toolbar"><span>Markdown</span><button type="button" className="text-button" onClick={insertTable}>Insert table</button></div><textarea ref={textareaRef} id={id} value={value} onChange={event=>onChange(event.target.value)} rows={rows} placeholder={placeholder}/></div>
}
