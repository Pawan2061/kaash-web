import type { Metadata } from "next";
import { LEGAL_UPDATED } from "../content";
import { Clause, ContactLink, LegalDoc, List } from "../legal";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms for using the Kaash mobile app and kaash.live.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalDoc title="Terms of Service" updated={LEGAL_UPDATED}>
      <Clause title="1. Who we are">
        <p>
          Kaash (&ldquo;Kaash&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) makes the Kaash mobile app and the website
          kaash.live (together, the &ldquo;Service&rdquo;). These terms are an agreement between you and Kaash. By
          using the Service, you accept them. If you do not accept them, do not use the Service.
        </p>
        <p>
          Contact: <ContactLink />
        </p>
      </Clause>

      <Clause title="2. What Kaash does">
        <p>
          Kaash is a non-custodial interface for perpetual futures (&ldquo;perps&rdquo;) on third-party trading venues,
          currently Hyperliquid, Pacifica, Phoenix and GMTrade. Kaash shows market data from these venues, compares
          venues for an order, and prepares orders for you to review.
        </p>
        <List>
          <li>You choose the venue and you sign each order on your own device. Kaash never places, routes or splits an order on its own.</li>
          <li>Kaash never holds your funds, never has custody of your assets and cannot withdraw from your wallet or venue accounts.</li>
          <li>Kaash is not a broker, exchange, dealer, investment adviser or bank, and is not a party to any trade you make on a venue.</li>
        </List>
      </Clause>

      <Clause title="3. Who may use Kaash">
        <p>You may use the Service only if all of these are true:</p>
        <List>
          <li>You are at least 18 years old and able to enter a binding contract.</li>
          <li>
            You are not a resident of, located in, or incorporated in the United States, the United Kingdom, the European
            Union or Canada. Perp trading through Kaash is not offered there.
          </li>
          <li>
            You are not located in a country or region under comprehensive sanctions, and you are not named on a
            sanctions list.
          </li>
          <li>Using perps, and using each venue you trade on, is lawful where you are.</li>
        </List>
        <p>
          You must not use a VPN or any other means to hide your location to get around these limits. Each venue has its
          own eligibility rules, and you must meet them too.
        </p>
      </Clause>

      <Clause title="4. Your account, wallet and keys">
        <p>
          You sign in with Google, Apple or an email code. Sign-in and your embedded wallets are provided by Privy, a
          third party, under its own terms. Some venues also use a trading key that the app creates on your phone and
          keeps in the phone&rsquo;s secure storage. A trading key can place and cancel orders. It cannot withdraw funds.
        </p>
        <p>
          You are responsible for your device, your sign-in method and everything signed with your wallet or trading
          keys. Kaash does not have your private keys and cannot recover them, freeze your funds, or reverse a
          transaction. You can remove a trading key in the app or on its venue, including after you lose a device.
        </p>
      </Clause>

      <Clause title="5. Venues and other third parties">
        <p>
          Every order is executed by the venue you choose, under that venue&rsquo;s own terms. The venue, not Kaash,
          controls matching, fills, prices, margin, liquidation, funding payments and fees. Venues, blockchains, oracles,
          wallet providers and other third parties can fail, pause, change their rules or lose funds. Kaash does not
          control them and is not responsible for them.
        </p>
      </Clause>

      <Clause title="6. Fees">
        <p>
          On Hyperliquid, Kaash charges a builder fee on each order you place through the app. You approve the rate on
          Hyperliquid when you set up trading there, and the order ticket shows the Kaash fee of each order before you
          sign.
          Kaash charges no fee of its own on other venues today. Venues and networks charge their own fees, which are
          not set by Kaash. We will show any new Kaash fee in the app before it applies to an order.
        </p>
      </Clause>

      <Clause title="7. Information, not advice">
        <p>
          Prices, funding rates, venue comparisons, market checks and warnings in the Service are information, not
          financial, investment, legal or tax advice. Data comes from third parties and can be delayed, incomplete or
          wrong. Kaash marks data it knows to be stale or unavailable, but cannot promise that every value is correct.
          A recommended venue or a passed check does not mean an order will fill, make money or avoid liquidation.
          You make your own decisions.
        </p>
      </Clause>

      <Clause title="8. Risks">
        <p>Trading perps carries a high risk of loss. By using the Service, you accept that:</p>
        <List>
          <li>Leverage magnifies losses. A position can be liquidated and you can lose all the margin in it.</li>
          <li>Funding rates change every hour, can turn against you and can exceed what you earn.</li>
          <li>Prices can move sharply, and a venue&rsquo;s mark or oracle price can differ from other markets.</li>
          <li>Smart contracts, blockchains and venues can have bugs, outages or exploits.</li>
          <li>Blockchain transactions are final. A signed order or transfer cannot be undone.</li>
          <li>Laws on digital assets and derivatives change and can limit what you may do.</li>
        </List>
        <p>Only trade with money you can afford to lose.</p>
      </Clause>

      <Clause title="9. Acceptable use">
        <p>You agree not to:</p>
        <List>
          <li>break any law, or use the Service for money laundering, fraud, market manipulation or sanctions evasion;</li>
          <li>attack, overload, probe or interfere with the Service or its servers;</li>
          <li>reverse engineer the Service except where the law allows it;</li>
          <li>use the Service to harm others or to break a venue&rsquo;s terms.</li>
        </List>
      </Clause>

      <Clause title="10. Availability and changes">
        <p>
          We may change, pause or stop any part of the Service, including support for a venue, at any time. We may
          suspend or end your access if you break these terms or if the law requires it. Because Kaash is
          non-custodial, your funds stay in your wallet and venue accounts, and you can reach them through each venue
          directly.
        </p>
      </Clause>

      <Clause title="11. Intellectual property">
        <p>
          The Service, including its software, design and the Kaash name and logo, belongs to Kaash. We give you a
          personal, non-transferable licence to use the app for its intended purpose under these terms. Venue names and
          logos belong to their owners.
        </p>
      </Clause>

      <Clause title="12. No warranty">
        <p>
          The Service is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;, without warranties of any kind,
          express or implied, including fitness for a particular purpose, accuracy and uninterrupted operation, to the
          fullest extent the law allows.
        </p>
      </Clause>

      <Clause title="13. Limitation of liability">
        <p>
          To the fullest extent the law allows, Kaash and its developers are not liable for any indirect, incidental,
          special or consequential loss, or for lost profits, trading losses, liquidations, lost funds or lost data,
          arising from your use of the Service, a venue or any other third party. Our total liability for any claim
          about the Service is limited to the greater of the fees Kaash received from your orders in the 12 months
          before the claim and USD 100. Nothing in these terms limits liability that cannot be limited by law.
        </p>
      </Clause>

      <Clause title="14. Indemnity">
        <p>
          You agree to cover Kaash for claims, losses and costs that arise from your breach of these terms or your
          breach of law or of a third party&rsquo;s rights.
        </p>
      </Clause>

      <Clause title="15. Governing law">
        <p>
          These terms are governed by the laws of Nepal. The courts of Kathmandu, Nepal have exclusive jurisdiction over
          any dispute about them or the Service.
        </p>
      </Clause>

      <Clause title="16. Changes to these terms">
        <p>
          We may update these terms. We will change the date at the top of this page and, for a material change, give
          notice in the app or on this site before it applies. If you keep using the Service after a change, you accept the new terms.
        </p>
      </Clause>

      <Clause title="17. Contact">
        <p>
          Questions about these terms: <ContactLink />
        </p>
      </Clause>
    </LegalDoc>
  );
}
