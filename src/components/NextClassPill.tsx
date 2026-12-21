import Link from 'next/link';
import { ArrowRight, Calendar } from '@/components/icons';
import styles from './NextClassPill.module.css';

/** A short, clickable line with the next start date, for the top of a page. */
export default function NextClassPill({ text, href = '/apply' }: { text: string; href?: string }) {
  return (
    <p className={styles.wrap}>
      <Link href={href} className={styles.pill}>
        <Calendar size={18} aria-hidden="true" />
        <span>{text}</span>
        <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </p>
  );
}
