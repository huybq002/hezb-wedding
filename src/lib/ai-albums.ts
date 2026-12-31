import type { Locale } from '../i18n/routing.ts';

export const aiAlbums = [
  {
    slug: 'saigon',
    featured: [1, 7, 19],
    tone: 'ruby',
    name: { vi: 'Sài Gòn qua cuộn film', en: 'Saigon on Film' },
    description: {
      vi: 'Áo dài đỏ son và màu ngà, phố cũ sau mưa cùng chất ảnh 35mm. Từ khung hình toàn thân đến những nụ cười bắt gặp giữa phố.',
      en: 'Crimson and ivory áo dài, rain-washed streets, and a 35mm look. Wide portraits lead into unguarded smiles in old Saigon.',
    },
  },
  {
    slug: 'dalat',
    featured: [1, 7, 19],
    tone: 'moss',
    name: { vi: 'Đà Lạt trong sương', en: 'Da Lat in the Mist' },
    description: {
      vi: 'Váy ren tay dài và vest tweed giữa đồi thông, nhà kính và ánh sáng buổi sớm. Tông xanh rêu dịu làm nổi bật chất liệu trang phục.',
      en: 'A long-sleeved lace dress and tweed suit among pines, greenhouse flowers, and early light. Mossy greens bring out the textures.',
    },
  },
  {
    slug: 'coast',
    featured: [1, 7, 19],
    tone: 'coast',
    name: { vi: 'Biển lúc chạng vạng', en: 'Coast at Blue Hour' },
    description: {
      vi: 'Váy lụa và suit linen trên bãi biển miền Trung, với sắc xanh bạc của giờ chạng vạng, tà váy bay và chuyển động tự nhiên.',
      en: 'Silk and linen on the central Vietnamese coast, with silver-blue twilight, windblown fabric, and natural movement.',
    },
  },
  {
    slug: 'studio',
    featured: [1, 7, 15],
    tone: 'ink',
    name: { vi: 'Studio đen trắng', en: 'Monochrome Studio' },
    description: {
      vi: 'Váy satin dáng điêu khắc, găng tay dài và tuxedo. Ánh sáng cứng và bóng đổ tạo ba khung hình mang chất tạp chí thời trang.',
      en: 'Sculptural satin, opera gloves, and a tuxedo. Hard light and shadows give three portraits the look of a fashion editorial.',
    },
  },
  {
    slug: 'picnic',
    featured: [1, 7, 19],
    tone: 'peach',
    name: { vi: 'Hẹn nhau ở đồng hoa', en: 'Meet Me in the Meadow' },
    description: {
      vi: 'Váy cưới ngắn, suit pastel và picnic giữa đồng hoa. Bảng màu tươi cùng khoảnh khắc chạy, cười và tựa vào nhau.',
      en: 'A short bridal dress, pastel suit, and a wildflower picnic. Bright colours frame moments of walking, laughing, and leaning in.',
    },
  },
] as const;

export type AiAlbum = (typeof aiAlbums)[number];
export const aiAlbumPhotoCount = 20;
export const albumImage = (slug: AiAlbum['slug'], shot = 1) => `/images/ai-albums/${slug}/${String(shot).padStart(2, '0')}.webp`;

export function albumInquiry(locale: Locale, slug: string | null, service: string | null): string {
  const album = aiAlbums.find((item) => item.slug === slug);
  if (!album && service !== 'photo-album' && service !== 'ai-album') return '';
  if (locale === 'en') return album ? `I'd like to discuss a wedding album in the “${album.name.en}” style.` : "I'd like to discuss a wedding photo album.";
  return album ? `Mình muốn tư vấn album ảnh cưới theo phong cách “${album.name.vi}”.` : 'Mình muốn tư vấn làm album ảnh cưới.';
}
