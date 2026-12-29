import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

// Church cards are loaded together in the list. Bound the size of each new
// cover, including base64 overhead, and keep the original aspect ratio.
const maxLength = 96 * 1024;
const prefix = 'data:image/jpeg;base64,';

export async function churchCover(source: { uri: string; width: number; height: number }) {
  for (const [limit, quality] of [[768, 0.78], [512, 0.65], [320, 0.55]]) {
    const context = ImageManipulator.manipulate(source.uri);
    try {
      if (Math.max(source.width, source.height) > limit) {
        context.resize(source.width >= source.height ? { width: limit } : { height: limit });
      }
      const image = await context.renderAsync();
      try {
        const { base64 } = await image.saveAsync({
          base64: true,
          format: SaveFormat.JPEG,
          compress: quality,
        });
        if (base64 && base64.length + prefix.length <= maxLength) return prefix + base64;
      } finally {
        image.release();
      }
    } finally {
      context.release();
    }
  }
  throw new Error('CHURCH_IMAGE_ENCODING_FAILED');
}
