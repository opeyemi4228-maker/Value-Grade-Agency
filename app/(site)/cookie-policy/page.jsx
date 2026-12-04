import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import LegalPage, { Fill, H2, P, Table } from "@/components/LegalPage";
import CookieSettingsButton from "@/components/CookieSettingsButton";
import { legal } from "@/lib/legal";
import { cookieInventory, hasOptionalTools } from "@/lib/cookies";

// Copy: Website Handbook, Part 3 · Cookie Policy. The table comes from lib/cookies.js.
export const metadata = pageMeta({
  title: "Cookie Policy",
  description: "How Value Grade Agency uses cookies and similar tools on this website, and how to change your choices.",
  path: "/cookie-policy",
});

const link = "font-semibold text-forest underline decoration-orange underline-offset-2";

export default function CookiePolicyPage() {
  return (
    <LegalPage title="Cookie Policy" effective={legal.effective.cookies}>
      <P>
        This policy explains how Value Grade Agency uses cookies and similar tools on this website. You can review or change your choices at any time by selecting <b>Cookie Settings</b> in the footer.
      </P>

      <H2>What are cookies?</H2>
      <P>
        A cookie is a small file that a website stores in your browser. It can, for example, remember the cookie choice you made on your last visit. Similar technologies, including browser storage and tracking tags, can store information or record an interaction. This policy covers those tools as well.
      </P>

      <H2>Which tools does VGA use?</H2>
      <P>
        <b>Necessary tools</b> support core functions such as website security, network stability and accessibility. The list below identifies each tool and its purpose.
      </P>
      {hasOptionalTools ? (
        <P>
          <b>Optional tools</b> run only after you accept the relevant category. For example, if you allow audience measurement, an analytics tool may record which pages people visit and which campaign links bring them to the site. You can reject optional tools and still read the website or contact VGA.
        </P>
      ) : (
        <P>This website currently uses only necessary tools. If we add an optional tool, it will run only after you accept its category.</P>
      )}

      <H2>Cookies and tracking tools on this site</H2>
      <Table
        head={["Tool or cookie name", "Organisation responsible", "What it does", "Category", "How long it lasts"]}
        rows={cookieInventory().map((c) => [c.name, c.owner, c.purpose, c.category, <Fill key={c.name} value={c.duration} label="Duration" />])}
      />

      <H2>How to manage your choices</H2>
      {hasOptionalTools && (
        <P>
          When the cookie banner appears, select <b>Accept Optional Cookies</b>, <b>Reject Optional Cookies</b> or <b>Manage Choices</b>. In the settings panel, you can turn available optional categories on or off and select <b>Save My Choices</b>.
        </P>
      )}
      <P>
        To withdraw permission later, open <b>Cookie Settings</b> in the footer, turn off the relevant category and save. Your new choice applies to future tracking in that browser. If you clear your browser storage, switch devices or use another browser, you may need to choose again.
      </P>
      <P>
        Your browser also lets you inspect or delete cookies already stored on your device. Blocking necessary cookies in your browser may affect functions such as remembering your preferences.
      </P>
      <CookieSettingsButton className="mt-6 inline-flex h-11 items-center rounded-full bg-forest px-5 text-sm font-bold text-soft transition-colors hover:bg-orange hover:text-ink" />

      <H2>Booking and external services</H2>
      <P>
        If a booking tool embedded on a VGA page uses optional tracking, you can decide whether to enable it. If a link takes you to a separate provider&apos;s website, that provider&apos;s cookie information and settings apply there. You can also use VGA&apos;s <Link href="/contact" className={link}>Contact</Link> page to request a call.
      </P>

      <H2>Questions</H2>
      <P>
        For questions about a cookie or tracking tool listed here, email <Fill value={legal.privacyEmail} label="Privacy email address" />. Our <Link href="/privacy-policy" className={link}>Privacy Policy</Link> explains how VGA handles personal information and how to exercise your rights.
      </P>
    </LegalPage>
  );
}
