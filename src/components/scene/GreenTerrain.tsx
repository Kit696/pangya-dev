import { useMemo } from 'react';
import * as THREE from 'three';
import { getSurfaceType, getTerrainHeight } from '../../physics/courseTerrain';

export function GreenTerrain() {
  const geometry = useMemo(() => {
    const width = 96;
    const depth = 164;
    const segX = 110;
    const segZ = 180;

    const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
    geo.rotateX(-Math.PI / 2);

    const posAttr = geo.attributes.position;
    const colors = new Float32Array(posAttr.count * 3);
    const color = new THREE.Color();

    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i) + 5;
      posAttr.setZ(i, z);

      const y = getTerrainHeight(x, z);
      posAttr.setY(i, y);

      const surface = getSurfaceType(x, z);
      const stripe = Math.floor((z + 100) / 2.6) % 2 === 0;

      if (surface === 'green') {
        color.set(stripe ? '#4ade38' : '#3ccb2c');
      } else if (surface === 'tee') {
        color.set(stripe ? '#5ee84a' : '#4ad638');
      } else if (surface === 'fairway') {
        color.set(stripe ? '#43c637' : '#37b52c');
      } else if (surface === 'bunker') {
        color.set('#eed69d');
      } else if (surface === 'ob') {
        color.set('#1e6b2b');
      } else {
        color.set(stripe ? '#2b8a2f' : '#267c2a');
      }

      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.88} metalness={0.02} />
    </mesh>
  );
}
