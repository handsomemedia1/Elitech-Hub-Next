import Image from 'next/image';
import Link from 'next/link';
import styles from './TeacherCard.module.css';

/** Answers "who is teaching me?" on every course page. Facts confirmed by Elijah, December 2026. */
export default function TeacherCard() {
  return (
    <section className={styles.section}>
      <div className={styles.card}>
        <Image src="/assets/images/elijah-adeyeye.webp" alt="Elijah Adeyeye, founder and lead instructor of Elitech Hub" width={160} height={160} className={styles.photo} />
        <div>
          <h2>Who teaches you</h2>
          <p>
            <strong>Elijah Adeyeye</strong> is the founder and lead instructor of Elitech Hub. He has taught cybersecurity since 2024, first for other organisations and now in his own classes.
          </p>
          <p>
            He studied Guidance and Counselling at the University of Ibadan, so he looks at how people learn and how scammers think, not only at tools. If a course is not right for you, he will tell you before you pay.
          </p>
          <Link href="/founder">Read more about Elijah</Link>
        </div>
      </div>
    </section>
  );
}
