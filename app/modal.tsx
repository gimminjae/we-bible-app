import { useCopy } from '@/utils/use-copy';
import { Link } from 'expo-router';
import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function ModalScreen() {
  const tr = useCopy();
  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">{tr('모달 화면')}</ThemedText>
      <Link href="/" dismissTo style={styles.link}>
        <ThemedText type="link">{tr('홈으로 이동')}</ThemedText>
      </Link>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
  },
});
