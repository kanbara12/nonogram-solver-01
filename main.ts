import*as F from"node:fs";
let I=process.env.MAKEFUN_INPUT_DIR||"/input",O=process.env.MAKEFUN_OUTPUT_DIR||"/output";
let R=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let E=new Float64Array(71),G=new Float64Array(71),Q=new Float64Array(70),D=new Float64Array(5041),H=new Uint8Array(5041),L=new Int32Array(71),M=new Int32Array(71);
let P=(v,n,c,o)=>{
let k=c.length,t=0;
for(let j=0;j<k;j++)t+=c[j];
let w=n-(t+(k?k-1:0))+2,s=0;
for(let j=0;j<=k;j++){L[j]=j?s+j-1:0;if(j<k)s+=c[j]}
s=0;
for(let j=k;j>=0;j--){M[j]=j==k?n:n-(s+k-j-1);if(j)s+=c[j-1]}
for(let i=0;i<n;i++){let a=v[i];Q[i]=a*a;E[i+1]=E[i]+Q[i];let d=1-a;G[i+1]=G[i]+d*d}
for(let i=0;i<=M[0];i++){D[i]=E[i];H[i]=0}
for(let j=1;j<=k;j++){
let l=c[j-1],b=j*w,p=(j-1)*w,A=L[j],B=L[j-1],q=p+A-l-1-B;
for(let i=A,d=b;i<=M[j];i++,d++,q++){
let f=1/0,y=0;
if(i>A)f=D[d-1]+Q[i-1];
let s=i-l;
if(s>=0){let u;if(j==1)u=E[s]+(G[i]-G[s]);else if(s>=1)u=D[q]+Q[s-1]+(G[i]-G[s]);else u=1/0;if(u<f){f=u;y=1}}
D[d]=f;H[d]=y}}
for(let i=0;i<n;i++)o[i]=0;
let j=k,i=n;
while(j>0){let A=L[j];if(i<A||i>M[j]){i--;continue}if(H[j*w+i-A]){let l=c[j-1],s=i-l;for(let t=s;t<i;t++)o[t]=1;i=j==1?s:s-1;j--}else i--}
};
let S=(W,H,r,c,seed,iter)=>{
let N=W*H,A=new Float64Array(N),B=new Float64Array(N),K=new Float64Array(N),J=new Float64Array(N),x=new Float64Array(N),b=new Float64Array(N),a=new Float64Array(N),l=new Float64Array(70),o=new Float64Array(70),g=R(seed);
for(let i=0;i<N;i++){let u=g();A[i]=u;B[i]=u}
let V=(g,d)=>{
if(!d){for(let y=0;y<H;y++){for(let t=0;t<W;t++)l[t]=g[y*W+t];P(l,W,r[y],o);for(let t=0;t<W;t++)if(o[t]!=g[y*W+t])return 0}return 1}
for(let X=0;X<W;X++){for(let y=0;y<H;y++)l[y]=g[y*W+X];P(l,H,c[X],o);for(let y=0;y<H;y++)if(o[y]!=g[y*W+X])return 0}return 1};
let C=()=>{
for(let i=0;i<N;i++)x[i]=(A[i]+B[i])/2;
for(let X=0;X<W;X++){for(let y=0;y<H;y++)l[y]=x[y*W+X];P(l,H,c[X],o);for(let y=0;y<H;y++)b[y*W+X]=o[y]}
for(let y=0;y<H;y++){for(let t=0;t<W;t++)l[t]=2*b[y*W+t]-x[y*W+t];P(l,W,r[y],o);for(let t=0;t<W;t++)a[y*W+t]=o[t]}
for(let i=0;i<N;i++)if(a[i]!=b[i])return V(b,0)?b:V(a,1)?a:null;
return a};
for(let t=0;t<iter;t++){
for(let y=0;y<H;y++){for(let u=0;u<W;u++)l[u]=B[y*W+u];P(l,W,r[y],o);for(let u=0;u<W;u++)K[y*W+u]=o[u]}
for(let X=0;X<W;X++){for(let y=0;y<H;y++)l[y]=A[y*W+X];P(l,H,c[X],o);for(let y=0;y<H;y++)J[y*W+X]=o[y]}
for(let i=0;i<N;i++){let m=(A[i]+B[i])/2;A[i]+=.5*(K[i]-m);B[i]+=.5*(J[i]-m)}
if((t+1)%50==0||t==iter-1){let s=C();if(s)return s}}
return null};
for(let id of F.readdirSync(I)){
let t=F.readFileSync(I+"/"+id+"/puzzle.txt","utf8").trim().split("\n"),d=t[0].split(" ").map(Number),W=d[0],H=d[1],r=[],c=[],q=s=>s=="0"?[]:s.split(" ").map(Number);
for(let y=0;y<H;y++)r.push(q(t[1+y]));
for(let x=0;x<W;x++)c.push(q(t[1+H+x]));
let s=null,big=W>50||H>50,A=[[7,big?4000:2000],[23,big?3000:2000]];
for(let z of A){s=S(W,H,r,c,z[0],z[1]);if(s)break}
let o=[];
for(let y=0;y<H;y++){let z="";for(let x=0;x<W;x++)z+=s&&s[y*W+x]>=.5?"#":".";o.push(z)}
F.mkdirSync(O+"/"+id,{recursive:true});
F.writeFileSync(O+"/"+id+"/solution.txt",o.join("\n")+"\n")}
