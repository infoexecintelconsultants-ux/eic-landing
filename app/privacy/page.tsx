import type { Metadata } from 'next';
import { notice, site } from '@/content/home';

export const metadata: Metadata = {
  title: 'EIC: privacy notice',
  description: 'What the EIC website stores when you send an enquiry or take the assessment, who handles it, and how to have it corrected or deleted.',
  alternates: { canonical: '/privacy' },
};

// Draft: every sentence describes what the code does. The client and a lawyer must approve it, and supply
// site.email and site.grievance (content/home.ts), before the site takes real enquiries.
// Plain links: a full page load runs the kit's scripts again, which the homepage's form needs.
export default function Privacy() {
  const contact = site.email
    ? <>write to <a href={`mailto:${site.email}`}>{site.email}</a></>
    : <>use the <a href="/#book">enquiry form</a></>;
  return (
    <main id="top">
      <section className="prose" aria-labelledby="privacy-h">
        <div className="wrap">
          <h1 id="privacy-h">Privacy notice</h1>
          <p>This notice covers the website of {site.fullName} ({site.name}). Version of {new Date(notice.version).toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'UTC' })}.</p>

          <h2>What we store</h2>
          <ul>
            <li><strong>When you send an enquiry:</strong> your name, email address and company, your role if you give it, the area you are interested in and your business challenge.</li>
            <li><strong>When you ask for your assessment by email:</strong> your email address, your answers and the result.</li>
            <li><strong>When you finish the assessment without giving an address:</strong> your answers and the result, with nothing that says who you are. If you then send us an enquiry about your result, we link the two.</li>
          </ul>
          <p>With each of these we store the time, the page you sent it from and any campaign tag in its address.</p>

          <h2>Why we store it</h2>
          <p>We use it to reply to you, to send the email you asked for, and to see how the assessment is used. We do not sell it, and we do not add you to a mailing list.</p>

          <h2>Who handles it</h2>
          <p>These companies process it for us, and their servers may be outside India:</p>
          <ul>
            <li>Vercel hosts the website. Like any web host, it also sees your internet address.</li>
            <li>Neon stores the database.</li>
            <li>Resend sends the emails.</li>
          </ul>
          <p>When you send a form, Vercel also checks that a person sent it and not a program. That check reads technical details of your browser and may set a cookie.</p>
          <p>We count visits with Vercel Web Analytics: which pages are read, where visitors came from, roughly where they are and what kind of device they use, and how often a form is sent or the assessment finished. Vercel Speed Insights measures how quickly the pages load and respond on your device. Neither sets cookies, we cannot tell who you are from them, and nothing you type is sent to them. We use no advertising.</p>
          <p>Until an enquiry is sent, what you type stays in your own browser tab, so that a reload does not lose it.</p>

          <h2>How long we keep it</h2>
          <p>We delete what you send from our website database 24 months after the last form you sent us, or sooner if you ask. An assessment finished without giving an address is deleted after 24 months.</p>

          <h2>Your choices</h2>
          <p>To see, correct or delete what we hold about you, or to withdraw your consent, {contact}. Use the same email address you gave us, so that we can find it.</p>
          {site.grievance && <p>For a complaint about how we handle your data, write to {site.grievance}. We answer within one month.</p>}

          <p><a className="link" href="/">Back to the EIC homepage</a></p>
        </div>
      </section>
    </main>
  );
}
