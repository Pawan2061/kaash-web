import type { Metadata } from "next";
import { LEGAL_UPDATED } from "../content";
import { Clause, ContactLink, LegalDoc, List } from "../legal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What the Kaash app and kaash.live collect, why, and who else sees it.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalDoc title="Privacy Policy" updated={LEGAL_UPDATED}>
      <Clause title="1. Summary">
        <List>
          <li>Kaash never receives your private keys or seed phrase.</li>
          <li>Kaash does not store your balances or positions. The app reads them from each venue and shows them.</li>
          <li>Kaash keeps a record of the orders you place through it, linked to your public wallet address.</li>
          <li>The app has no advertising or analytics trackers. We do not sell your data.</li>
        </List>
        <p>
          This policy covers the Kaash mobile app and kaash.live. Kaash is responsible for the data described here.
          Contact: <ContactLink />
        </p>
      </Clause>

      <Clause title="2. What we collect">
        <p>
          <span className="text-fg">Sign-in identity.</span> You sign in with Google, Apple or an email code through
          Privy. Privy handles your email address and sign-in account. Kaash&rsquo;s servers receive your Privy user ID
          and use it to check that requests come from you.
        </p>
        <p>
          <span className="text-fg">Wallet addresses.</span> Privy creates an Ethereum and a Solana wallet for you. We
          store their public addresses, and the public address of any trading key you set up on a venue, so that we
          can check that an order is signed by you.
        </p>
        <p>
          <span className="text-fg">Order records.</span> For each order you send through Kaash, we store the venue,
          market, side, size, price limit, status, fill details, the venue&rsquo;s order ID and the times. We need
          these to check orders, track their outcome and show you a receipt.
        </p>
        <p>
          <span className="text-fg">Technical data.</span> Our servers and hosting providers process your IP address
          and basic request data to deliver the Service and to protect it from abuse.
        </p>
      </Clause>

      <Clause title="3. What stays on your phone">
        <p>
          Trading keys that the app creates for a venue are kept in your phone&rsquo;s secure storage (iOS Keychain or
          Android Keystore) and are never sent to Kaash. App settings, such as the theme, are stored on the phone too.
        </p>
      </Clause>

      <Clause title="4. Who else sees your data">
        <List>
          <li>
            <span className="text-fg">Privy</span> provides sign-in and your embedded wallets, and processes your email
            address or Google or Apple account under its own privacy policy.
          </li>
          <li>
            <span className="text-fg">Google or Apple</span>, if you sign in with them.
          </li>
          <li>
            <span className="text-fg">Trading venues</span> (Hyperliquid, Pacifica, Phoenix, GMTrade and GUM). The app
            connects to them directly to read your positions and balances, and every order you sign goes to the venue
            you chose. They receive your wallet address, your orders and your IP address, under their own policies.
          </li>
          <li>
            <span className="text-fg">Blockchain networks and RPC providers.</span> Orders and transactions on a public
            blockchain are visible to anyone and cannot be deleted, by us or by anyone else.
          </li>
          <li>
            <span className="text-fg">Hosting providers</span> that run our servers and this website.
          </li>
          <li>Authorities, when the law requires us to share data.</li>
        </List>
      </Clause>

      <Clause title="5. How long we keep it">
        <p>
          We keep your Privy user ID, wallet addresses and order records while you use Kaash, and afterwards only as long
          as we need them to resolve disputes or meet legal duties. Server logs are kept for a short time for security
          and troubleshooting.
        </p>
      </Clause>

      <Clause title="6. Your choices and rights">
        <p>
          You can ask us for a copy of the data we hold about you, to correct it, or to delete it. Email{" "}
          <ContactLink /> from the address you signed in with, or include your wallet address. We answer within 30 days.
          We cannot delete data that is on a public blockchain or held by a venue or Privy. Ask them directly for that.
        </p>
      </Clause>

      <Clause title="7. The website">
        <p>
          kaash.live sets no tracking cookies and runs no analytics. Our hosting provider processes your IP address to
          serve the pages.
        </p>
      </Clause>

      <Clause title="8. Security">
        <p>
          Servers never hold a private key and never sign on your behalf. Each order is signed on your phone, and our
          server checks that signature before the order goes to a venue. No system is perfectly secure, so keep your
          device and sign-in method safe.
        </p>
      </Clause>

      <Clause title="9. Children">
        <p>Kaash is not for anyone under 18, and we do not knowingly collect data from them.</p>
      </Clause>

      <Clause title="10. International transfers">
        <p>
          Kaash is run from Nepal. Our providers may process data in other countries, including where you do not live.
        </p>
      </Clause>

      <Clause title="11. Changes to this policy">
        <p>
          We will change the date at the top of this page when we update this policy, and give notice in the app or on
          this site before a material change applies.
        </p>
      </Clause>

      <Clause title="12. Contact">
        <p>
          Privacy questions and requests: <ContactLink />
        </p>
      </Clause>
    </LegalDoc>
  );
}
