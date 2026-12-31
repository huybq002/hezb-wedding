'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { saveTemplate } from '@/lib/actions/templates';
import type { AdminCategory, AdminTemplate } from '@/lib/queries/admin';
import { TemplateFrame } from '@/components/site/TemplateFrame';
import { uploadOptimizedImage } from './use-inline-images';
import { ImageUploader } from './ImageUploader';
import { replaceTemplateCover, templateCover } from '@/lib/template-cover';
import { readInvitationOptions, writeInvitationOptions, type InvitationOptions, type InvitationSeason, type InvitationProfile } from '@/lib/invitation-options';
import { signatureDirection } from '@/lib/invitation-extras';
import { useFormGuard } from './use-form-guard';

type Labels = {
  slug: string; nameVi: string; nameEn: string; category: string; noCategory: string; color: string; tags: string; tagsHint: string;
  htmlPortrait: string; htmlLandscape: string; previewPortrait: string; previewLandscape: string; missingOrientation: string; thumbnail: string;
  published: string; featured: string; sortOrder: string; save: string; saving: string; saved: string; unsaved: string; cancel: string; noPreview: string;
};

type Props = { template: AdminTemplate | null; categories: AdminCategory[]; colors: Record<string, string>; storageHost: string; labels: Labels };

export function TemplateEditor({ template, categories, colors, storageHost, labels }: Props) {
  const router = useRouter();
  const guard = useFormGuard();
  const [pending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);
  const [slug, setSlug] = useState(template?.slug ?? '');
  const [nameVi, setNameVi] = useState(template?.name.vi ?? '');
  const [nameEn, setNameEn] = useState(template?.name.en ?? '');
  const [categoryId, setCategoryId] = useState(template?.categoryId ?? '');
  const [colorLabel, setColorLabel] = useState(template?.colorLabel ?? Object.keys(colors)[0] ?? '');
  const [tags, setTags] = useState((template?.tags ?? []).join(', '));
  const [portrait, setPortrait] = useState(template?.htmlPortrait ?? '');
  const [landscape, setLandscape] = useState(template?.htmlLandscape ?? '');
  const [thumbnail, setThumbnail] = useState(template?.thumbnailUrl ?? '');
  const [published, setPublished] = useState(template?.isPublished ?? false);
  const [featured, setFeatured] = useState(template?.isFeatured ?? false);
  const [sortOrder, setSortOrder] = useState(template?.sortOrder ?? 0);
  const cover = templateCover(portrait) || templateCover(landscape);
  const options=readInvitationOptions(portrait || landscape);
  const signature=signatureDirection(portrait || landscape);
  function updateOptions(patch:Partial<InvitationOptions>){
    const next={...options,...patch};
    setPortrait(html=>writeInvitationOptions(html,next));setLandscape(html=>writeInvitationOptions(html,next));guard.markDirty();
  }
  async function uploadAlbum(files:FileList|null){
    if(!files?.length||uploading)return;
    setUploading(true);setMessage('');setFailed(false);
    try{const urls:string[]=[];for(const file of Array.from(files).slice(0,30))urls.push(await uploadOptimizedImage('wedding-media',file,'album-'));updateOptions({albumUrls:urls});}
    catch(err){setFailed(true);setMessage(err instanceof Error?err.message:'Không tải được album.');}
    finally{setUploading(false)}
  }
  const missing = portrait.trim() === '' || landscape.trim() === '';

  function change<T>(setter: (value: T) => void) {
    return (value: T) => { setter(value); guard.markDirty(); };
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (uploading) return;
    setMessage('');
    startTransition(async () => {
      const result = await saveTemplate({
        slug, name: { vi: nameVi, en: nameEn }, categoryId: categoryId || null, colorLabel,
        tags: tags.split(',').map((tag) => tag.trim()).filter(Boolean),
        htmlPortrait: portrait.trim() === '' ? null : portrait, htmlLandscape: landscape.trim() === '' ? null : landscape,
        thumbnailUrl: thumbnail, isFeatured: featured, isPublished: published, sortOrder,
      }, template?.id);
      setFailed(!result.ok);
      if (result.ok) {
        guard.clearDirty();
        setMessage(labels.saved);
        router.push('/admin/templates');
        router.refresh();
      } else {
        setMessage(result.message);
      }
    });
  }

  return (
    <form ref={guard.formRef} className="admin-form" onSubmit={submit} noValidate>
      {guard.dirty ? <p className="admin-dirty" role="status">{labels.unsaved}</p> : null}
      {message ? <p className={failed ? 'field-error' : 'form-success'} role={failed ? 'alert' : 'status'}>{message}</p> : null}
      <div className="admin-grid">
        <div className="form-field"><label htmlFor="tpl-slug">{labels.slug}</label><input id="tpl-slug" value={slug} onChange={(event) => change(setSlug)(event.target.value)} required /></div>
        <div className="form-field"><label htmlFor="tpl-name-vi">{labels.nameVi}</label><input id="tpl-name-vi" value={nameVi} onChange={(event) => change(setNameVi)(event.target.value)} required /></div>
        <div className="form-field"><label htmlFor="tpl-name-en">{labels.nameEn}</label><input id="tpl-name-en" value={nameEn} onChange={(event) => change(setNameEn)(event.target.value)} /></div>
        <div className="form-field"><label htmlFor="tpl-category">{labels.category}</label>
          <select id="tpl-category" value={categoryId} onChange={(event) => change(setCategoryId)(event.target.value)}>
            <option value="">{labels.noCategory}</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name.vi}</option>)}
          </select></div>
        <div className="form-field"><label htmlFor="tpl-color">{labels.color}</label>
          <select id="tpl-color" value={colorLabel} onChange={(event) => change(setColorLabel)(event.target.value)}>
            {Object.entries(colors).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
          </select></div>
        <div className="form-field"><label htmlFor="tpl-tags">{labels.tags}</label><input id="tpl-tags" value={tags} onChange={(event) => change(setTags)(event.target.value)} aria-describedby="tpl-tags-hint" /><small id="tpl-tags-hint" className="muted">{labels.tagsHint}</small></div>
        <div className="form-field"><label htmlFor="tpl-order">{labels.sortOrder}</label><input id="tpl-order" type="number" min={0} value={sortOrder} onChange={(event) => change(setSortOrder)(Number(event.target.value))} /></div>
      </div>
      {cover ? <div className="form-field"><ImageUploader bucket="wedding-media" label="Ảnh bìa thiệp (cả điện thoại và máy tính)" value={cover} persistedValue={templateCover(template?.htmlPortrait ?? '') || templateCover(template?.htmlLandscape ?? '')} onBusyChange={setUploading} cleanupUnsaved={false} pasteAnywhere={false} allowRemove={false} onUploaded={(url) => {
        if (!url) return;
        setPortrait((html) => replaceTemplateCover(html, url));
        setLandscape((html) => replaceTemplateCover(html, url));
        setThumbnail(url);
        guard.markDirty();
      }} /><small>Ảnh mới được áp dụng cho cả hai phiên bản và được lưu khi bấm Lưu.</small></div> : null}
      {signature ? <section className="admin-form" style={{border:'1px solid #ded8d2',padding:16,borderRadius:14}}>
        <h2>Thông tin thiệp cưới</h2>
        <div className="admin-grid">{([
          ['bride','Tên cô dâu','text'],['groom','Tên chú rể','text'],['brideParents','Gia đình nhà gái','text'],['groomParents','Gia đình nhà trai','text'],
          ['brideDate','Ngày vu quy','date'],['brideTime','Giờ vu quy','time'],['brideVenue','Nơi tổ chức vu quy','text'],
          ['ceremonyDate','Ngày thành hôn','date'],['ceremonyTime','Giờ thành hôn','time'],['venue','Tên địa điểm tiệc cưới','text'],['address','Địa chỉ tiệc cưới','text']
        ] as [keyof InvitationProfile,string,string][]).map(([key,label,type])=><div className="form-field" key={key}><label htmlFor={'profile-'+key}>{label}</label><input id={'profile-'+key} type={type} value={options.profile[key]} onChange={e=>updateOptions({profile:{...options.profile,[key]:e.target.value}})}/></div>)}</div>
        <div className="form-field"><label htmlFor="profile-story">Câu chuyện tình yêu</label><textarea id="profile-story" rows={3} value={options.profile.story} onChange={e=>updateOptions({profile:{...options.profile,story:e.target.value}})}/></div>
        <div className="form-field"><label htmlFor="profile-thanks">Lời cảm ơn</label><textarea id="profile-thanks" rows={3} value={options.profile.thanks} onChange={e=>updateOptions({profile:{...options.profile,thanks:e.target.value}})}/></div>
        <h2>Ảnh cưới &amp; mừng cưới</h2>
        <div className="admin-grid">
          <div className="form-field"><label htmlFor="album-season">Bộ album 4 mùa</label><select id="album-season" value={options.season} onChange={e=>updateOptions({season:e.target.value as InvitationSeason|'',albumUrls:[],useAlbumCover:!!e.target.value})}><option value="">Tự chọn theo phong cách</option><option value="spring">Xuân</option><option value="summer">Hạ</option><option value="autumn">Thu</option><option value="winter">Đông</option></select></div>
          <div className="form-field"><label htmlFor="cover-x">Căn ngang ảnh bìa · {options.coverX}%</label><input id="cover-x" type="range" min="0" max="100" value={options.coverX} onChange={e=>updateOptions({coverX:Number(e.target.value)})}/><label htmlFor="cover-y">Căn dọc · {options.coverY}%</label><input id="cover-y" type="range" min="0" max="100" value={options.coverY} onChange={e=>updateOptions({coverY:Number(e.target.value)})}/></div>
        </div>
        <div className="form-field"><label htmlFor="custom-album">Hoặc tải album ảnh khách hàng (tối đa 30 ảnh, thay bộ mẫu)</label><input id="custom-album" type="file" accept="image/png,image/jpeg,image/webp,image/avif" multiple disabled={uploading} onChange={e=>void uploadAlbum(e.target.files)}/>{options.albumUrls.length>0?<><p>{options.albumUrls.length} ảnh đã chọn</p><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(70px,1fr))',gap:6}}>{options.albumUrls.map((url,i)=><div key={url}><div style={{aspectRatio:'1',backgroundImage:`url(${url})`,backgroundSize:'contain',backgroundPosition:'center',backgroundRepeat:'no-repeat'}}/><button className="btn" type="button" onClick={()=>updateOptions({albumUrls:options.albumUrls.filter((_,idx)=>idx!==i)})}>Xóa</button></div>)}</div><button className="btn" type="button" onClick={()=>updateOptions({albumUrls:[]})}>Dùng album AI</button></>:null}</div>
        <label className="admin-check"><input type="checkbox" checked={options.useAlbumCover} onChange={e=>updateOptions({useAlbumCover:e.target.checked})}/>Dùng ảnh đầu album làm ảnh bìa thiệp</label>
        <p>Chỉ tải mã QR nhận tiền đã được cô dâu/chú rể xác nhận. Thiệp mẫu chưa có tài khoản mặc định.</p>
        <div className="admin-grid">
          <div><ImageUploader bucket="wedding-media" label="QR cô dâu" value={options.brideQr} persistedValue={readInvitationOptions(template?.htmlPortrait??'').brideQr} onUploaded={url=>updateOptions({brideQr:url})} onBusyChange={setUploading} cleanupUnsaved={false} pasteAnywhere={false} preserveOriginal/><div className="form-field"><label htmlFor="bride-account">Tên người nhận / ngân hàng</label><input id="bride-account" maxLength={120} value={options.brideAccount} onChange={e=>updateOptions({brideAccount:e.target.value})}/></div></div>
          <div><ImageUploader bucket="wedding-media" label="QR chú rể" value={options.groomQr} persistedValue={readInvitationOptions(template?.htmlPortrait??'').groomQr} onUploaded={url=>updateOptions({groomQr:url})} onBusyChange={setUploading} cleanupUnsaved={false} pasteAnywhere={false} preserveOriginal/><div className="form-field"><label htmlFor="groom-account">Tên người nhận / ngân hàng</label><input id="groom-account" maxLength={120} value={options.groomAccount} onChange={e=>updateOptions({groomAccount:e.target.value})}/></div></div>
        </div>
      </section>:null}
      <ImageUploader bucket="wedding-media" label={labels.thumbnail} value={thumbnail} persistedValue={template?.thumbnailUrl ?? ''} onUploaded={change(setThumbnail)} onBusyChange={setUploading} pasteAnywhere={!cover} cleanupUnsaved={!cover} />
      {missing ? <p className="admin-note" role="note">{labels.missingOrientation}</p> : null}
      <div className="admin-html">
        <div>
          <div className="form-field"><label htmlFor="tpl-portrait">{labels.htmlPortrait}</label><textarea id="tpl-portrait" rows={14} spellCheck={false} value={portrait} onChange={(event) => change(setPortrait)(event.target.value)} /></div>
          <p className="eyebrow">{labels.previewPortrait}</p>
          <div className="ft-phone"><TemplateFrame html={portrait.trim() === '' ? null : portrait} mode="portrait" storageHost={storageHost} title={labels.previewPortrait} noPreviewLabel={labels.noPreview} /></div>
        </div>
        <div>
          <div className="form-field"><label htmlFor="tpl-landscape">{labels.htmlLandscape}</label><textarea id="tpl-landscape" rows={14} spellCheck={false} value={landscape} onChange={(event) => change(setLandscape)(event.target.value)} /></div>
          <p className="eyebrow">{labels.previewLandscape}</p>
          <div className="ft-laptop"><TemplateFrame html={landscape.trim() === '' ? null : landscape} mode="landscape" storageHost={storageHost} title={labels.previewLandscape} noPreviewLabel={labels.noPreview} /></div>
        </div>
      </div>
      <div className="admin-checks">
        <label className="admin-check"><input type="checkbox" checked={published} onChange={(event) => change(setPublished)(event.target.checked)} />{labels.published}</label>
        <label className="admin-check"><input type="checkbox" checked={featured} onChange={(event) => change(setFeatured)(event.target.checked)} />{labels.featured}</label>
      </div>
      <div className="admin-actions">
        <button className="btn primary" type="submit" disabled={pending || uploading}>{pending ? labels.saving : labels.save}</button>
        <button className="btn" type="button" onClick={() => router.push('/admin/templates')}>{labels.cancel}</button>
      </div>
    </form>
  );
}
