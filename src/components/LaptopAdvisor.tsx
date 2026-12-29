import Image from 'next/image';
import Link from 'next/link';
import styles from './TeacherCard.module.css';

/** Why someone should trust our laptop advice. Facts from Elijah's own laptop history. */
export default function LaptopAdvisor() {
  return (
    <section className={styles.section}>
      <div className={styles.card}>
        <Image src="/assets/images/elijah-adeyeye.webp" alt="Elijah Adeyeye, founder of Elitech Hub" width={160} height={160} className={styles.photo} />
        <div>
          <h2>Who helps you choose</h2>
          <p>
            <strong>Elijah Adeyeye</strong> has taught cybersecurity since 2024, so he sees which laptops help students and which ones hold them back.
          </p>
          <p>
            He started in 2020 on an HP Stream with 32GB storage that could not even install Python. Later he bought a small ThinkPad for about ₦200,000 with a bad battery, replaced the battery, and it became one of the fastest laptops he has used. He knows what a small budget feels like, and what is worth paying for.
          </p>
          <Link href="/founder">Read more about Elijah</Link>
        </div>
      </div>
    </section>
  );
}
