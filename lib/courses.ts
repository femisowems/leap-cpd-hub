/**
 * Course content layer.
 *
 * Data is shaped like a WPGraphQL response from headless WordPress so the
 * frontend does not care where courses come from. To go live against a
 * Local headless WordPress site, set NEXT_PUBLIC_WPGRAPHQL_ENDPOINT and
 * fetchCourses() will query it; otherwise bundled demo data is used.
 *
 * The GraphQL query it runs (Course custom post type + ACF fields):
 *
 *   query Courses {
 *     courses(first: 50) {
 *       nodes {
 *         slug title excerpt
 *         courseFields { hours professionalismHours format date practiceArea flagship }
 *       }
 *     }
 *   }
 */
export type CourseFormat = "live" | "on-demand";
export interface Course {
  slug: string; title: string; excerpt: string;
  hours: number; professionalismHours: number;
  format: CourseFormat; date: string; practiceArea: string; flagship?: boolean;
}
/** Demo placeholder courses — dates/hours are illustrative, not LEAP facts,
 *  except the Initial Training Program's LSO approval (3 Professionalism Hours)
 *  as stated on leaplegalsoftware.com/ca. */
export const DEMO_COURSES: Course[] = [
  { slug:"initial-training-program", title:"LEAP Initial Training Program", excerpt:"Get productive in LEAP fast: matters, documents, billing and trust accounting in one guided program. Approved by the Law Society of Ontario for 3 Professionalism Hours.", hours:3, professionalismHours:3, format:"live", date:"Demo date — Jan 2027", practiceArea:"All practice areas", flagship:true },
  { slug:"trust-accounting-basics", title:"Trust Accounting Basics in LEAP", excerpt:"Matter-based legal accounting, reconciliations and the reports your bookkeeper actually needs.", hours:1.5, professionalismHours:1.5, format:"on-demand", date:"On-demand", practiceArea:"Accounting" },
  { slug:"ai-prompts-legal-drafting", title:"AI Prompts for Legal Drafting", excerpt:"Use LEAP AI Prompt Templates and Matter AI to produce high-quality first drafts in a fraction of the time.", hours:1, professionalismHours:0, format:"live", date:"Demo date — Jan 2027", practiceArea:"Legal AI" },
  { slug:"estatesearch-workflow", title:"Estatesearch Canada: Estate & Probate Workflow", excerpt:"Identify missing or unknown financial assets across banks, insurers, pensions and investment providers, inside your estate matters.", hours:1, professionalismHours:0, format:"live", date:"Demo date — Jan 2027", practiceArea:"Estate & Probate" },
  { slug:"closer-conveyancing", title:"Conveyancing with Closer in LEAP", excerpt:"Open a real estate matter and let Closer take it from start to finish: sale, purchase and refinance workflows.", hours:2, professionalismHours:0, format:"on-demand", date:"On-demand", practiceArea:"Real Estate" },
  { slug:"family-law-forms", title:"Family Law Forms & Document Automation", excerpt:"Automated court forms and document assembly for family matters, from intake to filing.", hours:1.5, professionalismHours:0, format:"on-demand", date:"On-demand", practiceArea:"Family Law" },
];
interface WpGraphqlResponse { data?: { courses?: { nodes?: Array<{slug:string;title:string;excerpt?:string;courseFields?:Partial<Course>}> } } }
export async function fetchCourses(): Promise<Course[]> {
  const endpoint = process.env.NEXT_PUBLIC_WPGRAPHQL_ENDPOINT;
  if (!endpoint) return DEMO_COURSES;
  try {
    const res = await fetch(endpoint, { method:"POST", headers:{"Content-Type":"application/json"},
      next: { revalidate: 60 }, signal: AbortSignal.timeout(8000),
      body: JSON.stringify({ query: `query Courses { courses(first: 50) { nodes { slug title excerpt courseFields { hours professionalismHours format date practiceArea flagship } } } }` }) });
    const json = (await res.json()) as WpGraphqlResponse;
    const nodes = json.data?.courses?.nodes ?? [];
    if (!nodes.length) return DEMO_COURSES;
    const decode = (t: string) => t.replace(/&amp;/g,"&").replace(/&#0?39;|&rsquo;/g,"'").replace(/&quot;/g,'"').replace(/&hellip;/g,"…").trim();
    return nodes.map(n => ({ slug:n.slug, title:decode(n.title), excerpt:decode((n.excerpt??"").replace(/<[^>]+>/g,"")),
      hours:n.courseFields?.hours??0, professionalismHours:n.courseFields?.professionalismHours??0,
      format:(n.courseFields?.format as CourseFormat)??"on-demand", date:n.courseFields?.date??"",
      practiceArea:n.courseFields?.practiceArea??"", flagship:!!n.courseFields?.flagship }))
      .sort((a, b) => Number(b.flagship) - Number(a.flagship));
  } catch { return DEMO_COURSES; }
}
