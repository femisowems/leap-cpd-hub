import * as React from "react";
import { Section } from "@react-email/components";
import {
  Badge,
  DetailsCard,
  EmailShell,
  Headline,
  INK,
  MUTED,
  NAVY,
  Paragraph,
  PrimaryButton,
  SITE_URL,
  fontStack,
} from "./_shared";

/**
 * Marketing invite — LEAP Initial Training (CPD Training Hub).
 *
 * Subject: "Earn your 3 Professionalism Hours — LEAP Initial Training is open"
 * (exported below so the sending code and the template can't drift apart).
 *
 * Merge fields arrive as props; wire them to the ESP/CRM at send time.
 */

export const subject =
  "Earn your 3 Professionalism Hours — LEAP Initial Training is open";

export interface CpdInviteProps {
  firstName?: string;
  sessionDate?: string;
  sessionTime?: string;
  registerUrl?: string;
}

const agenda = [
  "Running your practice in one synchronized system — matters, documents, accounting",
  "Automated court forms across common areas of law",
  "Legal AI in LEAP: Matter AI and AI prompt templates for drafting",
];

export default function CpdInvite({
  firstName = "{{firstName}}",
  sessionDate = "Thursday, January 15, 2027",
  sessionTime = "12:00–3:00 PM ET",
  registerUrl = SITE_URL,
}: CpdInviteProps) {
  return (
    <EmailShell preview="Law Society of Ontario approved. Live webinar + on-demand. Register in 60 seconds.">
      <Badge>LSO-APPROVED · 3 PROFESSIONALISM HOURS</Badge>
      <Headline>
        Work smarter, not harder.
        <br />
        Your CPD hours, handled.
      </Headline>

      <Section style={{ padding: "14px 28px 0" }}>
        <Paragraph>
          Hi {firstName} — LEAP&rsquo;s Initial Training Program is approved
          by the Law Society of Ontario for{" "}
          <strong>3 Professionalism Hours</strong>, and the next live session
          is open for registration.
        </Paragraph>
      </Section>

      <DetailsCard
        rows={[
          ["📅 Next live session —", `${sessionDate}, ${sessionTime}`],
          ["💻 Live webinar + on-demand —", "attend live for Q&A, or watch anytime"],
          ["🏅 Certificate included —", "hours tracked toward Ontario's 12-hour target"],
        ]}
      />

      <Section style={{ padding: "20px 28px 0" }}>
        <Paragraph style={{ marginBottom: "8px" }}>
          <strong style={{ color: NAVY }}>What you&rsquo;ll cover</strong>
        </Paragraph>
        <table
          role="presentation"
          cellPadding={0}
          cellSpacing={0}
          style={{ borderCollapse: "collapse", marginBottom: "20px" }}
        >
          <tbody>
            {agenda.map((item) => (
              <tr key={item}>
                <td
                  style={{
                    color: INK,
                    fontFamily: fontStack,
                    fontSize: "15px",
                    lineHeight: "1.65",
                    padding: "0 0 6px",
                    verticalAlign: "top",
                  }}
                >
                  {"•  "}
                  {item}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <PrimaryButton href={registerUrl}>REGISTER NOW →</PrimaryButton>

        <Paragraph
          style={{ marginTop: "14px", fontSize: "13px", color: MUTED }}
        >
          Takes 60 seconds. Can&rsquo;t make it live? Register anyway —
          we&rsquo;ll send the recording and your certificate still counts on
          completion.
        </Paragraph>
      </Section>
    </EmailShell>
  );
}
