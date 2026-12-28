const rules=[
[/\b(?:registration|processing|training|application|equipment|onboarding|refundable|security|joining) (?:fee|deposit|charge)|\bpay\s+(?:a |us )?(?:₹|\$|rs\.?|inr|\d)|upfront payment/i,65,'Upfront payment','Do not transfer money to secure a position. Contact the company independently.'],
[/no interview|without (?:an |any )?interview|guaranteed selection/i,20,'Skipped interview','Ask for a conversation with the hiring team through an official channel.'],
[/within \d+ (?:hours?|minutes?)|immediately|act now|today only|urgent payment/i,15,'Time pressure','Take time to verify the deadline before responding.'],
[/\b(?:otp|pin code|password|bank login|bank details|one.time password|cvv)\b/i,65,'Sensitive information','Never share login credentials or verification codes.'],
[/telegram|whatsapp/i,10,'Messaging app','Confirm the recruiter through the employer’s official contact details.'],
[/@(?:gmail|yahoo|hotmail|outlook)\.com/i,10,'Personal email provider','Check whether the employer uses this address. A personal address alone does not establish fraud.']
]
export async function analyze(t,url){
 let hits=[],score=0,signal='Too little English text for the model'
 function flag(n,title,advice,quote){score+=n;hits.push({title,advice,quote})}
 if(url){
 let u
 try{u=new URL(t.includes('://')?t:'https://'+t);if(!/^https?:$/.test(u.protocol)||!u.hostname.includes('.'))throw Error()}catch{throw Error('Enter a valid public job URL.')}
 const h=u.hostname
 signal='Address only. Page content and employer identity were not checked.'
 if(u.protocol==='http:') flag(30,'Unencrypted link','Avoid entering personal details.','http://')
 if(u.username||u.password||/xn--|^\d+\.|^(bit\.ly|tinyurl\.com|t\.co)$/.test(h))flag(55,'Unusual or obscured destination','Locate the vacancy through the official careers page.',h)
 if(/pay[-_]?now|registration[-_]?fee|claim[-_]?bonus/i.test(u.pathname))flag(40,'Payment or bonus link','Avoid sending money through recruitment links.','URL path')
 }else{
 for(const [re,n,title,advice] of rules){
 const m=re.exec(t)
 if(m&&!/(?:never|no|not|don't|won't|without|zero|do not)\s+(?:\w+\s+){0,4}$/i.test(t.slice(0,m.index)))flag(n,title,advice,m[0])
 }
 const [bias,v]=await (await fetch('/model.json')).json()
 const counts=new Map()
 for(const w of t.toLowerCase().match(/[a-z]{2,}/g)||[])if(Object.hasOwn(v,w))counts.set(w,(counts.get(w)||0)+1)
 if(counts.size>=25){
 let dot=0,norm=0
 for(const [w,c] of counts){const [idf,k]=v[w];dot+=idf*c*k;norm+=(idf*c)**2}
 const positive=bias+dot/Math.sqrt(norm)>0
 signal=positive?'Language resembles flagged job ads. Verify the listing independently.':'No strong match to fraudulent job ads.'
 if(positive)score+=35
 }
 }
 const label=score>=80?'Critical risk':score>=60?'High risk':score>=30?'Moderate risk':url||signal.startsWith('Too')?'Insufficient information':'Low risk'
 return {label,score:label.startsWith('Insufficient')?null:Math.min(100,score),hits,signal}
}
export async function extract(file,image){
 if(!file||file.size>10000000)throw Error('Select a file under 10 MB.')
 if(image){
 const {createWorker}=await import('tesseract.js')
 const worker=await createWorker('eng',1,{workerPath:'/worker.min.js',corePath:location.origin+'/',langPath:location.origin})
 try{return (await worker.recognize(file)).data.text}finally{await worker.terminate()}
 }
 const pdf=await import('pdfjs-dist')
 pdf.GlobalWorkerOptions.workerSrc=(await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default
 const doc=await pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise
 if(doc.numPages>20)throw Error('Please select a PDF with up to 20 pages.')
 let text=''
 for(let i=1;i<=doc.numPages;i++)text+=' '+(await (await doc.getPage(i)).getTextContent()).items.map(x=>x.str).join(' ')
 return text
}
