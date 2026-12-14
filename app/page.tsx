import { fetchCourses } from "@/lib/courses";
import HubClient from "./hub-client";

// Revalidate course content every 60s (ISR): WordPress edits appear
// within a minute without a redeploy. With no WPGraphQL endpoint set,
// fetchCourses() returns bundled demo data, so the live site always works.
export const revalidate = 60;

export default async function Home() {
  const courses = await fetchCourses();
  return <HubClient courses={courses} />;
}
