import Image from 'next/image';
import Link from 'next/link';
import { videoLength, type Video } from '@/lib/videos';

export function VideoCard({ video }: { video: Video }) {
  return (
    <article className="videocard">
      <Link href={'/academy/videos/' + video.slug}>
        <div className="videothumb">
          <Image
            src={video.poster}
            alt={'تصویر نخست ویدیوی ' + video.title}
            width={1280}
            height={720}
            unoptimized
            loading="lazy"
          />
          <span className="videoplay" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
          <span className="videotime">{videoLength(video.seconds)}</span>
        </div>
        <div className="videocopy">
          <span className="section-tag">{video.category}</span>
          <h3>{video.title}</h3>
          <p>{video.description}</p>
        </div>
      </Link>
    </article>
  );
}
