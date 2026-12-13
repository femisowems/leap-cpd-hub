import * as React from "react";
import {
  Body,
  Button,
  Column,
  Container,
  Head,
  Html,
  Link,
  Preview,
  Row,
  Section,
  Text,
} from "@react-email/components";

/**
 * Shared LEAP email chrome.
 *
 * Production email constraints drive every choice here:
 * - Table-based layout (Row/Column/Section render as tables) so Outlook on
 *   Windows — which renders with Microsoft Word's engine — holds together.
 * - All styles inline; no external CSS, no JavaScript, no web fonts
 *   (system font stack only).
 * - No hosted images: the LEAP wordmark is live text, so the email reads
 *   perfectly with images blocked. Swap in a hosted logo <Img> (with alt
 *   text) once assets are on a CDN.
 * - Dark-mode meta tags so clients that support them don't invert the
 *   navy/orange palette unpredictably.
 */

export const NAVY = "#112B65";
export const ORANGE = "#F06E20";
export const INK = "#33456E";
export const MUTED = "#5A6B8C";
export const PALE = "#F4F7FD";
export const BORDER = "#DBE4F5";
export const SITE_URL = "https://leap-cpd-hub.vercel.app";
export const LEAP_URL = "https://www.leaplegalsoftware.com/";

export const fontStack =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

export function EmailShell({
  preview,
  children,
}: {
  preview: string;
  children: React.ReactNode;
}) {
  return (
    <Html lang="en">
      <Head>
        <meta name="color-scheme" content="light dark" />
        <meta name="supported-color-schemes" content="light dark" />
      </Head>
      <Preview>{preview}</Preview>
      <Body
        style={{
          margin: 0,
          padding: "24px 12px",
          backgroundColor: "#EEF3FA",
          fontFamily: fontStack,
        }}
      >
        <Container
          style={{
            maxWidth: "600px",
            margin: "0 auto",
            backgroundColor: "#FFFFFF",
            border: `1px solid ${BORDER}`,
            borderRadius: "10px",
            overflow: "hidden",
          }}
        >
          <EmailHeader />
          {children}
          <EmailFooter />
        </Container>
      </Body>
    </Html>
  );
}

function EmailHeader() {
  return (
    <Section style={{ padding: "20px 28px 4px" }}>
      <Row>
        <Column style={{ width: "46px", verticalAlign: "middle" }}>
          {/* Live-text logo mark: survives image blocking. */}
          <table
            role="presentation"
            cellPadding={0}
            cellSpacing={0}
            style={{ borderCollapse: "collapse" }}
          >
            <tbody>
              <tr>
                <td
                  align="center"
                  style={{
                    width: "38px",
                    height: "38px",
                    backgroundColor: NAVY,
                    borderRadius: "6px",
                    color: ORANGE,
                    fontFamily: fontStack,
                    fontSize: "20px",
                    fontWeight: 900,
                    lineHeight: "38px",
                  }}
                >
                  {"\u2197"}
                </td>
              </tr>
            </tbody>
          </table>
        </Column>
        <Column style={{ verticalAlign: "middle" }}>
          <Link
            href={LEAP_URL}
            style={{
              color: ORANGE,
              fontFamily: fontStack,
              fontSize: "28px",
              fontWeight: 900,
              letterSpacing: "0.04em",
              textDecoration: "none",
            }}
          >
            LEAP
          </Link>
        </Column>
        <Column align="right" style={{ verticalAlign: "middle" }}>
          <Text
            style={{
              margin: 0,
              color: MUTED,
              fontFamily: fontStack,
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "0.16em",
            }}
          >
            CPD TRAINING HUB
          </Text>
        </Column>
      </Row>
    </Section>
  );
}

function EmailFooter() {
  return (
    <Section
      style={{
        backgroundColor: NAVY,
        padding: "18px 28px",
        marginTop: "24px",
      }}
    >
      <Text
        style={{
          margin: "0 0 6px",
          color: "#FFFFFF",
          fontFamily: fontStack,
          fontSize: "13px",
          fontWeight: 700,
        }}
      >
        LEAP Canada
      </Text>
      <Text
        style={{
          margin: "0 0 10px",
          color: "#CDD8EE",
          fontFamily: fontStack,
          fontSize: "12px",
          lineHeight: "1.7",
        }}
      >
        20 Bay Street, Toronto, ON
        <br />
        <Link href={LEAP_URL} style={{ color: ORANGE }}>
          leaplegalsoftware.com
        </Link>
      </Text>
      <Text
        style={{
          margin: 0,
          color: "#CDD8EE",
          fontFamily: fontStack,
          fontSize: "12px",
          lineHeight: "1.7",
        }}
      >
        {/* Replace # with the ESP's merge tags (e.g. {{unsubscribe_url}})
            before sending — CASL requires a working unsubscribe in every
            commercial message. */}
        <Link href="#" style={{ color: "#CDD8EE" }}>
          Unsubscribe
        </Link>
        {"  ·  "}
        <Link href="#" style={{ color: "#CDD8EE" }}>
          Manage preferences
        </Link>
        {"  ·  "}
        <Link href={SITE_URL} style={{ color: "#CDD8EE" }}>
          View in browser
        </Link>
      </Text>
    </Section>
  );
}

export function Badge({
  children,
  tone = "orange",
}: {
  children: React.ReactNode;
  tone?: "orange" | "green";
}) {
  const styles =
    tone === "green"
      ? { backgroundColor: "#E6F4EA", color: "#137333" }
      : { backgroundColor: "#FFF1E8", color: "#C24E0A" };
  return (
    <Section style={{ padding: "16px 28px 0" }}>
      <Text
        style={{
          display: "inline-block",
          margin: 0,
          padding: "5px 10px",
          borderRadius: "999px",
          fontFamily: fontStack,
          fontSize: "12px",
          fontWeight: 700,
          letterSpacing: "0.04em",
          ...styles,
        }}
      >
        {children}
      </Text>
    </Section>
  );
}

export function Headline({ children }: { children: React.ReactNode }) {
  return (
    <Section style={{ padding: "14px 28px 0" }}>
      <Text
        style={{
          margin: 0,
          color: NAVY,
          fontFamily: fontStack,
          fontSize: "29px",
          fontWeight: 800,
          lineHeight: "1.18",
        }}
      >
        {children}
      </Text>
    </Section>
  );
}

export function Paragraph({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <Text
      style={{
        margin: "0 0 14px",
        color: INK,
        fontFamily: fontStack,
        fontSize: "15px",
        lineHeight: "1.65",
        ...style,
      }}
    >
      {children}
    </Text>
  );
}

export function DetailsCard({ rows }: { rows: Array<[string, string]> }) {
  return (
    <Section style={{ padding: "6px 28px 0" }}>
      <table
        role="presentation"
        width="100%"
        cellPadding={0}
        cellSpacing={0}
        style={{
          borderCollapse: "separate",
          backgroundColor: PALE,
          border: `1px solid ${BORDER}`,
          borderRadius: "10px",
        }}
      >
        <tbody>
          <tr>
            <td style={{ padding: "16px 18px" }}>
              {rows.map(([label, value]) => (
                <Text
                  key={label}
                  style={{
                    margin: "0 0 8px",
                    color: NAVY,
                    fontFamily: fontStack,
                    fontSize: "14px",
                    lineHeight: "1.6",
                  }}
                >
                  <strong>{label}</strong> {value}
                </Text>
              ))}
            </td>
          </tr>
        </tbody>
      </table>
    </Section>
  );
}

export function PrimaryButton({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Button
      href={href}
      style={{
        display: "inline-block",
        backgroundColor: ORANGE,
        color: "#FFFFFF",
        fontFamily: fontStack,
        fontSize: "15px",
        fontWeight: 800,
        letterSpacing: "0.04em",
        textDecoration: "none",
        padding: "15px 28px",
        borderRadius: "6px",
      }}
    >
      {children}
    </Button>
  );
}

export function SecondaryButton({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Button
      href={href}
      style={{
        display: "inline-block",
        backgroundColor: "#FFFFFF",
        border: `2px solid ${NAVY}`,
        color: NAVY,
        fontFamily: fontStack,
        fontSize: "15px",
        fontWeight: 800,
        letterSpacing: "0.04em",
        textDecoration: "none",
        padding: "13px 24px",
        borderRadius: "6px",
      }}
    >
      {children}
    </Button>
  );
}
