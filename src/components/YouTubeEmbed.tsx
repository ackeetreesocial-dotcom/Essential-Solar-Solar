import { useState } from 'react';
import { Play, ExternalLink } from 'lucide-react';

interface YouTubeEmbedProps {
  videoId: string;
  title: string;
  aspectClass?: string;
}

export function YouTubeEmbed({ videoId, title, aspectClass = 'aspect-video' }: YouTubeEmbedProps) {
  const [playing, setPlaying] = useState(false);

  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const thumbUrl = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

  return (
    <div className={`surface-dark relative w-full ${aspectClass} rounded-lg overflow-hidden border border-[#D6CCB9] bg-[#232522]`}>
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="w-full h-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Play video: ${title}`}
          className="group relative w-full h-full block cursor-pointer text-left"
        >
          <img
            src={thumbUrl}
            alt={title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-[#232522]/35 group-hover:bg-[#232522]/20 transition-colors flex items-center justify-center">
            <span className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#232522]/90 group-hover:bg-[#232522] text-[#F7F4ED] flex items-center justify-center shadow-lg border-2 border-[#B7A486] transition-colors">
              <Play className="w-6 h-6 fill-current ml-0.5" />
            </span>
          </div>
        </button>
      )}
      {!playing && (
        <a
          href={watchUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${title} on YouTube`}
          className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#F7F4ED]/95 text-[#232522] hover:text-[#785B32] text-[12px] font-semibold border border-[#D6CCB9] transition-colors"
        >
          <span>YouTube</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      )}
    </div>
  );
}
