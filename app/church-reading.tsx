import { Redirect, useLocalSearchParams } from "expo-router";

// Keep links from earlier app versions on the same community home.
export default function PreviousReadingLink() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return (
    <Redirect
      href={
        (id && /^[1-9][0-9]*$/.test(id)
          ? `/churches/${id}`
          : "/churches") as never
      }
    />
  );
}
