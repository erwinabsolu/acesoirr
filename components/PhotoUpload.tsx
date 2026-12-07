'use client';

import { useRef, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

// Redimensionne en JPEG (max 1000 px) avant envoi : photos de telephone lourdes acceptees.
async function preparer(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const echelle = Math.min(1, 1000 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * echelle);
    canvas.height = Math.round(bitmap.height * echelle);
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.86));
    if (blob) return blob;
  } catch {}
  return file;
}

export function PhotoUpload({ userId, url, prenom, onChange }: { userId: string; url: string; prenom: string; onChange: (url: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [etat, setEtat] = useState<'' | 'envoi'>('');
  const [erreur, setErreur] = useState('');

  async function envoyer(file: File) {
    setErreur('');
    setEtat('envoi');
    const blob = await preparer(file);
    if (blob.size > 5 * 1024 * 1024) {
      setEtat('');
      return setErreur('Photo trop lourde. Essayez une autre photo.');
    }
    const type = blob.type && blob.type !== 'application/octet-stream' ? blob.type : 'image/jpeg';
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(type)) {
      setEtat('');
      return setErreur('Format non pris en charge. Utilisez une photo JPG ou PNG.');
    }
    const chemin = `${userId}/photo-${Date.now()}.${type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg'}`;
    const supabase = createClient();
    const { error } = await supabase.storage.from('photos').upload(chemin, blob, { contentType: type });
    setEtat('');
    if (error) return setErreur("La photo n'a pas pu être envoyée. Réessayez.");
    onChange(supabase.storage.from('photos').getPublicUrl(chemin).data.publicUrl);
  }

  return (
    <div className="photo-upload">
      <button type="button" className="photo-zone" onClick={() => input.current?.click()} disabled={etat === 'envoi'}>
        {url ? <img src={url} alt={`Photo de ${prenom}`} /> : <span className="photo-plus" aria-hidden="true">+</span>}
      </button>
      <div className="stack" style={{ flex: 1 }}>
        <div>
          <div className="label">Votre photo</div>
          <p className="aide">Une vraie photo de vous, visage visible. Les monteurs avec photo sont bien plus contactés.</p>
        </div>
        <button type="button" className="btn btn-ghost" onClick={() => input.current?.click()} disabled={etat === 'envoi'}>
          {etat === 'envoi' ? 'Envoi…' : url ? 'Changer ma photo' : 'Ajouter ma photo'}
        </button>
        {erreur && <p className="erreur">{erreur}</p>}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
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
