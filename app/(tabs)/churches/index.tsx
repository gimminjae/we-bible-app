import { Redirect } from 'expo-router';
import { useAuth } from '@/contexts/auth-context';
import { groupIdOf } from '@/lib/supabase';

// Old links to the directory must never offer a group switcher.
export default function GroupEntry() {
  const group = groupIdOf(useAuth().currentUser);
  return <Redirect href={(group ? '/churches/' + group : '/') as never} />;
}
