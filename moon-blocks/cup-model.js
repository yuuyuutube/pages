const createCupModel=(()=>{const E=Math.PI*.29,m=Math.sin(E),u=Math.cos(E),y=[],d=[],z=`
    attribute vec3 aPosition;
    attribute vec3 aNormal;
    uniform mat3 uRotation;
    uniform vec3 uOrigin;
    uniform vec2 uSize;
    varying vec3 vNormal;
    varying vec3 vLocal;
    varying float vBack;

    void main() {
      vec3 view = uRotation * aPosition + uOrigin;
      gl_Position = vec4(2.0 * view.xy / uSize, -view.z / 2000.0, 1.0);
      vNormal = uRotation * aNormal;
      vLocal = aPosition;
      vBack = step(-0.99, aNormal.z);
    }
  `,P=`
    precision mediump float;
    varying vec3 vNormal;
    varying vec3 vLocal;
    varying float vBack;

    void main() {
      vec3 normal = normalize(vNormal);
      vec3 key = normalize(vec3(-0.49, 0.68, 0.55));
      vec3 softbox = normalize(key + vec3(0.0, 0.0, 1.0));
      float diffuse = max(0.0, dot(normal, key));
      float sky = max(0.0, normal.y * 0.5 + 0.5);
      float gloss = max(0.0, dot(normal, softbox));
      float gleam = pow(gloss, 14.0) * 0.24 + pow(gloss, 48.0) * 0.23;
      float fiber = vLocal.y + 0.48 * vLocal.z
                  + 2.5 * sin(vLocal.x * 0.032 + vLocal.y * 0.067)
                  + 1.1 * sin(vLocal.x * 0.079 - vLocal.y * 0.11);
      float rings = sin(fiber * 0.72 + 0.65 * sin(fiber * 0.21));
      float pores = sin(fiber * 2.05 + 0.44 * sin(vLocal.x * 0.23));
      float density = 0.84 + 0.16 * sin(vLocal.x * 0.038 + fiber * 0.21);
      float pigment = 0.96 + density * (0.10 * rings + 0.05 * pores);
      vec3 red = mix(vec3(0.70, 0.102, 0.080), vec3(0.75, 0.071, 0.058), vBack);
      vec3 color = red * pigment * (0.32 + 0.63 * diffuse + 0.19 * sky);
      color += vec3(1.0, 0.74, 0.62) * gleam * mix(0.18, 1.0, vBack) * (0.76 + 0.24 * pigment);
      float rim = mix(1.0, 0.76 + 0.24 * smoothstep(0.0, 2.1, vLocal.z), vBack);
      gl_FragColor = vec4(color * rim, 1.0);
    }
  `;function M(o,t){const i=Math.sin(Math.PI*o),l=Math.cos(Math.PI*o),c=55,n=40,a=(c+4*l)*i**1.63,s=(n+2*l)*i,e=a+s,r=Math.min(1,e/(c+n)),f=144*(r*(1-r))**2,v=(1-Math.cos(t))*.5,g=38*i;return[-99*l,a-s+(2*s+f)*v,g*Math.sin(t)*(1+.19*Math.cos(t))]}function _(o,t){if(o===0||o===1)return[o===0?-1:1,0,0];const i=Math.min(.999,Math.max(.001,o)),[l,c,n]=M(i-5e-4,t),[a,s,e]=M(i+5e-4,t),[r,f,v]=M(i,t-5e-4),[g,h,p]=M(i,t+5e-4),b=(s-c)*(p-v)-(e-n)*(h-f),R=(e-n)*(g-r)-(a-l)*(p-v),S=(a-l)*(h-f)-(s-c)*(g-r),A=Math.hypot(b,R,S);return[b/A,R/A,S/A]}function L(o,t){const i=y.length/6;for(let l=0;l<=44;l++)for(let c=0;c<=o;c++){if(y.push(...t(l/44,c/o)),l===44||c===o)continue;const n=i+l*(o+1)+c,a=n+o+1;d.push(n,a,a+1,n,a+1,n+1)}}L(24,(o,t)=>{const i=Math.PI*t;return[...M(o,i),..._(o,i)]}),L(1,(o,t)=>{const[i,l]=M(o,Math.PI*t);return[i,l,0,0,0,-1]});function B(o,t,i,l){const c=t===0?1:-1,n=-o.angle,a=Math.cos(n),s=Math.sin(n),e=Math.cos(o.roll),r=Math.sin(o.roll),f=[a,m*s,-u*s,-s*e*c,(m*a*e+u*r)*c,(-u*a*e+m*r)*c,s*r,-m*a*r+u*e,u*a*r+m*e];let v=0;if(o.support)for(let h=0;h<y.length;h+=6)v=Math.min(v,r*c*y[h+1]+e*y[h+2]);const g=-v*o.support;return{rotation:f,origin:[o.x-i*.5,l*.5-o.y+o.lift+g*u,(o.y-313)*u/m+o.lift*m/u+g*m]}}function w(){const o=document.createElement("canvas"),t=o.getContext("webgl",{alpha:!0,antialias:!0});if(!t)return null;const i=t.createProgram();for(const[a,s]of[[t.VERTEX_SHADER,z],[t.FRAGMENT_SHADER,P]]){const e=t.createShader(a);t.shaderSource(e,s),t.compileShader(e),t.attachShader(i,e),t.deleteShader(e)}if(t.linkProgram(i),!t.getProgramParameter(i,t.LINK_STATUS))return null;t.useProgram(i),t.enable(t.DEPTH_TEST),t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array(y),t.STATIC_DRAW);for(const[a,s]of[["aPosition",0],["aNormal",12]]){const e=t.getAttribLocation(i,a);t.enableVertexAttribArray(e),t.vertexAttribPointer(e,3,t.FLOAT,!1,24,s)}t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ELEMENT_ARRAY_BUFFER,new Uint16Array(d),t.STATIC_DRAW);const l=t.getUniformLocation(i,"uSize"),c=t.getUniformLocation(i,"uOrigin"),n=t.getUniformLocation(i,"uRotation");return(a,s,e,r)=>{if(t.isContextLost())return!1;(o.width!==a.canvas.width||o.height!==a.canvas.height)&&(o.width=a.canvas.width,o.height=a.canvas.height),t.viewport(0,0,o.width,o.height),t.clear(t.COLOR_BUFFER_BIT|t.DEPTH_BUFFER_BIT),t.uniform2f(l,e,r);for(const f of s)t.uniformMatrix3fv(n,!1,f.rotation),t.uniform3fv(c,f.origin),t.drawElements(t.TRIANGLES,d.length,t.UNSIGNED_SHORT,0);return a.drawImage(o,0,0,e,r),!0}}function x(o,t,i,l){const c=[];for(const{rotation:n,origin:a}of t){const s=[];for(let e=0;e<y.length;e+=6){const[r,f,v,g,h,p]=y.slice(e,e+6),b=n[0]*g+n[3]*h+n[6]*p,R=n[1]*g+n[4]*h+n[7]*p,S=n[2]*g+n[5]*h+n[8]*p,A=Math.max(0,-.49*b+.68*R+.55*S),F=Math.max(0,-.26*b+.37*R+.89*S)**15,T=f+.48*v+2.5*Math.sin(r*.032+f*.067),k=.96+.11*Math.sin(T*.72+.65*Math.sin(T*.21));s.push({x:i*.5+a[0]+n[0]*r+n[3]*f+n[6]*v,y:l*.5-a[1]-n[1]*r-n[4]*f-n[7]*v,z:a[2]+n[2]*r+n[5]*f+n[8]*v,normalZ:S,light:(.4+.66*A)*k,gloss:F*(p<0?.1:.36)})}for(let e=0;e<d.length;e+=3){const r=s[d[e]],f=s[d[e+1]],v=s[d[e+2]];r.normalZ+f.normalZ+v.normalZ<=0||c.push({a:r,b:f,c:v,depth:r.z+f.z+v.z})}}o.lineWidth=.65;for(const{a:n,b:a,c:s}of c.sort((e,r)=>e.depth-r.depth)){const e=(n.light+a.light+s.light)/3,r=(n.gloss+a.gloss+s.gloss)/3;o.fillStyle=o.strokeStyle=`rgb(${190*e+255*r}, ${24*e+185*r}, ${19*e+155*r})`,o.beginPath(),o.moveTo(n.x,n.y),o.lineTo(a.x,a.y),o.lineTo(s.x,s.y),o.closePath(),o.fill(),o.stroke()}}return(o,t,i)=>{const l=w();return(c,n=0)=>{const a=i+n,s=c.map((e,r)=>B({...e,y:e.y+n},r,t,a));o.save(),o.translate(0,-n),l?.(o,s,t,a)||x(o,s,t,a),o.restore()}}})();
