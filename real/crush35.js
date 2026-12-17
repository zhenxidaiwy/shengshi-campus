/* Adapted from Zacklinkk/forma-head, src/lib/facial-planes.js
   Git blob 579a55b1150b7c4f5b4e651cd3bc42e7e166e439
MIT License

Copyright (c) 2026 Forma contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
 */
const plane35=(()=>{
// All signs are expressed in the same material frame as broad(). Each
// transverse edit affects many rings, not an independent patch of skin.
const turnKeys=['browTurn','malarTurn','cheekTurn','jawTurn']
const sideKeys=[...turnKeys,'templeSpan','earHollow','ramusWidth','ramusDepth','jawTaper','jawSlope','malarSweep','orbitTurn']
const S=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
const bell=x=>Math.exp(-.5*x*x)
function sideAmounts(c,side){
 return Float32Array.from(sideKeys,k=>(c[k]||0)+side*(c[k+'Bias']||0))
}
function planes(c,x,y,z,P,i=0){
 const a=Math.abs(x),s=Math.sign(x)
 if(a<10||a>103||y< -136||y>111||z>45||z< -148)return
 const q=s<0?c.leftPlane:c.rightPlane
 if(!q)return
 let dx=0,dz=0,dy=0
 // Lift the vault above the ear without rotating the pinna out from the
 // cranium. The anterior taper preserves the lateral orbital rim.
 if(y> -38&&z<12){
   const w=S(-38,21,y)*S(111,63,y)*S(12,-42,z)*S(-148,-95,z)
   dx+=q[4]*w*S(27,68,a)*6.85
 }
 if(y<23&&y>-92){
   const f=S(43,72,a)*S(-104,-66,z)*S(-12,-41,z)
   const t=bell((z+48)/14)*bell((y+22)/23)*S(22,0,y)*S(-92,-52,y)
   dx-=3.92*q[5]*t*f
   dz-=.82*q[5]*t*f
 }
 if(y<85&&z>-80){
   // Overlapping bands move the front/side transition posteriorly and
   // redistribute lateral thickness with a smooth return towards the ear.
   const b=bell((y-24)/20),m=bell((y+22)/16.1),l=bell((y+49)/17),j=bell((y+79)/16.8)
   const amount=(q[0]*b+q[1]*m+q[2]*l+q[3]*j)/Math.max(1,b+m+l+j)
   const lower=S(-44,-102,y)
   const orbit=1-.79*bell(y/9.2)*S(55,38,a)
   const lips=1-.94*bell((y+72)/14)*S(35,19,a)
   const active=amount*orbit*lips*S(85,52,y)*S(-129,-94,y)*S(-71,-29,z)
   const r=a+14.6*lower
   const medial=S(20,51,r)*S(10,21,a)
   dx-=2.38*active*medial*S(74,50,r)*S(-39,1,z)
   dz-=5.45*active*medial*S(86,58,r)
   // Keep the return into the posterior mandible independent of the
   // apparent width of the chin viewed from straight ahead.
 }
 if(y<-15&&z<10&&a>17){
   const w=S(17,51,a)*S(-15,-51,y)*S(-128,-89,y)*S(10,-26,z)*S(-101,-54,z)
   const g=w*bell((y+71)/19.2)*bell((z+41)/23.)
   dx+=q[6]*5.6*g
   dz+=(q[7]*6.7-.65*q[6])*g
   dy+=q[7]*1.39*g
 }
 // Continuously follow the mandibular body from the mental tubercle
 // to the gonial angle. Width and the rising inferior border are separate
 // axes. Spare the central chin and the labial commissure.
 if(y< -45&&z> -82){
   const band=S(-44,-90,y)*S(-136,-107,y)*S(10,28,a)*S(71,48,a)*S(-75,-23,z)
   const jaw=band*q[8]*bell((a-36.)/25.)
   dx-=jaw*6.78
   dy+=jaw*1.43
   dz-=jaw*.81
   const body=S(10,24,a)*S(77,55,a)*S(-81,-38,z)*S(23,1,z)
   const g=bell((y+111-.42*(a-21))/14.4)*body*S(-47,-83,y)*S(-136,-112,y)
   dy+=6.35*g*q[9]
   dx-=1.46*g*q[9]
   dz+=1.53*g*q[9]
 }
 if(y>-97&&y<65&&z> -86){
   const start=S(10,34,a),flank=S(92,62,a)
   const front=S(-83,-28,z)*S(27,3,z)
   // Broad curvature of the anterior zygomatic body vs. posterior arch.
   // Moving the highlight should preserve the outer temporal width.
   const sweep=q[10]*start*flank*front*bell((y+29)/22.)*S(38,8,y)*S(-97,-63,y)
   const inner=S(67,33,a)
   dz+=sweep*(7.8*inner-3.5)
   dx+=sweep*(2.5-3.*inner)*S(73,55,a)
   dy+=.68*sweep*inner
   const orbit=S(31,56,a)*flank*S(-56,-9,z)*S(25,11,z)*bell((y-3)/17.5)*S(65,30,y)*S(-55,-25,y)*q[11]
   dx-=orbit*1.2
   dz-=orbit*4.72
 }
 P[i]+=s*dx;P[i+1]+=dy;P[i+2]+=dz
}

return (girl)=>{
 const style=girl?{browTurn:.37,malarTurn:.31,cheekTurn:.61,jawTurn:.39,templeSpan:-.06,earHollow:.22,ramusWidth:.18,ramusDepth:.12,jawTaper:.071,jawSlope:.12,malarSweep:.47,orbitTurn:.28}:
  {browTurn:.42,malarTurn:.28,cheekTurn:.62,jawTurn:.2,templeSpan:-.08,earHollow:.28,ramusWidth:.21,ramusDepth:.29,jawTaper:.13,jawSlope:.19,malarSweep:.31,orbitTurn:.39};
 const c={leftPlane:sideAmounts(style,-1),rightPlane:sideAmounts(style,1)};
 // Local metres in our model become millimetres about the orbital midpoint.
 return data=>{
  const delta=[0,0,0];
  for(let i=0;i<data.length;i+=6){
   delta.fill(0);
   planes(c,data[i]*1000,(data[i+2]-(girl?1.596:1.599))*1000,(data[i+1]-.072)*1000,delta);
   data[i]+=delta[0]*.001;data[i+1]+=delta[2]*.001;data[i+2]+=delta[1]*.001
  }
 }
}
})();
// Zhou Yu and Lin Xia share the campus uniform and its joint locations.
// Portraits, hair, embroidery and accessories are built once in metres.
// +Y looks at the listener; the origin is centred between the two shoes.
const CampusCrush=(()=>{
 const {min,max,abs,sin,cos,exp,sqrt,hypot,atan2,acos,PI}=Math,tau=PI*2;
 const unit=n=>min(1,max(0,n)),mix=(a,b,t)=>a+(b-a)*t;

 const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
 const norm=p=>{const l=hypot(...p)||1;return p.map(x=>x/l)};
 const blend=(p,q,t)=>p.map((x,i)=>mix(x,q[i],t));
 const tone=(c,k)=>c.map(x=>min(1,x*k)),bell=(x,r)=>exp(-((x/r)**2));
 const white=[.991,.98,.933],green=[.015,.344,.289],teal=[.04,.555,.44];
 const gold=[.98,.713,.284],ink=[.097,.072,.064],navy=[.042,.135,.186];
 const cache=new Map();
 function make(girl,low,portrait=false){
  const parts={},count=low?6:12;
  let out;
  const start=n=>out=parts[n]=[];
  const tri=(a,b,c)=>out.push(...a,...b,...c);
  const pt=(p,c,k=1)=>[...p,...tone(c,k)];
  function grid(w,h,sample){
   // At distance the entire eye is a few pixels wide. Keep both eyelids
   // and catchlights, but spend fewer segments on their curved outlines.
   if(low&&(out===parts.eyes||out===parts.smile)&&w>=12){
    w=Math.ceil(w*.67);h=Math.ceil(h*.64)
   }
   let prev;
   for(let i=0;i<=h;i++){
    const row=[];
    for(let j=0;j<=w;j++){
     row.push(sample(j/w,i/h,j,i));
     if(i&&j){tri(prev[j-1],prev[j],row[j]);tri(prev[j-1],row[j],row[j-1])}
    }
    prev=row
   }
  }
  function oval(x,y,z,w,d,h,c,n=count){
   if(portrait&&(out===parts.face||out===parts.eyes||out===parts.tail))n*=2;
   grid(n,max(3,n>>1),(u,v)=>{
    const p=(v-.5)*PI,s=sin(p),X=sin(u*tau)*cos(p),Y=cos(u*tau)*cos(p);
    return pt([x+w*X,y+d*Y,z+h*s],c,.875+.121*s+.105*Y-.066*X)
   })
  }
  function lock(points,radii,col,n=low?3:5,flat=1){
   const ring=points.map((p,j)=>{
    const a=points[max(0,j-1)],b=points[min(points.length-1,j+1)];
    const d=norm(b.map((x,k)=>x-a[k])),f=norm(cross(d,abs(d[1])>.83?[0,0,1]:[0,1,0]));
    return [p,f,cross(d,f)]
   });
   grid(n,points.length-1,(u,v,k,j)=>{
    const [p,A,B]=ring[j],a=cos(u*tau),b=sin(u*tau);
    return pt(p.map((x,l)=>x+radii[j]*(A[l]*a+B[l]*b*flat)),col,.925+.162*a+.196*b-.118*v)
   })
  }
  const skin=girl?[.993,.782,.674]:[.948,.713,.556],hair=girl?[.169,.114,.106]:[.086,.079,.093];
  const shade=girl?[.474,.247,.186]:[.38,.184,.128];
  // Width, sagittal radius and forward displacement through chin, orbital
  // rim and crown. The nose bridge and cheek planes are part of the skin.
  const profile=[
   [1.481,.003,.003,.069],[1.484,.018,.017,.064],[1.489,.034,.028,.061],[1.496,.047,.041,.053],[1.502,.055,.049,.046],
   [1.512,.063,.066,.03],[1.529,.072,.081,.018],[1.551,.079,.087,.013],
   [1.574,.085,.092,.009],[1.588,.086,.093,.007],[1.603,.084,.092,.006],
   [1.621,.084,.096,.006],[1.641,.086,.098,.004],[1.665,.087,.097,.001],
   [1.697,.073,.08,-.008],[1.725,.04,.046,-.014],[1.733,.003,.004,-.01]
  ];
  function shape(z){
   let k=1;while(k<profile.length-1&&profile[k][0]<z)k++;
   const p=profile[k-1],q=profile[k],t=unit((z-p[0])/(q[0]-p[0]));
   // Cubic sections give the chin and cheekbones a continuous tangent.
   // Account for nonuniform spacing of the more closely sampled jaw.
   const a=profile[max(0,k-2)],b=profile[min(k+1,profile.length-1)];
   function value(i){
    const m=(q[i]-a[i])/(q[0]-a[0]),n=(b[i]-p[i])/(b[0]-p[0]);
    return mix(p[i],q[i],t*t*(3-2*t))+(q[0]-p[0])*t*(1-t)*(m*(1-t)-n*t)
   }
   const jaw=bell(z-1.511,.045),cheek=bell(z-1.578,.042);
   const width=value(1)*(1-(girl?.174:.089)*jaw-(girl?.063:.051)*cheek);
   return [width,value(2),value(3)]
  }
  function features(x,z){
   const X=abs(x),tip=bell(x,.0127)*bell(z-1.561,.0112);
   return .0048*bell(X-.041,.023)*bell(z-1.574,.021)-.0067*bell(X-.032,.022)*bell(z-1.601,.017)
    +.0038*bell(X-.031,.025)*bell(z-1.619,.012)+.0034*bell(X-.033,.017)*bell(z-1.588,.005)
    +(girl?.012:.0145)*bell(x,.0125)*bell(z-1.585,.034)+(girl?.0128:.0158)*tip
    +.007*bell(x,.025)*bell(z-1.538,.013)+.004*bell(x,.022)*bell(z-1.501,.012)
    -.003*bell(x,.026)*bell(z-1.519,.0057)+.0016*bell(X-.021,.01)*bell(z-1.542,.019)
    +.008*bell(X-.012,.006)*bell(z-1.559,.006)
    -.0019*bell(X-.016,.0034)*bell(z-1.559,.008)+.002*bell(X-.003,.002)*bell(z-1.549,.006)
  }
  const surface=(x,z,d=0)=>{
   const [w,r,y]=shape(z),Y=sqrt(max(0,1-(x/w)**2));
   return [x,y+r*Y+features(x,z)*Y+d,z]
  };
  // Soft mid-face and diffuse nose shadow. All details sit on the same
  // continuous surface so they track a head turn at conversational distance.
  start('face');
  grid(portrait?182:low?28:68,portrait?127:low?20:49,(u,v)=>{
   const z=mix(1.481,1.733,v),[w,r,y]=shape(z),X=sin(tau*u),Y=cos(tau*u),x=X*w;
   const flush=bell(abs(x)-.045,.025)*bell(z-1.57,.017)*max(0,Y);
   const warmth=flush*(girl?.378:.183)+.163*bell(z-1.566,.011)*bell(x,.016)
    +.13*bell(z-1.614,.012)*bell(abs(x)-.038,.031)+.09*bell(z-1.593,.006)*bell(abs(x)-.034,.02);
   const jaw=bell(z-1.506,.021)*(.054+.03*abs(X));
   const c=blend(blend(skin,[1,.459,.379],warmth),[.742,.764,.904],jaw);
   const shaft=bell(x,.006)*bell(z-1.583,.021)*.040-.075*bell(x-.01,.006)*bell(z-1.567,.022);
   const chin=bell(x,.024)*bell(z-1.511,.012)*.063-.097*bell(x,.021)*bell(z-1.524,.005);
   const arch=bell(abs(x)-.035,.02)*bell(z-1.601,.017);
   const l=.81+.187*Y-.065*X+.054*bell(z-1.574,.025)-.141*bell(z-1.491,.015)
    -.07*arch-.113*bell(z-1.557,.004)*bell(x,.013)+shaft+chin
    -.087*bell(abs(x)-.027,.0035)*bell(z-1.541,.004)-.112*bell(z-1.655,.023);
   return pt([x,y+r*Y+features(x,z)*max(0,Y),z],c,l)
  });
  const eyeZ=girl?1.595:1.598;
  for(const d of [-1,1]){
   oval(.079*d,.003,1.573,.012,.02,.027,tone(skin,.935));
   oval(.086*d,.012,1.57,.005,.011,.016,tone(blend(skin,[.871,.573,.499],.43),.825),8);
   lock([[.086*d,.017,1.582],[.087*d,.005,1.594],[.089*d,-.008,1.58],[.088*d,-.007,1.566]],
    [.003,.004,.003,.001],tone(skin,.919),5);
   if(portrait){
    // Pinna: swept helix, inner fork, tragus and soft lobule.
    const curve=(u,dz=0)=>{
     const a=(u*1.77-.76)*PI,co=cos(a),si=sin(a);
     return [( .087+.0035*co+.0016*si)*d,.001-.013*si-.004*co,1.572+.0218*co+dz]
    };
    const arc=Array.from({length:36},(_,i)=>curve(i/35));
    lock(arc,arc.map((p,i)=>.0015+.0014*sin(i/35*PI)),tone(skin,.947),9);
    lock([[.09*d,.011,1.565],[.091*d,.006,1.569],[.091*d,-.003,1.58],[.09*d,-.003,1.586]],[.0009,.002,.0022,.0009],tone(skin,.962),8);
    oval(.09*d,.011,1.564,.003,.004,.005,tone(skin,.938),7)
   }
   // Nostril rim follows the actual alar surface in profile.
   grid(portrait?32:9,portrait?8:3,(u,v)=>{
    const f=cos(tau*u)*v;
    return pt(surface(d*(.0088+.0037*f),1.555+.0013*sin(tau*u)*v-.00031*f,.00039),blend([.246,.113,.091],skin,.13+.79*v**2))
   });
   const brow=(girl?1.618:1.621)+d*(girl?.0004:.00094);
   grid(portrait?48:16,portrait?7:3,(u,v)=>{
    const arc=(girl?.0062:.004)*sin(PI*u**1.28)-.0035*u;
    const w=(girl?.0041:.0064)*(.393+.39*sin(PI*u)+.32*sin(PI*u)**.36-.387*u**4);
    const p=surface(d*(.0123+.044*u),brow+arc+(v-.5)*w,.0026);
    return pt(p,blend(hair,skin,.16+.61*(v-.42)**2+.37*bell(u,.115)+.143*u**6))
   });
   if(portrait)for(let j=0;j<96;j++){
    const u=(j+.6)/97,drift=.014+.097*u+.012*sin(2.37*j),fuzz=.002*sin(j*2.17);
    grid(1,4,(s,t)=>{
     const l=u+t*drift;
     const arch=(girl?.0062:.004)*sin(PI*min(l,1)**1.28)-.0035*l;
     const z=brow+arch+(fuzz+(t-.49)*(girl?.0047:.0069))*sin(PI*u)**.49;
     const x=d*(.0123+.043*l+.00047*(s-.5)*(1-t*t));
     return pt(surface(x,z,.00291+.0003*sin(PI*t)),tone(hair,1.52+.49*sin(j)))
    })
   }
  }
  if(girl)oval(...surface(.049,1.578,.0012),.00096,.001,.001,blend(hair,skin,.34),6);
  // A curved smiling lower lid partly covers the iris. Subtle catch lights
  // stay on the same side in both eyes, independent of facial asymmetry.
  start('eyes');
  for(const d of [-1,1]){
   const w=girl?.0171:.0167,H=girl?.00765:.00672;
   function eye(u,v,forward=0){
    const x=d*(.032+w*u),z=eyeZ+(girl?.00147:.00028)*u+H*v;
    return surface(x,z,.00091+.00437*max(0,1-u*u)*(1-.16*v*v)+forward)
   }
   const lid=u=>max(0,1-u*u)**.789,upper=u=>lid(u)*(1.04+.095*u),lower=u=>-(girl?.57:.431)*lid(u);
   grid(portrait?46:16,portrait?12:6,(u,v)=>{
    const f=2*u-1;
    return pt(eye(f,mix(lower(f),upper(f),v)),[.996,.955,.935],.917-.31*v**3-.238*f**4)
   });
   grid(portrait?66:22,portrait?15:6,(u,v)=>{
    const f=sin(tau*u)*v*(girl?.0071:.00664)/w-.044,g=cos(tau*u)*v*(girl?.0071:.00664)/H+.203;
    const gold=girl?[.618,.369,.189]:[.476,.271,.141];
    const rays=portrait?.06*sin(19*tau*u)+.038*cos(31*tau*u):0;
    const c=blend([.112,.073,.068],gold,bell(v-.706,.212)*unit(.485-g*.707+rays));
    return pt(eye(f,max(lower(f),min(upper(f),g)),.00071),c,.94-.19*g)
   });
   for(const [u,v,k] of [[.161*d-.01,.45,.00111],[-.236*d-.01,-.19,.00047]]){
    const P=eye(u-.04,v,.00169);oval(...P,k,.00057,k,white,7)
   }
   // Broad light on the lid fold and a narrow darker root under each lash.
   grid(portrait?48:22,portrait?9:4,(u,v)=>{
    const f=1.967*u-.987;
    const warm=blend(skin,shade,.17+.065*sin(PI*u));
    return pt(eye(f,upper(f)+.042+1.07*v*lid(f),.00049),warm,.86+.237*sin(PI*v))
   });
   for(let j=0;j<(girl?6:3);j++){
    const f=.535+.071*j,corner=upper(f);
    const P=eye(f,corner+.071,.0022),Q=eye(f+.12,corner+.17,.0024),R=eye(f+.174,corner+(girl?.311:.246),.0026);
    lock([P,Q,R],[.00077,.00054,.00008],ink,4)
   }
   grid(portrait?54:23,portrait?4:2,(u,v)=>{
    const f=(girl?2.19:2.071)*u-1;
    const a=f<.82?upper(f):mix(upper(.82),girl?.231:.069,(f-.82)/(girl?.37:.251));
    return pt(eye(f,a+(.178+.113*u)*v*sin(PI*u)**.5,.002),ink,1+.275*v)
   });
   grid(portrait?41:14,portrait?3:1,(u,v)=>{
    const f=1.742*u-.886;
    return pt(eye(f,upper(f)+.51+.14*v,.0007),blend(skin,shade,.53*sin(PI*u)**.45))
   });
   grid(portrait?36:12,portrait?5:2,(u,v)=>{
    const f=1.982*u-.991;
    const lift=lower(f)+.014-v*.903*lid(f),p=eye(f,lift,.00061);
    p[1]-=v**1.4*.0041*lid(f);
    return pt(p,blend(skin,shade,(.218+.202*u**2)*bell(v-.08,.17)+.038))
   })
  }
  start('smile');
  const lips=girl?[.889,.511,.486]:[.849,.535,.475];
  for(const [a,b,c] of [[-1,-.24,lips],[-.24,.31,girl?[.586,.241,.205]:[.597,.281,.22]],[.31,1,tone(lips,.893)]]){
   grid(portrait?62:22,portrait?7:3,(u,v)=>{
    const f=u*2-1,x=f*(girl?.023:.0254),h=mix(a,b,v),w=max(0,1-f*f);
    const arc=(girl?.0053:.00458)*f*f+(girl?-.00045:.00066)*f;
    const bow=bell(abs(f)-.25,.147)*max(0,h)**2;
    const z=1.534+arc+.00625*w*h+.00165*bow;
    const color=blend(blend(c,[.459,.177,.138],.46*f**2),skin,.36*abs(h)**3+.14*f**4);
    return pt(surface(x,z,.00069+w*(.0024+.00137*bell(abs(h)-.52,.28))*(1-abs(h)**3)),color,.91+.21*bell(h+.66,.31)*w)
   })
  }
  grid(portrait?60:22,portrait?3:1,(u,v)=>{
   const f=2*u-1,arc=(girl?.0053:.00458)*f*f+(girl?-.00045:.00066)*f;
   const z=1.534+arc+(.00082*v)*(1-f*f);
   return pt(surface((girl?.023:.0254)*f,z,.0041),[.401,.157,.14])
  });
  start('hair');
  // The hairline dips behind each ear and follows the neck. Preserve a
  // shorter swept section above the ear instead of cutting a horizontal cap.
  function line(a){
   const x=cos(a),front=max(0,x),back=max(0,-x);
   return 1.581+(girl?.09:.094)*front**1.48-(girl?.047:.027)*back**.76+(!girl?.009*bell(x-.04,.26):0)
    -.021*(1-exp(-back*7))+.012*bell(x-.029,.14)
    +.0021*sin(11*a)+.0017*sin(5*a)+.0011*cos(19*a)
  }
  function crown(a,t){
   const low=line(a)-1.632,phi=mix(Math.asin(low/(low<0?.146:.115)),PI/2,t);
   const h=sin(phi),ring=cos(phi),c=cos(a),s=sin(a),back=max(0,-c);
   const rough=ring*(.00113*sin(13*a+6*h)+.00081*cos(19*a-5*h)+.00062*cos(37*a+3*h));
   const d=(girl?.096:.092)*ring+rough,y=(girl?.117:.112)*ring+rough;
   const lift=girl?0:(.009-.013*bell(d*s-.008,.016)+.0031*sin(a*9+.4))*bell(h-.855,.293)*ring*1.82;
   const neck=unit((-h-.25)*1.65)*back;
   return [d*s*(1-.23*neck)-.003*h,-.005+y*c-.011*h+.012*neck,1.632+(h<0?.146:.115)*h+.003*max(0,h)**8+rough+lift]
  }
  grid(portrait?108:low?24:58,portrait?23:13,(u,v)=>{
   const a=tau*u;
   const grain=.092*cos(39*a+3*v)+.075*sin(21*a+7*v)+.051*cos(11*a-4*v);
   return pt(crown(a,v),hair,.712+.24*v+grain+.228*bell(v-.4,.207))
  });
  // Arc ribbons are sampled directly on the scalp, including their edges.
  // Short overlapping ends break up the silhouette from every direction.
  if(!low){
   const count=portrait?302:64;
   for(let i=0;i<count;i++){
    const n=sin(18.193*i+.98),m=sin(i*4.594),p=cos(i*2.399);
    const a=tau*(i+.17*n)/count,back=-cos(a),side=sin(a);
    const ear=bell(back,.158),front=unit(-back);
    const short=i%3===1,start=short?.5+.14*m:.966+.021*n;
    const tip=(short?-.033:.156+.169*p)-.017*n+.027*ear+(girl?.029:.006)*front;
    const width=(portrait?.041:.094)*(.84+.31*n)*(short?.82:1);
    grid(2,portrait?15:10,(u,v)=>{
     const t=mix(start,tip,v),h=sin(PI*v),k=2*u-1;
     const spread=width*(h**.85+.009)*k;
     const sweep=girl?side*t*(.765+.193*back):-.42*side*t*sqrt(t*t+.016)+.084*sin(t*6+a);
     const angle=a+sweep+spread+.054*sin(4*t+6*a)+.022*sin(8*t+2.1*i)+.019*m*t;
     const [x,y,z]=crown(angle,t);
     const fuzz=(short?.0024:.0037)*(.89+.32*p)*h**.59*(1-.87*k*k)+.00032;
     const gloss=bell(t-.51+.083*cos(8*a),.089);
     const shade=1.107+.32*n+.158*m+.296*gloss+.215*t-.195*k*k-.056*k;
     return pt([x+fuzz*sin(angle),y+fuzz*cos(angle),z+fuzz*(t-.12)],hair,shade)
    })
   }
  }
  // Tapered curved ribbons follow separate partings, rather than radial
  // spikes. One profile per lock with a satin band and coloured underside.
  function strand(keys,width,c,phase){
   const curve=t=>{
    const k=min(keys.length-2,Math.floor(t*(keys.length-1))),u=t*(keys.length-1)-k;
    const a=keys[max(0,k-1)],b=keys[k],p=keys[k+1],q=keys[min(keys.length-1,k+2)];
    return p.map((x,j)=>mix(b[j],x,u*u*(3-2*u))+.5*u*(1-u)*((1-u)*(x-a[j])-u*(q[j]-b[j])))
   };
   const fine=width<.004;
   grid(portrait?(fine?4:8):low?3:5,portrait?20:low?6:13,(u,v)=>{
    const [x,y,z]=curve(v),a=curve(max(0,v-.017)),b=curve(min(1,v+.017));
    const dx=b[0]-a[0],dz=b[2]-a[2],l=hypot(dx,dz)||.01;
    const w=width*(sin(PI*v**(girl?.775:.862))**(girl?1.398:1.21)+.003),k=2*u-1;
    const flow=cos(13*u+phase+.45*sin(v*6))*.063+sin(23*u+phase*1.7+v*1.4)*.068;
    const edge=k*w+.00126*sin(phase*1.07+v*7)*v;
    const gloss=.189*bell(v-.39+.077*sin(phase*4)+.042*k,.181);
    let X=x+edge*dz/l,Z=z-edge*dx/l,Y=y+.235*w*(1-k*k);
    const h=(Z-1.632)/(Z<1.632?.146:.117),r=hypot((X+.003*h)/.095,(Y+.005+.011*h)/.117,h);
    const limit=(girl?1.019:1.116)+.012*sin(phase*2.619+v*6)+2.56*w;
    const t=min(1,limit/r);
    X*=t;Y=(Y+.005)*t-.005;Z=(Z-1.632)*t+1.632;
    return pt([X,Y,Z],c,.91+.172*sin(PI*u)-.104*v+gloss+flow)
   })
  }
  if(girl){
   for(const d of [-1,1])for(let k=0;k<(low?4:10);k++){
    const t=k/(low?3:9),D=d*(.081+.013*t);
    strand([[.015*d,-.012,1.743],[.025*d,.046,1.724],[.04*d,.081,1.698],
     [(.06+.021*t)*d,.089-.029*t,1.669-.022*t],[D,.063-.04*t,1.622-.051*t],[.092*d,-.005,1.577-.043*t]],
     .011,tone(hair,1.001+.317*sin(k*2.41)**2),k)
   }
   for(const d of [-1,1])for(let k=0;k<4;k++){
    const w=.0038*k+.001*d;
    strand([[.017*d,.074,1.704],[.032*d,.104,1.679],[d*(.056+w),.108-w,1.652],
     [d*(.069+w),.089-w,1.611],[d*(.064+w),.081-w,1.585+.003*k],[d*(.073+w),.055,1.54+.011*k+.005*d]],
     .0043-.00092*k,tone(hair,1.055+.147*k),k)
   }
  }else{
   // A shallow central part, short tapered temples and two airy swept
   // sections. The ends turn back independently and leave an open notch.
   for(const d of [-1,1]){
    const N=low?7:portrait?24:16;
    for(let i=0;i<N;i++){
     const u=(i+.3)/N,m=sin(i*8.377+d*2.3),p=cos(i*4.116+d*.74);
     const r=.009+.003*p,layer=i%3===0?.012:0;
     const side=.094-.009*d,opening=.0056+(d<0?.002:0);
     const end=.008+d*(opening+(side-opening)*u**.905+.0037*m);
     const tip=1.626+.028*bell(u,.097)-.015*u**3+.0087*m+.002*d+layer-.0064*p;
     const lateral=1-(end/.107)**2;
     const root=.007+d*(.001+.014*u);
     const X=.008+d*(.034+.064*u);
     const pts=[
      [root,-.031+.012*p,1.731+.005*p],
      [root+d*.003,.014,1.748-.011*u+.005*m],
      [.008+d*(.021+.021*u),.052-.023*u,1.75-.016*u+.005*p],
      [.008+d*(.04+.038*u),.093-.055*u,1.727-.025*u+.007*m],
      [X+.003*p,.124-.071*u,1.687-.023*u+.008*p],
      [mix(end,X,.43)+d*.002*p,.131*sqrt(max(.09,lateral))-.007,tip+.016+.005*p],
      [end,.121*sqrt(max(.09,lateral))-.008+.005*m,tip]
     ];
     strand(pts,r,tone(hair,1.21+.24*m+.24*p+.14*layer/.012),i+d);
     if(portrait){
      for(let k=0;k<3;k++){
       const offset=.0035*sin(4.673*k+.284+i);
       const hairline=pts.map(([x,y,z],j)=>[x+offset*(.52+.12*j)+.001*sin(i+j+k),y+.0028+.0023*p+.001*k,z+.0014*k+.0043*cos(i+j*.86+k)*j/6]);
       strand(hairline,.00067+.00024*k,tone(hair,1.55+.26*k+.33*p),i*3+k)
      }
     }
    }
   }
   for(const d of [-1,1])for(let k=0;k<6;k++){
    const t=k/5;
    strand([[.035*d,-.026,1.736],[.075*d,.023,1.713],[d*(.084+.012*t),.042,1.683-.018*t],
     [.089*d,.042-.031*t,1.641+.011*t],[d*(.082+.009*t),.058-.031*t,1.591+.04*t]],
     .0095,tone(hair,1.127+.296*sin(8*t)),k)
   }
  }
  if(!girl&&!low)for(const d of [-1,1]){
   for(let i=0;i<(portrait?12:4);i++){
    const t=i/(portrait?12:4),q=sin(2.173*i),h=1.624+.0085*q+.013*bell(t,.21),p=.006+d*(.006+t*.038);
    strand([[.007,-.002,1.735],[.008+.017*d,.057,1.736+.004*q],
      [.007+.038*d,.104,1.708+.004*q],[p+.016*d,.114,1.677+.003*q],
      [p-d*.001,.117,h+.01],[p+.002*d,.111,h]],.0018+.00113*q,tone(hair,1.21+.31*t),i+d)
   }
  }
  if(!low)for(const d of [-1,1]){
   for(let k=0;k<9;k++){
    const u=k/8,f=.0047*sin(k*11);
    const first=[.051*d,.026,1.721];
    strand([first,[d*(.079+.006*u),.026,1.688+f],[d*(.094+f),.032-.041*u,1.638+f],
     [d*(.081+.015*u),.047-.045*u,1.589+.029*u+f]],.00117+.00061*u,tone(hair,1.07+.49*u),k);
    if(girl){
     strand([[.017*d,.048,1.717],[d*(.036+.02*u),.099-.013*u,1.684+f],
      [d*(.054+.027*u+f),.104-.038*u,1.648+f],[d*(.073+.017*u),.077-.033*u,1.581+.046*u+f]],
      .0011+.0013*u,tone(hair,1.14+.58*u),k)
    }else{
     const x=.008+(.022+.058*u)*d;
     strand([[.008,.006,1.742],[x*.51+.02*d,.084-.015*u,1.727+f],
      [x+.012*d,.122-.036*u*u,1.679+f],[x+.005*d,.129-.032*u*u,1.659-.012*u+f],
      [x-.001*d,.124-.029*u*u,1.647+.009*sin(k*2.17)-.018*u**3-.004*d]],
      .00128+.00148*u,tone(hair,1.18+.368*u),k)
    }
   }
  }
  if(portrait)for(const d of [-1,1])for(let k=0;k<13;k++){
   const m=k/12,t=sin(11.618*k+d);
   const a=d*(.12+1.26*m+.042*t);
   const points=[.921,.811,.663,.47,.26,.11,.017].map(v=>{
    const b=a+.058*sin(5*v+k*2.1)+d*.45*(1-v);
    const [x,y,z]=crown(b,v);
    const offset=(.003+.0012*t)*sin(PI*v);
    return [x+offset*sin(b),y+offset*cos(b),z+.3*offset]
   });
   strand(points,.00091+.00039*(.5+.5*t),tone(hair,1.319+.308*cos(k*2.31)),k)
  }
  if(portrait)for(let j=0;j<(girl?17:36);j++){
   const n=sin(17.12*j),q=cos(2.363*j),d=j%2?1:-1;
   const g=j/(girl?16:35);
   const a=girl?d*(.57+.78*g):-.87+1.84*g;
   const fold=girl?.23*d:(a<.09?-.21:.272);
   const points=[.89,.72,.5,.33,.153,.029,(girl?-.016:-.056)-.032*n].map(v=>{
    const b=a-fold*v+.046*sin(5*v+3*a)+q*.018;
    const [x,y,z]=crown(b,v);
    const lift=(.0035+.0015*q)*bell(v-.32,.35)+.001;
    return [x+lift*sin(b),y+lift*cos(b),z+.0011*n]
   });
   strand(points,.00146+.00061*q,tone(hair,1.408+.423*n),j)
  }
  if(girl){
   // A five-petal kapok clip sits on the swept hair, not the moving tail.
   // Its pins, petal folds and stamens follow the same local scalp frame.
   const base=crown(.886,.152),normal=norm([.81,.562,.323]);
   const across=norm(cross(normal,[0,0,1])),up=cross(across,normal);
   function mount(x,y,z){
    return base.map((v,i)=>v+across[i]*x+up[i]*y+normal[i]*(.0048+z))
   }
   lock([mount(-.012,-.009,-.005),mount(0,0,-.001),mount(.014,.008,-.004)],
    [.0019,.0031,.0017],gold,low?3:6);
   const red=[.79,.115,.076],orange=[1,.378,.186],amber=[1,.678,.152];
   for(let j=0;j<5;j++){
    const a=tau*j/5+.164,r=.0143+.0012*sin(j*2.29);
    grid(portrait?12:low?2:4,portrait?14:low?3:6,(u,v)=>{
     const k=2*u-1,s=r*v,t=.00664*k*sin(PI*v**1.39)**.514;
     const h=.0026*sin(PI*v)+.0028*k*k*sin(v*PI)+.0013*v*sin(4*j);
     return pt(mount(s*cos(a)-t*sin(a),s*sin(a)+t*cos(a),h),
      blend(red,orange,.32+.56*v+.107*k),.901+.193*k*k+.069*sin(j))
    })
   }
   oval(...mount(0,0,.0033),.00364,.00363,.0038,amber,portrait?14:low?5:8);
   if(!low)for(let j=0;j<(portrait?13:6);j++){
    const a=j*tau/(portrait?13:6),s=.0045+.00082*cos(7*j);
    const tip=mount(s*cos(a),s*sin(a),.0052+.0007*sin(j));
    lock([mount(0,0,.0027),tip],[.00035,.00051],gold,portrait?5:3);
    if(portrait)oval(...tip,.00057,.00059,.00058,[1,.851,.41],6)
   }
  }
  start('tail');
  if(girl){
   const sections=portrait?27:low?6:11;
   for(let j=0;j<(portrait?34:low?6:12);j++){
    const a=j*2.399;
    const p=[],r=[],fine=j>=22;
    for(let i=0;i<=sections;i++){
     const t=i/sections,s=sin(t*PI),k=a+t*1.669+.21*sin(tau*t+a);
     const width=(fine?.023:.015)+s*(fine?.018:.008);
     const x=.013+.126*(1-exp(-3.15*t))+.012*sin(t*6.5-.76)+width*sin(k);
     const y=-.093-.083*(1-exp(-5.6*t))-.014*t+.016*sin(8*t)+width*cos(k);
     const z=1.698+.023*sin(5.73*t)-.347*t**1.55+.036*t*t*sin(a);
     const size=fine?.00131+.00039*sin(a):.009+.009*bell(t-.395,.279)+.0024*sin(a);
     p.push([x,y,z]);r.push(size*(1-t**3.14)+.00022)
    }
    lock(p,r,tone(hair,.953+.416*(j%4)/3+(fine?.243:0)),fine?4:portrait?9:low?4:6)
   }
   // A soft jade tie wraps the gathered hair with two gently twisting ends.
   oval(.042,-.123,1.698,.037,.029,.028,green,portrait?13:low?5:10);
   for(const d of [-1,1]){
    grid(portrait?11:low?2:4,portrait?23:low?6:10,(u,v)=>{
     const k=2*u-1,a=1.02*sin(5*v+d)+.621*d;
     const w=k*(.0085+.0029*sin(PI*v)),fold=.0021*cos(k*PI+4*v);
     const x=.038+.101*(1-exp(-3.8*v))+.039*d*sin(PI*.68*v)+w*cos(a);
     const y=-.129-.052*sin(v*PI*.74)-.016*d*v+.029*sin(7*v)+w*sin(a)+fold;
     const z=1.703-(.134+.018*d)*v**1.59+.012*sin(5*v)+.006*abs(k)*v**9;
     const silk=blend(green,teal,.57+.379*cos(a+2.8*k));
     return pt([x,y,z],blend(silk,gold,.45*k**12),1.065-.152*v+.107*sin(k*3-v*7))
    })
   }
  }
  start('shirt');
  if(girl){
   // Separate sewn panels, lofted in the uniform's local frame. The cloth
   // hangs from the shoulder seam and keeps ease across the front and hem.
   const sections=[
    [.818,.168,.122,.115],[.85,.169,.122,.111],[.903,.151,.112,.100],
    [.972,.137,.106,.089],[1.031,.132,.108,.081],[1.092,.132,.117,.081],
    [1.153,.14,.136,.084],[1.206,.149,.157,.086],[1.25,.154,.163,.086],
    [1.294,.15,.151,.084],[1.328,.149,.124,.081],[1.36,.153,.103,.076],
    [1.391,.146,.081,.069],[1.408,.111,.071,.062],[1.423,.072,.061,.055],[1.430,.052,.05,.049]
   ];
   // Width, throat and nape are independent. Flare beneath the jaw and
   // ease into the shoulders under the folded collar.
   const neckline=[
    [1.395,.064,.063,.058],[1.416,.054,.055,.052],[1.431,.048,.049,.045],
    [1.45,.041,.044,.039],[1.465,.0385,.043,.036],[1.473,.038,.045,.035],
    [1.479,.0385,.05,.035],[1.484,.039,.061,.036],[1.495,.04,.064,.038],
    [1.507,.043,.058,.042],[1.522,.045,.053,.049],[1.548,.044,.051,.051]
   ];
   function section(z,rows=sections){
    let i=1;
    while(i<rows.length-1&&z>rows[i][0])i++;
    const a=rows[max(0,i-2)],b=rows[i-1],c=rows[i],d=rows[min(rows.length-1,i+1)];
    const dz=c[0]-b[0],s=unit((z-b[0])/dz);
    const at=k=>mix(b[k],c[k],s*s*(3-2*s))+s*(1-s)*dz*((1-s)*(c[k]-a[k])/(c[0]-a[0])-s*(d[k]-b[k])/(d[0]-b[0]));
    return [at(1),at(2),at(3)]
   }
   const polo=(a,z,raise=0)=>{
    const [w,front,back]=section(z),W=sin(a),D=cos(a);
    const x=w*W;
    const fold=.0031*bell(z-.975,.132)*sin(9*a+11*z+.73*sin(25*z))+
     .0024*bell(z-.91,.065)*sin(107*z+3.6*W)+.0025*sin(17*a+9*z)*bell(z-1.128,.211)*W*W+
     .0026*bell(z-1.373,.051)*cos(12*a+19*z);
    const drop=bell(z-.818,.043)*(.0075*cos(2*a)+.003*sin(6*a)+.002*cos(9*a));
    const drape=fold*(1-.55*max(0,-D));
    return [x+(drape+raise)*W,D*((D>0?front:back)*(1+.146*W*W)+drape+raise),z-drop]
   };
   const frontAt=(x,z,t=0)=>polo(Math.asin(max(-.999,min(.999,x/section(z)[0]))),z,t);
   const field=[.938,.951,.917],rib=[.012,.377,.302];
   const segments=portrait?112:low?20:36,rows=portrait?69:low?13:22;
   grid(segments,rows,(u,v)=>{
    const a=tau*u,z=mix(.818,1.43,v),w=sin(a),d=cos(a),s=abs(w);
    const side=s>.967, stripe=z>1.35&&s>.766;
    const c=stripe?teal:side?green:field;
    const k=.957+.046*d-.04*w+.026*sin(z*16+a)*s-.083*bell(z-1.393,.028)*max(0,d);
    return pt(polo(a,z),c,k)
   });
   grid(segments,2,(u,v)=>pt(polo(u*tau,.818+.011*v,.001),field,.884+.095*v));
   grid(portrait?72:low?12:24,portrait?42:low?8:16,(u,v)=>{
    const a=u*tau,d=cos(a),s=sin(a),z=1.395+.153*v;
    const [w,front,back]=section(z,neckline);
    const tendon=.0015*bell(z-1.463,.032)*bell(abs(s)-.73,.18)*max(0,d);
    const light=.921+.049*d-.027*s-.142*bell(z-1.49,.024)-.072*bell(z-1.421,.017);
    return pt([(w+tendon)*s,(d>0?front:back)*d+tendon,z],skin,light)
   });
   // Ease the band inward to the neck and roll the edge back inside.
   grid(portrait?76:low?14:32,portrait?14:low?4:7,(u,v)=>{
    const a=u*tau,d=cos(a),turn=unit((v-.72)/.28),r=.067-.012*v-.016*turn*turn;
    return pt([r*sin(a),.003+r*d,1.407+.042*v-.012*turn*turn-.023*max(0,d)**4],rib,.83+.16*v+.056*d-.19*turn)
   });
   for(const d of [-1,1]){
    const lapel=(u,v)=>{
     const a=.087+1.65*u;
     const neck=[d*.056*sin(a),.003+.056*cos(a),1.438-.026*max(0,cos(a))**4];
     const e=[d*(.002+.05*min(1,u/.42)+.042*unit((u-.42)/.58)),.119-.014*u-.112*unit((u-.42)/.58)**1.44,1.37-.023*sin(PI*unit(u/.79))+.029*u**2];
     const p=blend(neck,e,v);p[1]+=.006*sin(PI*v);p[2]+=.004*sin(PI*v);return p
    };
    grid(portrait?38:low?6:11,portrait?11:3,(u,v)=>pt(lapel(u,v),blend(teal,rib,.39+.42*u),1-.1*v+.04*sin(PI*u)));
    grid(portrait?38:low?6:11,1,(u,v)=>{
     const p=lapel(u,.923+.036*v);p[1]+=.0008;p[2]+=.0007;return pt(p,white,.938)
    });
    if(!low)grid(2,portrait?52:14,(u,v)=>pt(polo(d*(1.324+.019*u),.83+.511*v,.0014),teal,.82+.17*u))
   }
   grid(3,portrait?24:7,(u,v)=>pt(frontAt(.021*(u-.5),1.252+.142*v,.0015),[.903,.927,.9],.968+.035*sin(PI*u)));
   for(let k=0;k<3;k++){
    const f=frontAt(0,1.279+.038*k,.004);
    oval(...f,.00432,.0021,.00432,white,portrait?14:5)
   }
   // Keep the school emblem attached to the front panel as it curves.
   const badge=(a,b,h)=>frontAt(-.077+.018*(a+b),1.304+.018*(a-b),h);
   for(const [r,h,c] of [[1,.0028,gold],[.922,.0039,rib]])
    grid(portrait?13:3,portrait?13:3,(u,v)=>pt(badge((2*u-1)*r,(2*v-1)*r,h),c,.96+.035*u));
   const path=[[.000,.015],[.01,.005],[-.01,-.003],[.001,-.014]];
   lock(path.map(([x,z])=>frontAt(x-.077,1.304+z,.0066)),[.002,.0036,.0034,.0015],[.893,.194,.117],5);
   lock([frontAt(-.09,1.299,.0066),frontAt(-.079,1.292,.0066)],[.0016,.0012],white,4);
   if(!low){
    const pos=frontAt(.077,1.303,.004);
    lock([[.091,frontAt(.091,1.264)[1]+.003,1.264],pos],[.0017,.0012],gold,5);
    for(let i=0;i<5;i++){
     const a=tau*i/5;
     oval(...frontAt(.077+.006*sin(a),1.303+.007*cos(a),.005),.0041,.0025,.0047,white,8)
    }
    oval(pos[0],pos[1]+.005,pos[2],.003,.0018,.003,gold,7)
   }
  }else{
  grid(portrait?64:24,2,(u,v)=>{
   const a=tau*u,r=.084-(girl?.027:.022)*v;
   return pt([r*sin(a),r*cos(a),1.426+.025*v],teal,.77+.098*cos(a)-.084*sin(a))
  });
  // Contrasting jersey tape and a layered enamel magnolia pin on the right.
  for(const d of [-1,1]){
   // Folded, rounded polo collar. The seam tracks the curved edge.
   const collar=(u,v)=>[d*(.002+.10*u-.055*u*v+.007*v),.076+.016*(1-u)+.038*v+.009*sin(PI*u)+.011*u*v,1.444-.006*u-.05*v-.032*v*u+.003*sin(PI*u)];
   grid(portrait?32:8,portrait?10:3,(u,v)=>pt(collar(u,v),blend(green,teal,.22+.39*(1-v)),.89+.096*sin(PI*u)+.058*v));
   const edge=Array.from({length:12},(_,i)=>collar(1,i/11));
   lock(edge,Array(12).fill(.00174),white,5);
  }
  for(let i=0;i<out.length;i+=6){
   const [x,y]=fit35(out[i],out[i+1],out[i+2],girl,'shirt');
   out[i]=x;out[i+1]=y
  }
  }
  // A hanging journal. The fingers curl over the top edge, so that the
  // elbow and shoulder can stay relaxed and the book clears the shirt.
  start('book');
  if(girl){
   const navy=[.061,.268,.315],paper=[.945,.88,.697],trim=[.188,.517,.522];
   const panel=(x,y,z,sx,sy,sz,c)=>{
    const P=(a,b,h)=>[x+sx*a,y+sy*b,z+sz*h];
    for(const i of [0,1]){
     grid(1,1,(u,v)=>pt(P(i,u,v),c,.968-.09*i));
     grid(1,1,(u,v)=>pt(P(u,i,v),c,.864+.15*i));
     grid(1,1,(u,v)=>pt(P(u,v,i),c,.741+.254*i))
    }
   };
   panel(-.009,-.084,-.276,.018,.172,.228,paper);
   for(const x of [-.012,.009])panel(x,-.087,-.278,.003,.177,.234,navy);
   panel(-.013,-.088,-.278,.026,.011,.234,trim);
   panel(-.014,-.07,-.278,.001,.002,.234,gold);
   panel(-.014,-.036,-.137,.001,.097,.038,paper);
   for(let i=0;i<2;i++)panel(-.015,-.024,-.125+i*.009,.001,.057+.016*i,.002,navy);
   panel(.002,-.061,-.299,.001,.008,.044,[.812,.255,.14]);
   oval(-.006,-.002,-.027,.023,.035,.034,skin,portrait?18:8);
   for(let j=0;j<4;j++){
    const y=(j-1.5)*.015-.003,h=[.07,.083,.087,.08][j];
    lock([[-.019,y,-.027],[-.024,y,-.044],[-.023,y,-h+.011],[-.018,y,-h]],
     [.009,.0082,.0074,.0059],skin,portrait?10:5);
    oval(-.018,y,-h,.0058,.006,.006,skin,portrait?10:5)
   }
   lock([[.008,.016,-.019],[.021,.024,-.033],[.021,.034,-.054],[.017,.038,-.068]],[.011,.01,.009,.006],skin,portrait?12:5);
   oval(.017,.038,-.068,.006,.0065,.0064,skin,portrait?10:5)
  }
  start('openHand');
  oval(0,0,.038,.037,.022,.056,skin,10);
  for(let i=0;i<4;i++){
   const x=(i-1.5)*.0162,X=x*1.44,Z=[.133,.146,.142,.119][i];
   lock([[x,0,.058],[x*1.07,0,.086],[X*.93,.005,Z-.02],[X,.009,Z]],[.01,.009,.008,.006],skin,7);
   oval(X,.009,Z,.006,.006,.0065,skin,6)
  }
  lock([[-.02,0,.028],[-.043,.005,.05],[-.056,.017,.075]],[.015,.011,.008],skin,7);
  oval(-.056,.017,.075,.008,.007,.007,skin,6);
  start('band');
  if(!girl){
   for(const [h,t,c] of [[.036,.052,green],[.04,.006,white],[.076,.005,gold]]){
    grid(16,1,(u,v)=>pt([.039*cos(tau*u),.04*sin(tau*u),h+v*t],c,.91+.15*sin(tau*u)))
   }
  }
  const turn=plane35(girl);
  for(const name of ['face','eyes','smile'])turn(parts[name]);
  // Keep the hidden temporal scalp beneath the swept hair at grazing
  // angles. Leave the visible forehead and face landmarks unaffected.
  if(!girl){
   const q=parts.face;
   for(let j=0;j<q.length;j+=6){
    if(q[j+2]<1.635)continue;
    const w=ease35(1.635,1.66,q[j+2])*ease35(.026,.057,abs(q[j]));
    q[j]*=1-.089*w;q[j+1]*=1-.039*w
   }
  }
  const packed={};
  for(const [k,data] of Object.entries(parts))packed[k]=new Float32Array(data);
  return packed
 }
 // Fit each uniform in bind space. Keep pivots and the soles of the shoes
 // fixed, so every pose, even a raised foot, uses the original gait.
 function fit35(x,y,z,girl,part,neck=false){
  if(part==='shirt'){
   if(neck){
    const r=(girl?.697:.846)*(1-.08*bell(z-1.462,.031));
    return [x*r,y*r+.004,z]
   }
   const waist=bell(z-1.036,.15),shoulder=bell(z-1.36,.14);
   const w=girl?.917:.961-.057*waist+.004*shoulder;

   const fold=bell(z-.998,.158)*(.0032*sin(75*x+13*z)+.0029*sin(116*x-10*z+2.5*sin(z*17)));
   return [x*w,y*(1-(girl?.11:.051)*waist)+fold*unit((abs(y)-.04)*16)*Math.sign(y),z]
  }
  if(part==='leg'){
   const r=girl?.871:.956;
   return [Math.sign(x)*.096*(1-r)+x*r,y*r,z]
  }
  if(part==='arm'){
   const r=girl?(.68+.076*bell(z-.77,.067)):.922;
   return [Math.sign(x)*.217*(1-r)+x*r,y*r+.013*(1-r),z]
  }
  if(part==='sleeve'){
   const r=girl?(.718+.013*bell(z-1.36,.058)):.892;
   const axis=.217-.05*unit((z-1.22)/.189);
   if(girl)z+=.019*bell(z-1.169,.055)-.019*bell(z-1.438,.054);
   return [Math.sign(x)*axis*(1-r)+x*r,y*r+.013*(1-r),z]
  }
  return [x,y,z]
 }
 const fits35=new Map();
 function tailor35(g,girl,n,range,hd){
  const [start,count]=range||g.table[n],id=[+girl,start,count,+hd,+!!g.albedo].join(':');
  if(fits35.has(id))return fits35.get(id);
  const q=g.data,part=n.startsWith('shirt')?'shirt':n.startsWith('sleeve')?'sleeve':n.startsWith('hand')?'arm':count===540?'shoe':'leg';
  const pool=new Map(),tris=[];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  for(let i=start*15;i<(start+count)*15;i+=15){
   const color=[q[i+12],q[i+13],q[i+14]],skin=color[0]>.63&&color[1]<.76&&color[2]<.56&&color[1]>.45;
   const c=skin?(girl?[.958,.752,.611]:[.921,.658,.48]):color;
   const vs=[];
   for(let j=i;j<i+9;j+=3){
    const p=fit35(q[j],q[j+1],q[j+2],girl,part,skin&&q[j+2]>1.4);
    const key=p.map(x=>Math.round(x*1e5)).join(',');
    if(!pool.has(key))pool.set(key,{p,adj:[]});
    vs.push(pool.get(key))
   }
   const base=norm(cross(sub(vs[1].p,vs[0].p),sub(vs[2].p,vs[0].p)));
   const tri={base,vs,c};
   for(const v of vs)v.adj.push(tri);
   tris.push(tri)
  }
  const curved=hd&&part!=='shoe',buf=[];
  function midpoint(a,b){
   const vec=sub(b.p,a.p),da=dot(a.n,vec),db=dot(b.n,vec);
   const p=a.p.map((x,k)=>(x+b.p[k])*.5+.117*(db*b.n[k]-da*a.n[k]));
   return {p,c:blend(a.c,b.c,.5)}
  }
  const send=(...vs)=>{for(const v of vs)buf.push(...v.p,...v.c)};
  for(const {base,vs,c} of tris){
   const [a,b,d]=vs.map(v=>{
    let N=[0,0,0],C=[0,0,0],m=0;
    for(const t of v.adj){
     if(dot(base,t.base)<.57)continue;
     for(let i=0;i<3;i++)N[i]+=t.base[i];
     if(hypot(...sub(t.c,c))>.164)continue;
     for(let i=0;i<3;i++)C[i]+=t.c[i];
     m++
    }
    const u=norm(N),shading=g.albedo?1:.818+.063*u[2]+.184*max(0,.43*u[0]+.69*u[1]+.57*u[2]);
    return {p:v.p,n:u,c:tone(m?C.map(x=>x/m):c,shading)}
   });
   if(!curved){send(a,b,d);continue}
   const ab=midpoint(a,b),bd=midpoint(b,d),da=midpoint(d,a);
   send(a,ab,da,ab,b,bd,da,bd,d,da,ab,bd)
  }
  const result=new Float32Array(buf);
  fits35.set(id,result);return result
 }
 const ease35=(a,b,x)=>{const s=unit((x-a)/(b-a));return s*s*(3-2*s)};
 // The seven extreme points of the trainer sole in its sagittal plane.
 // Roll about the vertex touching the ground. Changing contact vertices
 // preserves the ankle's world translation as well as its height.
 const sole35=[[.052,.076],[.068,.07278460955],[.117779455,.064],[.136,.052]];
 function foot35(angle){
  const f=abs(angle),sign=angle<0?-1:1;
  let prev=0,travel=0;
  for(let i=0;i<sole35.length;i++){
   const [dy,h]=sole35[i],p=sign*.052-(i?dy:0),next=sole35[i+1];
   const end=next?min(f,atan2(h-next[1],next[0]-(i?dy:0))):f;
   travel+=sign*(p*(cos(prev)-cos(end))+h*(sin(prev)-sin(end)));
   if(end===f)return {height:h*cos(f)-p*sin(f),travel};
   prev=end
  }
 }
 function rig(r,t,scale=r.sex==='girl'?.939:1.011){
  const {x,y,z,a}=r,m=unit(r.motion||0),phase=((r.cycle||0)/tau%1+1)%1;
  const stride=1.39,upper=hypot(.377,.01),lower=hypot(.391,.01),legs=[];
  const talk=unit(+r.talking||0),nod=unit(r.nod||0),photo=unit(r.photo||0);
  const remaining=r.stopDistance,stop=Number.isFinite(remaining)&&remaining>=0&&remaining<=stride*.46;
  let hip=mix(.846-.002*sin(t*2.47),.792-.032*cos(4*PI*(phase+.027)),m);
  for(const d of [-1,1]){
   const u=(phase+(d===1?.5:0))%1,v=unit((u-.54)/.46),s=v*v*(3-2*v);
   const rest=d*(r.sex==='girl'?.04:.053),heel=.203*(1-ease35(0,.112,u)+ease35(.81,.986,u));
   const toe=.571*ease35(.346,.56,u)*(1-ease35(.595,.823,u));
   let step=m*stride*(.245-u+s)/scale+rest*(1-m)**2,angle=m*(heel-toe);
   let lift=.063*m*sin(PI*v)**2;
   if(stop){
    // Last double support and short settling step. Both landing positions
    // use the remaining root distance instead of shrinking a planted stride.
    const r=remaining;
    if(d===-1){
     const q=ease35(stride*.46,.205,r);
     step=r/scale+mix(-stride*.755/scale,rest,q);
     angle=.111*ease35(.348,.205,r)*(1-ease35(.205,.104,r))-
      .571*ease35(.346,.56,1-r/stride)*(1-ease35(.595,.811,1-r/stride));
     lift=.069*sin(PI*q)**2
    }else{
     const q=ease35(0,1,1-Math.cbrt(r/.19));
     step=r/scale+mix(-stride*.255/scale,rest,q);
     angle=.203*(1-ease35(0,.112,.5-r/stride))-.256*ease35(.344,.177,r)*(1-ease35(.177,.016,r));
     lift=.037*sin(PI*q)**2
    }
   }
   const support=foot35(angle),travel=step+support.travel,h=support.height+lift;
   const limit=h+sqrt(max(.0001,(upper+lower-.0001-.0014*m)**2-travel*travel));
   // Round the handoff to the leg extension limit so the pelvis cannot snap.
   const soft=.032*m;
   hip=min(hip,limit)-(soft?max(0,soft-abs(hip-limit))**2/(4*soft):0);
   legs.push({d,travel,h,angle,lift,arm:-.341*m*cos(tau*(u-.024))})
  }
  for(const p of legs){
   const dz=hip-p.h,l=hypot(dz,p.travel),angle=atan2(p.travel,dz);
   p.thigh=angle+acos(min(1,(l*l+upper*upper-lower*lower)/(2*l*upper)))-atan2(.01,.377);
   p.shin=angle-acos(min(1,(l*l+lower*lower-upper*upper)/(2*l*lower)))+atan2(.01,.391)
  }
  return {legs,hip:[x,y,z+.003+scale*hip],lean:-.066*m-.021*sin(t*1.7)-.016*talk-.018*nod,
   tilt:.018*sin(1.93*t)+(r.sex==='girl'?.024*(1-m):0)+m*.033*sin(tau*phase)+.013*photo,
   yaw:a+.037*sin(t*2.12)+.067*m*cos(tau*(phase-.024))}
 }
 function draw(g){
  const r=g.actor;
  if(!r||!g.data||!g.put||g.space<154000)return;
  const {x,y,z,a}=r,t=g.time,distance=hypot(x-g.camera[0],y-g.camera[1],z+1-g.camera[2]);
  if(distance>46||!g.inside(x,y,z+.92,1.42))return;
  const girl=r.sex==='girl',scale=girl?.939:1.011;
  const h=rig(r,t,scale),wave=unit(r.wave||0),motion=unit(r.motion||0),talk=unit(+r.talking||0);
  const nod=unit(r.nod||0),photo=unit(r.photo||0),smile=unit((r.smile||0)+.133*photo);
  const portrait=g.portrait===true&&g.space>=3750000,low=!portrait&&(distance>8||g.space<660000),key=girl*3+(portrait?2:Number(low));
  if(!cache.has(key))cache.set(key,make(girl,low,portrait));
  const mesh=cache.get(key),light=g.light([1,1,1]).map(f=>f*.88+.12);
  const blinkAt=(t,start)=>ease35(start-.085,start,t)*(1-ease35(start+.018,start+.155,t));
  const eyeClock=(t+(girl?.28:0))%9.73;
  const blink=max(blinkAt(eyeClock,1.95),blinkAt(eyeClock,5.74),blinkAt(eyeClock,8.85))*(1-.97*photo);
  const vowel=.49+.312*sin(t*19.523+.366*sin(t*7))+.146*sin(t*31.367)+.046*sin(t*8.355);
  const speak=talk*(.00104+.00767*vowel);
  const turn=(1-wave)*PI*.467,handC=cos(turn),handS=sin(turn);
  function joint(P,X,Y,Z,yaw,rx,roll){
   const c=cos(yaw),s=sin(yaw),u=cos(rx),v=sin(rx),l=cos(roll),m=sin(roll);
   function at(x,y,z){
    const h=(z-Z)*u+(y-Y)*v,A=(x-X)*l+h*m,B=(y-Y)*u-(z-Z)*v;
    return [P[0]+scale*(A*c-B*s),P[1]+scale*(B*c+A*s),P[2]+scale*(h*l-(x-X)*m)]
   }
   function part(n,range){
    const q=tailor35(g,girl,n,range,portrait);
    g.onPart?.(n,range,rx,'begin');
    emit(n,q);
    g.onPart?.(n,range,rx,'end')
   }
   function emit(k,q=mesh[k]){
    for(let j=0;j<q.length;j+=6){
     let x=q[j],y=q[j+1],z=q[j+2],tint=1;
     if(k==='eyes'){
      const centre=girl?1.595:1.598,f=(abs(x)-.032)/(girl?.0171:.0167);
      const lid=centre-.00155+.0015*f*f+(girl?.00147:.00028)*f;
      z+=smile*.0014*max(0,1-f*f)*unit((centre+.001-z)*251);
      z=mix(z,lid,blink*.963)
     }
     if((smile||talk)&&y>.035&&abs(x)<.058&&z<1.588&&(k==='face'||k==='smile')){
      // Pull the lip corners and nearby cheek together. The low jaw
      // follows the lower lip while the upper lip stays close to the nose.
      const f=x/(girl?.023:.0254),side=min(1,f*f);
      const z0=1.534+(girl?.0053:.00458)*side+(girl?-.00045:.00066)*f;
      const dz=z-z0,cheek=ease35(.057,.026,abs(x))*ease35(.038,.007,abs(dz));
      const stretch=smile*side*cheek;
      const jaw=ease35(.002,-.0017,dz)*ease35(.052,.012,abs(x))*ease35(1.472,1.5,z);
      z+=.00324*stretch-speak*jaw;
      x+=.034*x*smile*cheek;
      y-=.00052*stretch+.143*speak*jaw;
      if(k==='smile')tint-=talk*(.286+.42*vowel)*ease35(.0025,.00041,abs(dz))
     }
     if(k==='openHand'){
      // The same palm is relaxed at the hip and unfolds on the way up.
      // Rotate in the forearm frame so that the thumb stays on its side.
      const size=girl?.862:1;
      const ux=x*mix(.784,1,wave)*size,uy=size*(y+.013*(1-wave)*ease35(.066,.136,z));
      x=ux*handC-uy*handS;
      y=-ux*handS-uy*handC;
      z=-z*mix(.692,1,wave)*size
     }
     const h=(z-Z)*u+(y-Y)*v,A=(x-X)*l+h*m,B=(y-Y)*u-(z-Z)*v;
     g.put(P[0]+scale*(A*c-B*s),P[1]+scale*(B*c+A*s),P[2]+scale*(h*l-(x-X)*m),
      q[j+3]*light[0]*tint,q[j+4]*light[1]*tint,q[j+5]*light[2]*tint)
    }
   }
   return {at,part,emit}
  }
  const trunk=joint(h.hip,0,0,.848,h.yaw,h.lean,h.tilt);
  const headYaw=a+.043*sin(1.3*t)+.018*talk*sin(t*3.3);
  const headPitch=-.062+.032*sin(t*2.3)+.019*talk*sin(t*5)-.163*nod+.02*photo;
  const headRoll=.025*sin(t*2.64)+(girl?-.038*(1-motion):0)+wave*(girl?.076:-.064)+(girl?-.061:.056)*photo;
  const face=joint(trunk.at(0,.01,girl?1.462:1.463),0,.01,1.47,headYaw,headPitch,headRoll);

  const budget=Object.values(mesh).reduce((n,q)=>n+q.length,0)+(portrait?428000:girl?91000:125000);
  if(g.space<budget)return;
  g.shadow(x,y,z+.009,.306,.214);
  face.emit('face');face.emit('eyes');face.emit('smile');face.emit('hair');
  if(girl){
   const sway=.052*sin(2*t)+.109*motion*sin((r.cycle||0)-.34)+.032*talk*cos(4*t)+.22*headRoll;
   joint(face.at(0,-.115,1.69),0,-.115,1.69,headYaw+.017*sin(t),.063*sin(t*3)+.06*wave+.26*headPitch,sway).emit('tail')
  }
  trunk.emit('shirt');
  if(girl){
   const offset=g.table.shirt210[0];
   trunk.part('shirt210',[offset+1048,120])
  }else trunk.part('shirt210');
  for(const leg of h.legs){
   const {d,thigh,shin,travel}=leg;
   const hip=joint(h.hip,0,0,.848,a,0,0);
   const upper=joint(hip.at((girl?.083:.092)*d,0,.848),.096*d,0,.848,a,thigh,0);
   upper.part('thigh1d'+d);
   const calf='calf1d'+d,[start,n]=g.table[calf];
   joint(upper.at(.096*d,.01,.471),.096*d,.01,.471,a,shin,0).part(calf,[start,n-540]);
   const ankle=hip.at((girl?.083:.092)*d,travel,.848);
   ankle[2]=z+.003+leg.h*scale;
   joint(ankle,.096*d,0,.08,a-.083*d*(1-motion),leg.angle,0).part(calf,[start+n-540,540]);
   const contact=1-.49*unit(leg.lift/.069);
   g.shadow(ankle[0],ankle[1],z+.008,.115*contact,.129*contact);
   if(girl&&d===-1){
    const shoulder=joint(trunk.at(-.151,0,1.348),-.19,0,1.356,h.yaw,-.073+.42*leg.arm,.069);
    shoulder.part('sleeve0d-1');
    const elbow=shoulder.at(-.217,.013,1.075);
    const fore=joint(elbow,-.217,.013,1.075,h.yaw,.244+.44*leg.arm,.029);
    fore.part('hand21-1',[g.table['hand21-1'][0],216]);
    joint(fore.at(-.217,.034,.828),0,0,0,h.yaw-.087,.044+.15*leg.arm,.038).emit('book');
    continue
   }
   const hello=d===1?wave:0,gesture=talk*(d===-1?.191+.103*sin(3*t):.132+.097*sin(4*t))*(1-wave)*(1-photo);
   const swing=leg.arm-.086+.035*sin(2*t+d),arm=mix(swing+.31*gesture,.544,hello);
   const shoulder=joint(trunk.at((girl?.153:.183)*d,0,1.3485+.0035*d+.011*hello),.19*d,0,1.356,h.yaw,arm,-d*(.026+.648*hello+.17*gesture));
   shoulder.part('sleeve0d'+d);
   const elbow=shoulder.at(.217*d,.013,1.075);
   const pitch=mix(swing+.241+gesture*1.37,2.812+.047*sin(t*7.6),hello);
   const roll=-d*(.068+gesture*.13)+hello*(.19+.217*hello*sin(t*8.4));
   const fore=joint(elbow,.217*d,.013,1.075,h.yaw,pitch,roll);
   if(d===1){
    const name='hand21'+d;
    fore.part(name,[g.table[name][0],216]);
    const wrist=fore.at(.217,girl?.032:.038,.826);
    joint(wrist,0,0,0,h.yaw,pitch,roll+hello*.107*sin(t*8.4-.48)).emit('openHand')
   }else fore.part('hand21'+d);
   if(!girl&&d===1&&g.space>3000)joint(fore.at(.217,.038,.826),0,0,0,h.yaw,pitch,roll).emit('band')
  }
 }
 return {draw,rig}
})();
if(typeof module!=='undefined')module.exports=CampusCrush;
