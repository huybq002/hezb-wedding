import type { LocalizedText } from '../i18n-content.ts';
import { defaultTheme } from '../theme.ts';
import type { ItemIcon, ItemKind, NavGroup, SectionKind, SiteSettings, StoredPayload } from '../../types/wedding.ts';

const t = (vi: string, en: string): LocalizedText => ({ vi, en });

export type RawSettings = Omit<SiteSettings, 'seoTitle' | 'seoDescription' | 'copyright'> & {
  seoTitle: LocalizedText;
  seoDescription: LocalizedText;
  copyright: LocalizedText;
};

export const fixtureSettings: RawSettings = {
  theme: defaultTheme,
  heroImageUrl: '/images/wedding-hero.webp',
  zaloUrl: '',
  phone: '',
  showZalo: false,
  showPhone: false,
  heartsEnabled: true,
  envelopeEnabled: true,
  seoTitle: t('Hezb Wedding · Thiệp cưới online', 'Hezb Wedding · Online wedding invitations'),
  seoDescription: t(
    'Thiệp cưới online lung linh: phong thư mở ra, nhạc nền, đếm ngược, xác nhận tham dự. Xem mẫu thật và nhận tư vấn miễn phí.',
    'Beautiful online wedding invitations with an opening envelope, music, countdown and RSVP. Preview real templates and get free advice.',
  ),
  copyright: t('© Hezb Wedding. Bảo lưu mọi quyền.', '© Hezb Wedding. All rights reserved.'),
};

export type RawSection = {
  key: string;
  kind: SectionKind;
  enabled: boolean;
  sortOrder: number;
  eyebrow: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
};
export type RawItem = { sectionKey: string; kind: ItemKind; sortOrder: number; payload: StoredPayload };
export type RawNav = { group: NavGroup; label: LocalizedText; href: string; sortOrder: number };

const section = (key: string, kind: SectionKind, sortOrder: number, eyebrow: LocalizedText, title: LocalizedText, subtitle: LocalizedText): RawSection => ({
  key, kind, enabled: true, sortOrder, eyebrow, title, subtitle,
});

export const fixtureSections: RawSection[] = [
  section('hero', 'hero', 10, t('Thiệp cưới online', 'Online wedding invitations'), t('Mỗi tấm thiệp, *một lời hẹn ước* lung linh', 'Every invitation, *a promise* worth keeping'), t('Phong thư mở ra, nhạc nền, đếm ngược và xác nhận tham dự. Khám phá mẫu thiệp dành riêng cho câu chuyện của bạn.', 'An opening envelope, music, countdown and RSVP. Find the invitation that tells your story.')),
  section('products', 'products', 20, t('Trải nghiệm thiệp cưới', 'Invitation experience'), t('Một tấm thiệp, *trọn vẹn yêu thương*', 'One invitation, *a whole love story*'), t('Từ album ảnh đến xác nhận tham dự, mọi tính năng hội tụ trong một đường dẫn thiệp cưới online.', 'From photo albums to RSVP, every feature lives in one online invitation link.')),
  section('popular_templates', 'popular_templates', 30, t('Thư viện mẫu', 'Template library'), t('Mẫu thiệp được yêu thích', 'Most loved templates'), t('Bấm vào mẫu để xem bản 9:16 trên điện thoại hoặc 16:9 trên máy tính.', 'Open a template to see the 9:16 phone view or the 16:9 desktop view.')),
  section('steps', 'steps', 40, t('Cách thực hiện', 'How it works'), t('3 bước để có thiệp của bạn', '3 steps to your invitation'), t('Đơn giản, nhanh và có người đồng hành.', 'Simple, quick and with someone beside you.')),
  section('why', 'why', 50, t('Vì sao chọn chúng tôi', 'Why choose us'), t('Thiệp đẹp, gọn và dễ chia sẻ', 'Beautiful, light and easy to share'), t('Những điều khách mời và cô dâu chú rể đều thích.', 'What guests and the couple both love.')),
  section('plans', 'plans', 60, t('Bảng giá', 'Pricing'), t('Bảng giá thiệp cưới online', 'Online wedding invitation pricing'), t('Giá tham khảo, liên hệ để nhận tư vấn chính xác.', 'Indicative prices; contact us for an exact quote.')),
  section('faq', 'faq', 70, t('Câu hỏi thường gặp', 'FAQ'), t('Bạn hỏi, chúng tôi trả lời', 'You ask, we answer'), t('', '')),
  section('cta', 'cta', 80, t('Liên hệ', 'Contact'), t('Nhận tư vấn miễn phí', 'Get free advice'), t('Để lại thông tin, chúng tôi sẽ gọi lại trong vòng một ngày làm việc.', 'Leave your details and we will call you back within one working day.')),
];

const icon = (value: ItemIcon): ItemIcon => value;
const it = (sectionKey: string, kind: ItemKind, sortOrder: number, payload: StoredPayload): RawItem => ({ sectionKey, kind, sortOrder, payload });

export const fixtureItems: RawItem[] = [
  it('hero', 'hero_point', 10, { text: t('Phong thư mở ra khi khách chạm vào', 'An envelope that opens at a touch') }),
  it('hero', 'hero_point', 20, { text: t('Nhạc nền, đếm ngược, bản đồ chỉ đường', 'Music, countdown and a directions map') }),
  it('hero', 'hero_point', 30, { text: t('Khách xác nhận tham dự ngay trên thiệp', 'Guests RSVP right on the invitation') }),
  it('products', 'product', 10, { title: t('Thiệp cưới online', 'Online invitation'), body: t('Một đường dẫn đẹp, chạy mượt trên mọi điện thoại.', 'One beautiful link that runs smoothly on any phone.'), icon: icon('mail'), imageUrl: '/images/wedding-editorial-1.webp', link: '/templates', badge: t('Phổ biến', 'Popular') }),
  it('products', 'product', 20, { title: t('Quản lý khách mời', 'Guest management'), body: t('Danh sách khách, trạng thái xác nhận và ghi chú.', 'Guest list, RSVP status and notes.'), icon: icon('users'), imageUrl: '/images/wedding-editorial-2.webp', link: '#contact', badge: t('', '') }),
  it('products', 'product', 30, { title: t('Album ảnh cưới', 'Wedding album'), body: t('Ảnh cưới trình bày như một cuốn sách số.', 'Wedding photos laid out like a digital book.'), icon: icon('camera'), imageUrl: '/images/wedding-editorial-3.webp', link: '#contact', badge: t('', '') }),
  it('steps', 'step', 10, { title: t('Chọn mẫu', 'Pick a template'), body: t('Xem mẫu thật, chọn màu và phong cách bạn thích.', 'Preview real templates and choose the colour and style you like.'), icon: icon('palette'), tagLabel: t('Bước 1', 'Step 1') }),
  it('steps', 'step', 20, { title: t('Gửi thông tin', 'Send your details'), body: t('Cho chúng tôi biết ngày cưới, địa điểm và ảnh của bạn.', 'Tell us your date, venue and photos.'), icon: icon('message-circle'), tagLabel: t('Bước 2', 'Step 2') }),
  it('steps', 'step', 30, { title: t('Nhận thiệp và chia sẻ', 'Receive and share'), body: t('Nhận đường dẫn, gửi cho khách qua Zalo hoặc tin nhắn.', 'Get your link and send it to guests by chat.'), icon: icon('share'), tagLabel: t('Bước 3', 'Step 3') }),
  it('why', 'why', 10, { title: t('Đẹp trên mọi màn hình', 'Beautiful on every screen'), body: t('Khung dọc 9:16 cho điện thoại và ngang 16:9 cho máy tính.', 'A 9:16 phone frame and a 16:9 desktop frame.'), icon: icon('sparkles') }),
  it('why', 'why', 20, { title: t('Nhanh gọn', 'Quick to set up'), body: t('Có thiệp đầu tiên trong vòng một ngày.', 'Get your first invitation within a day.'), icon: icon('clock') }),
  it('why', 'why', 30, { title: t('Xác nhận tham dự dễ dàng', 'Easy RSVP'), body: t('Khách bấm một nút, bạn thấy ngay danh sách.', 'Guests tap once and you see the list straight away.'), icon: icon('check-circle') }),
  it('plans', 'plan', 10, { name: t('Cơ bản', 'Basic'), price: t('', ''), amountVnd: 299000, priceFrom: true, duration: t('Lưu trữ 6 tháng', 'Hosted for 6 months'), features: [t('Nhạc nền', 'Background music'), t('Đếm ngược', 'Countdown'), t('Bản đồ chỉ đường', 'Directions map')], highlighted: false, badge: t('', '') }),
  it('plans', 'plan', 20, { name: t('Nâng cao', 'Plus'), price: t('', ''), amountVnd: 599000, priceFrom: true, duration: t('Lưu trữ 12 tháng', 'Hosted for 12 months'), features: [t('Mọi tính năng gói Cơ bản', 'Everything in Basic'), t('Xác nhận tham dự', 'RSVP'), t('Album ảnh', 'Photo album')], highlighted: true, badge: t('Được chọn nhiều', 'Most chosen') }),
  it('plans', 'plan', 30, { name: t('Trọn gói', 'Complete'), price: t('Liên hệ', 'Contact us'), amountVnd: null, priceFrom: false, duration: t('Lưu trữ 24 tháng', 'Hosted for 24 months'), features: [t('Thiết kế riêng theo yêu cầu', 'Custom design'), t('Quản lý khách mời', 'Guest management'), t('Hỗ trợ ưu tiên', 'Priority support')], highlighted: false, badge: t('', '') }),
  it('faq', 'faq', 10, { question: t('Thiệp online có cần cài ứng dụng không?', 'Do guests need an app?'), answer: t('Không. Khách chỉ cần mở đường dẫn trên điện thoại hoặc máy tính.', 'No. Guests just open the link on a phone or computer.') }),
  it('faq', 'faq', 20, { question: t('Bao lâu thì nhận được thiệp?', 'How long until I get my invitation?'), answer: t('Thường trong vòng 1 đến 3 ngày làm việc sau khi bạn gửi đủ thông tin.', 'Usually 1 to 3 working days after you send all details.') }),
  it('faq', 'faq', 30, { question: t('Tôi có sửa được nội dung sau khi nhận không?', 'Can I edit after delivery?'), answer: t('Có. Hãy liên hệ và chúng tôi chỉnh sửa giúp bạn.', 'Yes. Contact us and we will update it for you.') }),
];

const n = (group: NavGroup, sortOrder: number, vi: string, en: string, href: string): RawNav => ({ group, label: t(vi, en), href, sortOrder });

export const fixtureNav: RawNav[] = [
  n('header', 10, 'Mẫu thiệp', 'Templates', '/templates'),
  n('header', 20, 'Tính năng', 'Features', '#why'),
  n('header', 30, 'Bảng giá', 'Pricing', '#plans'),
  n('header', 40, 'Liên hệ', 'Contact', '#contact'),
  n('footer_explore', 10, 'Mẫu thiệp', 'Templates', '/templates'),
  n('footer_explore', 20, 'Bảng giá', 'Pricing', '#plans'),
  n('footer_support', 10, 'Câu hỏi thường gặp', 'FAQ', '#faq'),
  n('footer_support', 20, 'Liên hệ', 'Contact', '#contact'),
  n('footer_occasions', 10, 'Thiệp cưới', 'Weddings', '/templates'),
];
