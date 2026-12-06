import type { Locale } from '@/i18n/routing';
import { getMessages } from '@/lib/i18n';
import { EnvelopeDemo } from './EnvelopeDemo';
import { TemplateFrame } from './TemplateFrame';

type DeviceFramesProps = {
  portrait?: string | null;
  landscape?: string | null;
  mode: 'portrait' | 'landscape';
  locale?: Locale;
  showEnvelope?: boolean;
  heroImageUrl?: string;
  storageHost?: string;
};

/** Phone over laptop. Shows real template HTML when given, otherwise the illustrated invitation mock. */
export function DeviceFrames({ portrait = null, landscape = null, locale = 'vi', showEnvelope = true, heroImageUrl = '', storageHost = 'localhost' }: DeviceFramesProps) {
  const demo = getMessages(locale).demo;
  return (
    <div className="stage" aria-hidden="true">
      <div className="laptop">
        <div className="screen">
          <div className="frame-fill">
            {landscape ? (
              <TemplateFrame html={landscape} mode="landscape" storageHost={storageHost} />
            ) : heroImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={heroImageUrl} alt="" />
            ) : (
              <>
                <small>{demo.save}</small>
                <div className="names">{demo.names}</div>
                {showEnvelope ? <EnvelopeDemo /> : null}
                <div className="date">{demo.date}</div>
              </>
            )}
          </div>
        </div>
        <div className="base" />
      </div>
      <div className="phone">
        <div className="frame-fill">
          {portrait ? (
            <TemplateFrame html={portrait} mode="portrait" storageHost={storageHost} />
          ) : (
            <>
              {showEnvelope ? <EnvelopeDemo /> : null}
              <small>{demo.save}</small>
              <div className="names">{demo.names}</div>
              <div className="date">{demo.date}</div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
