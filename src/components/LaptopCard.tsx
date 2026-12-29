import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from '@/components/icons';
import { laptopImages, laptopPrice } from '@/lib/laptops';
import type { Laptop } from '@/types/laptop';
import styles from './LaptopCard.module.css';

const STATUS = { limited: 'Few left', reserved: 'Reserved', sold: 'Sold' } as const;

export function LaptopCard({ laptop }: { laptop: Laptop }) {
  const image = laptopImages(laptop)[0] || '/images/og-default.jpg';
  const status = laptop.availability !== 'available' ? STATUS[laptop.availability] : null;
  const specs = [
    laptop.cpu,
    laptop.ram_gb && `${laptop.ram_gb}GB RAM`,
    laptop.storage_gb && `${laptop.storage_gb}GB ${laptop.storage_type || 'storage'}`,
    laptop.display_size,
  ].filter(Boolean).join(', ');

  return (
    <article className={styles.card}>
      <div className={styles.picture}>
        <Image src={image} alt={laptop.name} fill sizes="(max-width: 760px) 92vw, 360px" />
        {status && <span className={laptop.availability === 'sold' ? `${styles.status} ${styles.sold}` : styles.status}>{status}</span>}
        <span className={styles.tag}>{laptop.condition === 'uk-used' ? 'UK used' : 'Brand new'}</span>
      </div>
      <div className={styles.body}>
        <h3>
          <Link href={`/laptops/${laptop.slug}`}>{laptop.name.replace(/ \(UK Used\)$/i, '')}</Link>
        </h3>
        <p className={styles.specs}>{specs}</p>
        {!!laptop.use_cases?.length && <p className={styles.bestFor}>Good for: {laptop.use_cases.slice(0, 2).join(', ')}</p>}
        <div className={styles.foot}>
          <span className={styles.price}>{laptopPrice(laptop)}</span>
          <span className={styles.see} aria-hidden="true">See details <ArrowRight size={16} /></span>
        </div>
      </div>
    </article>
  );
}
