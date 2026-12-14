/**
 * Renders the React Email templates to static, send-ready HTML in
 * emails/dist/. Run with: npm run email:export
 *
 * The exported files are what an ESP/SES send consumes (subject lines are
 * exported from each template module alongside the component).
 */
import * as React from "react";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { render } from "@react-email/render";
import CpdInvite, { subject as inviteSubject } from "../emails/cpd-invite";
import RegistrationConfirmation, {
  subject as confirmationSubject,
} from "../emails/registration-confirmation";

async function main() {
  const outDir = path.join(process.cwd(), "emails", "dist");
  await mkdir(outDir, { recursive: true });

  const files: Array<[string, string, React.ReactElement]> = [
    ["invite.html", inviteSubject, <CpdInvite />],
    ["confirmation.html", confirmationSubject, <RegistrationConfirmation />],
  ];

  for (const [name, subject, element] of files) {
    const html = await render(element, { pretty: true });
    if (/\{\{[^}]+\}\}/.test(html)) throw new Error(`${name} contains an unfilled merge tag`);
    const withSubject = `<!-- Subject: ${subject} -->\n${html}`;
    await writeFile(path.join(outDir, name), withSubject, "utf8");
    console.log(`emails/dist/${name}  (${html.length} bytes)  Subject: ${subject}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
