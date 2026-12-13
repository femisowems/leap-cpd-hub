import * as React from "react";
import { Column, Row, Section } from "@react-email/components";
import {
  Badge,
  DetailsCard,
  EmailShell,
  Headline,
  MUTED,
  NAVY,
  Paragraph,
  PrimaryButton,
  SecondaryButton,
  SITE_URL,
} from "./_shared";

/**
 * Post-signup confirmation — LEAP Initial Training (CPD Training Hub).
 *
 * Subject: "You're registered — LEAP Initial Training"
 * Sent immediately on registration; reminder (day before), join link
 * (1 hour before) and recording + certificate (after) follow from the
 * same system.
 */

export const subject = "You're registered — LEAP Initial Training";

export interface RegistrationConfirmationProps {
  firstName?: string;
  courseTitle?: string;
  /** Merge tag {{date}} in the site template. */
  sessionDate?: string;
  /** Merge tag {{hours}} in the site template. */
  hours?: string;
  sessionTime?: string;
  registrationId?: string;
  myHoursUrl?: string;
  moreDetailsUrl?: string;
}

export default function RegistrationConfirmation({
  firstName = "{{firstName}}",
  courseTitle = "{{courseTitle}}",
  sessionDate = "{{date}}",
  hours = "{{hours}}",
  sessionTime = "12:00–3:00 PM ET",
  registrationId = "LEAP-CPD-2026-0042",
  myHoursUrl = SITE_URL,
  moreDetailsUrl = `mailto:events@leaplegalsoftware.com?subject=${encodeURIComponent(
    "More details please — LEAP Initial Training",
  )}&body=${encodeURIComponent(
    "Hi LEAP team,\n\nPlease email me more details about the LEAP Initial Training session and the CPD Training Hub.\n\nThanks",
  )}`,
}: RegistrationConfirmationProps) {
  return (
    <EmailShell preview="Your seat is confirmed. Session details, join-link timing, and your registration number inside.">
      <Badge tone="green">✓ REGISTRATION CONFIRMED</Badge>
      <Headline>You&rsquo;re in, {firstName}.</Headline>

      <Section style={{ padding: "14px 28px 0" }}>
        <Paragraph>
          Your seat for <strong>{courseTitle}</strong> ({hours} CPD hours,
          LSO-approved) is confirmed. Here&rsquo;s everything you need:
        </Paragraph>
      </Section>

      <DetailsCard
        rows={[
          ["📅 When:", `${sessionDate}, ${sessionTime}`],
          ["💻 Where:", "Live webinar — join link arrives 1 hour before"],
          ["🏅 Hours:", `${hours} CPD hours, certificate on completion`],
          ["🎟️ Registration:", `#${registrationId}`],
        ]}
      />

      <Section style={{ padding: "20px 28px 0" }}>
        <Paragraph>
          <strong style={{ color: NAVY }}>Before the session</strong> — add it
          to your calendar, and if anything changes you can reschedule or
          switch to on-demand anytime from My Hours.
        </Paragraph>

        <Row>
          <Column style={{ paddingRight: "10px" }}>
            <PrimaryButton href={myHoursUrl}>VIEW MY HOURS →</PrimaryButton>
          </Column>
          <Column>
            <SecondaryButton href={moreDetailsUrl}>
              ✉ EMAIL ME MORE DETAILS
            </SecondaryButton>
          </Column>
        </Row>

        <Paragraph
          style={{ marginTop: "16px", fontSize: "13px", color: MUTED }}
        >
          We&rsquo;ll send a reminder the day before, the join link an hour
          before, and the recording + certificate after.
        </Paragraph>
      </Section>
    </EmailShell>
  );
}
