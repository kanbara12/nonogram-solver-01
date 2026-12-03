import*as F from"node:fs";
let I=process.env.MAKEFUN_INPUT_DIR||"/input",O=process.env.MAKEFUN_OUTPUT_DIR||"/output";
let R=a=>()=>(a=a*1664525+1013904223>>>0)/4294967296;
let Q=new Float64Array(71),D=new Float64Array(5041),l=new Float64Array(70);
let P=(v,n,c)=>{
let k=c.length;
Q[0]=0;
for(let i=0;i<n;i++){Q[i+1]=Q[i]+2*v[i]-1;D[i]=0}
D[n]=0;
for(let j=1;j<=k;j++){
let y=c[j-1],b=j*71,p=(j-1)*71;
D[b]=-1/0;
for(let i=1;i<=n;i++){
let m=D[b+i-1],s=i-y;
if(s>=0){let u=(s?D[p+s-1]:j>1?-1/0:0)+Q[i]-Q[s];if(u>m)m=u}
D[b+i]=m}}
for(let i=0;i<n;i++)v[i]=0;
let j=k,i=n;
while(j>0){
let y=c[j-1],b=j*71;
if(i&&D[b+i]==D[b+i-1]){i--;continue}
let s=i-y;
for(let t=s;t<i;t++)v[t]=1;
i=s-1;j--}};
let S=(W,H,r,c,s,T)=>{
let N=W*H,A=new Float64Array(N).map(R(s)),B=A.slice(),K=new Float64Array(N),J=new Float64Array(N);
for(let t=0;t<T;t++){
for(let y=0;y<H;y++){for(let u=0;u<W;u++)l[u]=B[y*W+u];P(l,W,r[y]);for(let u=0;u<W;u++)K[y*W+u]=l[u]}
for(let x=0;x<W;x++){for(let y=0;y<H;y++)l[y]=A[y*W+x];P(l,H,c[x]);for(let y=0;y<H;y++)J[y*W+x]=l[y]}
let e=1;
for(let i=0;i<N;i++){if(K[i]!=J[i])e=0;let m=(A[i]+B[i])/2;A[i]+=.5*(K[i]-m);B[i]+=.5*(J[i]-m)}
if(e)return K}
return null};
for(let id of F.readdirSync(I)){
let t=F.readFileSync(I+"/"+id+"/puzzle.txt","utf8").split("\n"),d=t[0].split(" "),W=+d[0],H=+d[1],r=[],c=[],q=s=>s=="0"?[]:s.split(" ").map(Number);
for(let y=0;y<H+W;y++)(y<H?r:c).push(q(t[1+y]));
let s=null,b=W>50||H>50;
s=S(W,H,r,c,7,b?4e3:2e3)||S(W,H,r,c,23,b?3e3:2e3);
let o="";
for(let y=0;y<H;y++){for(let x=0;x<W;x++)o+=s&&s[y*W+x]>=.5?"#":".";o+="\n"}
F.mkdirSync(O+"/"+id,{recursive:true});
F.writeFileSync(O+"/"+id+"/solution.txt",o)}
