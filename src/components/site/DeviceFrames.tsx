import type { Locale } from '@/i18n/routing';
import { getMessages } from '@/lib/i18n';
import { EnvelopeDemo } from './EnvelopeDemo';

type DeviceFramesProps = {
  portrait?: string;
  landscape?: string;
  mode: 'portrait' | 'landscape';
  locale?: Locale;
  showEnvelope?: boolean;
  heroImageUrl?: string;
};

/** Phone over laptop showing the invitation mock. Task 4 swaps the mock for sandboxed template HTML. */
export function DeviceFrames({ locale = 'vi', showEnvelope = true, heroImageUrl = '' }: DeviceFramesProps) {
  const demo = getMessages(locale).demo;
  return (
    <div className="stage" aria-hidden="true">
      <div className="laptop">
        <div className="screen">
          <div className="frame-fill">
            {heroImageUrl ? (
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
          {showEnvelope ? <EnvelopeDemo /> : null}
          <small>{demo.save}</small>
          <div className="names">{demo.names}</div>
          <div className="date">{demo.date}</div>
        </div>
      </div>
    </div>
  );
}
