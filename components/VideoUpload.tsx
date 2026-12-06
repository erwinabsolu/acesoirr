'use client';

import { useRef, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

const MAX = 50 * 1024 * 1024;
const TYPES = ['video/mp4', 'video/quicktime', 'video/webm'];

// Videos hebergees chez nous : l'entreprise voit le travail, jamais le compte Instagram ou TikTok.
export function VideoUpload({ userId, videos, onChange }: { userId: string; videos: string[]; onChange: (v: string[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');

  async function envoyer(file: File) {
    setErreur('');
    if (!TYPES.includes(file.type)) return setErreur('Format non pris en charge. Envoyez une vidéo MP4 ou MOV.');
    if (file.size > MAX) return setErreur('Vidéo trop lourde (50 Mo maximum). Envoyez une version plus courte ou compressée.');
    setEnvoi(true);
    const ext = file.type === 'video/quicktime' ? 'mov' : file.type === 'video/webm' ? 'webm' : 'mp4';
    const chemin = `${userId}/video-${Date.now()}.${ext}`;
    const supabase = createClient();
    const { error } = await supabase.storage.from('videos').upload(chemin, file, { contentType: file.type });
    setEnvoi(false);
    if (error) return setErreur("La vidéo n'a pas pu être envoyée. Réessayez.");
    onChange([...videos, supabase.storage.from('videos').getPublicUrl(chemin).data.publicUrl]);
  }

  return (
    <div className="stack">
      {videos.length > 0 && (
        <div className="videos-liste">
          {videos.map((v) => (
            <div key={v} className="video-item">
              <video src={v} controls playsInline preload="metadata" />
              <button type="button" className="btn btn-ghost" onClick={() => onChange(videos.filter((x) => x !== v))}>
                Retirer
              </button>
            </div>
          ))}
        </div>
      )}
      {videos.length < 3 && (
        <button type="button" className="btn btn-ghost" onClick={() => input.current?.click()} disabled={envoi}>
          {envoi ? 'Envoi en cours…' : videos.length ? 'Ajouter une autre vidéo' : 'Ajouter une vidéo'}
        </button>
      )}
      {erreur && <p className="erreur">{erreur}</p>}
      <input
        ref={input}
        type="file"
        accept="video/mp4,video/quicktime,video/webm"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) envoyer(f);
          e.target.value = '';
        }}
      />
    </div>
  );
}
