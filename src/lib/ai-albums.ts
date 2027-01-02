import type { Locale } from '../i18n/routing.ts';

export const aiAlbums = [
  {
    slug: 'saigon',
    photoCount: 15,
    featured: [1, 4, 13],
    tone: 'ruby',
    name: { vi: 'Sài Gòn qua cuộn film', en: 'Saigon on Film' },
    description: {
      vi: 'Áo dài đỏ son và màu ngà, phố cũ sau mưa cùng chất ảnh 35mm. Từ khung hình toàn thân đến những nụ cười bắt gặp giữa phố.',
      en: 'Crimson and ivory áo dài, rain-washed streets, and a 35mm look. Wide portraits lead into unguarded smiles in old Saigon.',
    },
  },
  {
    slug: 'dalat',
    photoCount: 15,
    featured: [1, 4, 13],
    tone: 'moss',
    name: { vi: 'Đà Lạt trong sương', en: 'Da Lat in the Mist' },
    description: {
      vi: 'Váy ren tay dài và vest tweed giữa đồi thông, nhà kính và ánh sáng buổi sớm. Tông xanh rêu dịu làm nổi bật chất liệu trang phục.',
      en: 'A long-sleeved lace dress and tweed suit among pines, greenhouse flowers, and early light. Mossy greens bring out the textures.',
    },
  },
  {
    slug: 'coast',
    photoCount: 15,
    featured: [1, 7, 11],
    tone: 'coast',
    name: { vi: 'Biển lúc chạng vạng', en: 'Coast at Blue Hour' },
    description: {
      vi: 'Váy lụa và suit linen trên bãi biển miền Trung, với sắc xanh bạc của giờ chạng vạng, tà váy bay và chuyển động tự nhiên.',
      en: 'Silk and linen on the central Vietnamese coast, with silver-blue twilight, windblown fabric, and natural movement.',
    },
  },
  {
    slug: 'studio',
    photoCount: 15,
    featured: [1, 7, 11],
    tone: 'ink',
    name: { vi: 'Studio đen trắng', en: 'Monochrome Studio' },
    description: {
      vi: 'Váy satin dáng điêu khắc, găng tay dài và tuxedo. Ánh sáng cứng và bóng đổ tạo những khung hình mang chất tạp chí thời trang.',
      en: 'Sculptural satin, opera gloves, and a tuxedo. Hard light and shadows give the portraits the look of a fashion editorial.',
    },
  },
  {
    slug: 'picnic',
    photoCount: 15,
    featured: [1, 7, 11],
    tone: 'peach',
    name: { vi: 'Hẹn nhau ở đồng hoa', en: 'Meet Me in the Meadow' },
    description: {
      vi: 'Váy cưới ngắn, suit pastel và picnic giữa đồng hoa. Bảng màu tươi cùng khoảnh khắc chạy, cười và tựa vào nhau.',
      en: 'A short bridal dress, pastel suit, and a wildflower picnic. Bright colours frame moments of walking, laughing, and leaning in.',
    },
  },
  {
    slug: 'spring-garden', photoCount: 15, featured: [1, 7, 11], tone: 'peach',
    name: { vi: 'Xuân · Garden Reverie', en: 'Spring · Garden Reverie' },
    description: { vi: 'Vườn hoa trắng, váy ren và vest màu kem. Ánh sáng trong trẻo, chân dung gần gũi.', en: 'White blossoms, lace and a cream suit. Bright daylight and intimate portraits.' },
  },
  {
    slug: 'summer-villa', photoCount: 15, featured: [1, 7, 11], tone: 'coast',
    name: { vi: 'Hạ · Riviera Romance', en: 'Summer · Riviera Romance' },
    description: { vi: 'Bờ biển, kiến trúc Địa Trung Hải và nắng chiều vàng. Không khí nghỉ dưỡng phóng khoáng.', en: 'Seaside architecture, golden-hour light and relaxed Riviera romance.' },
  },
  {
    slug: 'autumn-silk', photoCount: 15, featured: [1, 7, 11], tone: 'ruby',
    name: { vi: 'Thu · Amber Poetry', en: 'Autumn · Amber Poetry' },
    description: { vi: 'Ánh đồng hổ phách, lá thu và những khung hình điện ảnh.', en: 'Amber light, autumn leaves, and cinematic portraits.' },
  },
  {
    slug: 'winter-noir', photoCount: 15, featured: [1, 2, 15], tone: 'ink',
    name: { vi: 'Đông · Snow & Noir', en: 'Winter · Snow & Noir' },
    description: { vi: 'Tuyết trắng, tuxedo đen và váy cưới ánh ngà. Từ chân dung đến điệu nhảy dưới ánh đèn.', en: 'White snow, black tuxedo and ivory dress. Portraits and dancing beneath winter lights.' },
  },
  {
    slug: 'heritage-crimson', photoCount: 15, featured: [1, 2, 15], tone: 'ruby',
    name: { vi: 'Hỷ sắc · Áo dài son', en: 'Heritage · Crimson Silk' },
    description: { vi: 'Áo dài thêu rồng phượng, sắc đỏ son và vàng dưới mái nhà cổ. Vẻ đẹp Việt với chuyển động trẻ trung.', en: 'Dragon and phoenix embroidery, crimson silk and golden lanterns under historic roofs. A joyful Vietnamese heritage story.' },
  },
  {
    slug: 'scottish-highland', photoCount: 15, featured: [1, 2, 15], tone: 'moss',
    name: { vi: 'Scotland · Lời thề vùng cao', en: 'Scotland · Highland Vows' },
    description: { vi: 'Kilt tartan, áo khoác lễ Highland và váy cưới ren trắng. Khoảnh khắc tự nhiên tại nhà nguyện đá giữa vùng cao Scotland.', en: 'Tartan kilt, Highland formal jacket, and ivory lace wedding dress. Candid moments near a Scottish Highland stone chapel.' },
  },
  {
    slug: 'korean-hanbok', photoCount: 15, featured: [1, 2, 15], tone: 'ruby',
    name: { vi: 'Hàn Quốc · Hanbok ngày cưới', en: 'Korea · Hanbok Ceremony' },
    description: { vi: 'Hanbok cưới truyền thống với hwarot thêu hoa và lễ phục chú rể, dưới mái nhà hanok. Chất ảnh phóng sự nhẹ nhàng.', en: 'Traditional embroidered bridal hwarot and groom’s ceremonial attire in a hanok courtyard, captured in a gentle documentary style.' },
  },
  {
    slug: 'japanese-shiromuku', photoCount: 15, featured: [1, 2, 15], tone: 'ink',
    name: { vi: 'Nhật Bản · Shiromuku', en: 'Japan · Shiromuku Vows' },
    description: { vi: 'Kimono cưới shiromuku màu trắng ngà và montsuki hakama, giữa khoảng sân đền gỗ mộc mạc. Ánh sáng tự nhiên và khoảnh khắc sâu lắng.', en: 'Ivory shiromuku and montsuki hakama in a quiet wooden shrine courtyard, with subtle natural light and intimate moments.' },
  },
  {
    slug: 'swiss-alpine', photoCount: 15, featured: [1, 3, 12], tone: 'moss',
    name: { vi: 'Thụy Sĩ · Lời thề giữa Alps', en: 'Switzerland · Alpine Vows' },
    description: { vi: 'Váy ren màu ngà và vest xám than giữa thung lũng Lauterbrunnen, hồ Brienz và những chalet gỗ. Nhiếp ảnh phóng sự với ánh sáng tự nhiên, chuyển động nhẹ và không khí bình yên của vùng Alps.', en: 'Ivory lace and charcoal tailoring amid the Lauterbrunnen valley, Lake Brienz and timber chalets. A documentary wedding story with natural light and authentic movement in the Swiss Alps.' },
  },
] as const;

export type AiAlbum = (typeof aiAlbums)[number];
export const totalAiAlbumPhotos = aiAlbums.reduce((sum, album) => sum + album.photoCount, 0);
export const seasonalGallery = { spring: "picnic", summer: "coast", autumn: "saigon", winter: "dalat" } as const;
// Curated selections preserve the original uploaded files and their public URLs.
// Display positions are stable for the gallery, invitation and seasonal preview.
const curatedShotOrder: Partial<Record<AiAlbum['slug'], readonly number[]>> = {
  'autumn-silk': [41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55],
  'summer-villa': [41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55],
  'spring-garden': [41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55],
  'picnic': [41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55],
  'studio': [41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55],
  'coast': [41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55],
  saigon: [42, 41, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55],
  dalat: [42, 41, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55],
};
export const albumImage = (slug: AiAlbum['slug'], shot = 1) => {
  const originalShot = curatedShotOrder[slug]?.[shot - 1] ?? shot;
  return `/images/ai-albums/${slug}/${String(originalShot).padStart(2, '0')}.webp`;
};

export function albumInquiry(locale: Locale, slug: string | null, service: string | null): string {
  const album = aiAlbums.find((item) => item.slug === slug);
  if (!album && service !== 'photo-album' && service !== 'ai-album') return '';
  if (locale === 'en') return album ? `I'd like to discuss a wedding album in the “${album.name.en}” style.` : "I'd like to discuss a wedding photo album.";
  return album ? `Mình muốn tư vấn album ảnh cưới theo phong cách “${album.name.vi}”.` : 'Mình muốn tư vấn làm album ảnh cưới.';
}
