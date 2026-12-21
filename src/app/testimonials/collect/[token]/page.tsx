import { redirect } from 'next/navigation';

/** Old one-time review links now open the shared review form. */
export default function OldReviewLink() {
  redirect('/review');
}
