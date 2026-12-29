'use strict';
// Loads the embedded Blender export synchronously, including when opened offline.
const ClinicInterior = (() => {
  const rooms = Object.freeze({reception:[-5,3], waiting:[0,3.7], consult:[5,3], exam:[-5,0], imaging:[0,0], treatment:[5,0], education:[-4,-3.5], vet:[4,-3.5]});
  function build(THREE) {
    const binary = atob(CLINIC_INTERIOR_GLB);
    const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
    const view = new DataView(bytes.buffer);
    if (view.getUint32(0,true) !== 0x46546c67 || view.getUint32(4,true) !== 2) throw new Error('Invalid clinic GLB');
    let offset = 12, doc, bin;
    while (offset < bytes.length) {
      const len = view.getUint32(offset,true), type = view.getUint32(offset+4,true); offset += 8;
      if (type === 0x4e4f534a) doc = JSON.parse(new TextDecoder().decode(bytes.subarray(offset,offset+len)));
      if (type === 0x004e4942) bin = offset;
      offset += len;
    }
    if (!doc || bin === undefined) throw new Error('Incomplete clinic GLB');
    const types = {5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array};
    const widths = {SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
    function attribute(index) {
      const a=doc.accessors[index], b=doc.bufferViews[a.bufferView], Type=types[a.componentType], width=widths[a.type];
      if (!Type || !width || (b.byteStride && b.byteStride !== width*Type.BYTES_PER_ELEMENT)) throw new Error('Unsupported clinic GLB accessor');
      return new THREE.BufferAttribute(new Type(bytes.buffer,bin+(b.byteOffset||0)+(a.byteOffset||0),a.count*width),width,!!a.normalized);
    }
    const materials=(doc.materials||[]).map(m => {
      const p=m.pbrMetallicRoughness||{}, c=p.baseColorFactor||[1,1,1,1];
      return new THREE.MeshStandardMaterial({color:new THREE.Color().setRGB(c[0],c[1],c[2]),roughness:p.roughnessFactor===undefined?1:p.roughnessFactor,metalness:p.metallicFactor||0,side:THREE.DoubleSide});
    });
    function makeNode(i) {
      const n=doc.nodes[i], group=new THREE.Group(); group.name=n.name||'';
      if (n.matrix) { group.matrix.fromArray(n.matrix); group.matrix.decompose(group.position,group.quaternion,group.scale); }
      else { if(n.translation) group.position.fromArray(n.translation); if(n.rotation) group.quaternion.fromArray(n.rotation); if(n.scale) group.scale.fromArray(n.scale); }
      if (n.mesh!==undefined) for(const p of doc.meshes[n.mesh].primitives) {
        const geometry=new THREE.BufferGeometry();
        for(const [key,value] of Object.entries(p.attributes)) {
          const names={POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv',COLOR_0:'color'};
          if(names[key]) geometry.setAttribute(names[key],attribute(value));
        }
        if(p.indices!==undefined) geometry.setIndex(attribute(p.indices));
        const mesh=new THREE.Mesh(geometry,materials[p.material]||new THREE.MeshStandardMaterial());
        mesh.castShadow=true; mesh.receiveShadow=true; group.add(mesh);
      }
      for(const child of n.children||[]) group.add(makeNode(child));
      return group;
    }
    const scene=new THREE.Group(); scene.name='clinic-interior';
    for(const node of doc.scenes[doc.scene||0].nodes||[]) scene.add(makeNode(node));
    return {scene,rooms:Object.fromEntries(Object.entries(rooms).map(([key,position])=>[key,position.slice()]))};
  }
  return {build};
})();
