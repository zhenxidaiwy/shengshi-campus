// Ranges refer to the same immutable vertex buffer. Preserve vertex order and
// never fill a culled gap, even when a hidden annex sits between two ranges.
function makeBatches(gl,capacity){
 const ext=gl.getExtension('WEBGL_multi_draw');
 const first=new Int32Array(capacity),count=new Int32Array(capacity);
 let k=0;
 function push(offset,length){first[k]=offset;count[k++]=length}
 function flush(){
  if(!k)return;
  if(!ext||k<4){
   for(let i=0;i<k;i++)gl.drawArrays(gl.TRIANGLES,first[i],count[i])
  }else{
   for(let i=0;i<k;i+=96)ext.multiDrawArraysWEBGL(gl.TRIANGLES,first,i,count,i,Math.min(96,k-i))
  }
  k=0
 }
 return {push,flush}
}
if(typeof module!=='undefined')module.exports=makeBatches;
