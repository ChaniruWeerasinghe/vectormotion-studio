/**
 * Renders a serialized SVG string onto an offscreen HTML5 Canvas at the
 * requested scale (1x, 2x, 4x) and triggers a PNG or WebP download.
 */
export async function exportRasterImage(
  svgString: string,
  width: number,
  height: number,
  scale: 1 | 2 | 4,
  format: 'png' | 'webp',
  fileName: string
): Promise<void> {
  return new Promise((resolve, reject) => {
    try {
      const svgBlob = new Blob([svgString], {
        type: 'image/svg+xml;charset=utf-8',
      });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();

      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = width * scale;
          canvas.height = height * scale;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            URL.revokeObjectURL(url);
            reject(new Error('Canvas 2D context unavailable'));
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          URL.revokeObjectURL(url);

          const mime = format === 'webp' ? 'image/webp' : 'image/png';
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                reject(new Error('Failed to encode raster image'));
                return;
              }
              const dlUrl = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = dlUrl;
              a.download = `${fileName}.${format}`;
              document.body.appendChild(a);
              a.click();
              a.remove();
              URL.revokeObjectURL(dlUrl);
              resolve();
            },
            mime,
            0.95
          );
        } catch (err) {
          URL.revokeObjectURL(url);
          reject(err);
        }
      };

      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to load SVG into image'));
      };

      img.src = url;
    } catch (err) {
      reject(err);
    }
  });
}
