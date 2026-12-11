// MindAR 1.2.5's bundled browser Compiler uses TensorFlow for matching and a
// worker for tracking. Keep the source image unchanged for printing; only the
// pixels passed to the compiler are bounded to keep phone memory manageable.
export async function compileMarkerTarget(file, onProgress = () => {}) {
  if (!file || !file.size) throw new Error("Choose a marker image first.");
  const url = URL.createObjectURL(file);
  let image;
  try {
    image = new Image();
    image.src = url;
    await image.decode();
    if (
      !image.naturalWidth ||
      !image.naturalHeight ||
      Math.min(image.naturalWidth, image.naturalHeight) < 128
    ) {
      throw new Error("Marker image must be at least 128 pixels on each side.");
    }
    // The compiler reads width/height and drawImage from its input.
    const scale = Math.min(
      1,
      1200 / Math.max(image.naturalWidth, image.naturalHeight),
    );
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
    onProgress(0);
    // This is the same version as the bundled camera tracker, including its
    // inline worker. No network service or client-side npm/node-canvas needed.
    const { a: Compiler } = await import("../vendor/controller-mGt1s8dJ.js");
    const compiler = new Compiler();
    await compiler.compileImageTargets([canvas], (percent) =>
      onProgress(Math.min(100, Math.round(percent))),
    );
    const bytes = compiler.exportData();
    if (!bytes?.byteLength) throw new Error("No tracking data was generated.");
    onProgress(100);
    return new File([bytes], `${file.name.replace(/\.[^.]+$/, "")}.mind`, {
      type: "application/octet-stream",
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}
