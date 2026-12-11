import * as THREE from "three";
import { publicUrl } from "./deployment";
import { CARD_CATEGORIES, stickerId, stickerPath } from "./card-catalog";

export const STICKER_ASSETS = CARD_CATEGORIES.map((category) => ({
  id: stickerId(category.id),
  name: `${category.title.replace(/ cards$/, "")} badge`,
  category: "PNG sticker",
  kind: "sticker",
  bg: category.colors[0],
  thumbnailUrl: publicUrl(stickerPath(category.id)),
}));

// A genuine transparent PNG plane in both the editor and the published AR
// viewer, not just a decorative library thumbnail.
export function createSticker(asset) {
  const group = new THREE.Group();
  group.name = asset.name;
  const geometry = new THREE.PlaneGeometry(1.15, 1.15);
  const material = new THREE.MeshBasicMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  material.userData.wonderlabSticker = true;
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.y = 0.65;
  group.add(mesh);
  group.userData.assetId = asset.id;
  group.userData.ready = new Promise((resolve) => {
    new THREE.TextureLoader().load(
      asset.thumbnailUrl,
      (texture) => {
        if (group.userData.disposed) {
          texture.dispose();
          resolve(group);
          return;
        }
        texture.colorSpace = THREE.SRGBColorSpace;
        material.map = texture;
        material.needsUpdate = true;
        resolve(group);
      },
      undefined,
      () => {
        group.userData.loadError = `Could not load ${asset.name} PNG sticker.`;
        resolve(group);
      },
    );
  });
  return group;
}
