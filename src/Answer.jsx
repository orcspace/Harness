import React from 'react'
import Markdown from 'react-markdown'
import gfm from 'remark-gfm'
import {CodeBlock} from './ui'

const renderers={
  img:({alt})=> <span>{alt}</span>,
  a:({children,href})=><span>{children} ({href})</span>,
  pre:({node})=>{
    const code=node.children[0]
    return <CodeBlock code={code.children[0]?.value||''} language={code.properties.className?.[0]?.replace('language-','')} maxHeight={480}/>
  }
}
export default function Answer({text}){
  return <Markdown remarkPlugins={[gfm]} components={renderers}>{text}</Markdown>
}

