"use client";

import { useState } from 'react';
import Image from 'next/image';
import styles from './LaptopGallery.module.css';

/** Main laptop picture with small pictures you can tap to swap it. */
export default function LaptopGallery({ images, name }: { images: string[]; name: string }) {
  const [current, setCurrent] = useState(0);
  const views = images.length ? images : ['/images/og-default.jpg'];
  return (
    <div>
      <div className={styles.main}>
        <Image
          key={views[current]}
          src={views[current]}
          alt={current === 0 ? name : `${name}, picture ${current + 1}`}
          fill
          loading="eager"
          fetchPriority="high"
          sizes="(max-width: 760px) 92vw, 560px"
        />
      </div>
      {views.length > 1 && (
        <div className={styles.thumbs}>
          {views.map((src, i) => (
            <button key={src} type="button" onClick={() => setCurrent(i)} aria-label={`Show picture ${i + 1} of ${views.length}`} aria-pressed={i === current} className={styles.thumb}>
              <Image src={src} alt="" width={96} height={96} sizes="96px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
