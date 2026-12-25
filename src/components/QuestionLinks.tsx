import Link from 'next/link';
import styles from './QuestionLinks.module.css';
import { QUESTION_GROUPS } from '@/data/startQuestions';

/** Common questions with a one-line answer, each leading to the full article. */
export default function QuestionLinks({ liveSlugs }: { liveSlugs?: Set<string> }) {
  return (
    <div className={styles.groups}>
      {QUESTION_GROUPS.map((group) => {
        const items = liveSlugs ? group.items.filter((i) => liveSlugs.has(i.slug)) : group.items;
        if (!items.length) return null;
        return (
          <section key={group.id} className={styles.group} aria-labelledby={`q-${group.id}`}>
            <h2 id={`q-${group.id}`} className={styles.groupTitle}>{group.title}</h2>
            <ul className={styles.list}>
              {items.map((item) => (
                <li key={item.slug}>
                  <h3 className={styles.question}><Link href={`/blog/${item.slug}`}>{item.q}</Link></h3>
                  <p className={styles.answer}>{item.a}</p>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
