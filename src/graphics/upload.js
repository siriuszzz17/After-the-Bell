// Uma superfície esculpida vira textura do Phaser.
export function upload(scene, key, s) {
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, s.w, s.h);
  const image = texture.getContext().createImageData(s.w, s.h);
  s.px.forEach((color, i) => {
    if (color >= 0) image.data.set([color >> 16, (color >> 8) & 255, color & 255, 255], i * 4);
  });
  texture.getContext().putImageData(image, 0, 0);
  texture.refresh();
}
