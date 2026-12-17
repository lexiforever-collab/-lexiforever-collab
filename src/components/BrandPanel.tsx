import Logo from "./Logo";

export default function BrandPanel() {
  return (
    <aside className="brand">
      <Logo size={48} />
      <div>
        <h1>Prosperity is a<br />shared undertaking.</h1>
        <p>ETHOS INSURANCE Cooperative Investment unites mutual protection with disciplined, long-horizon investing, so that the interests of the institution and those of its members remain one and the same.</p>
      </div>
      <ul>
        <li>Member-owned by design, accountable by principle</li>
        <li>Prudent stewardship of capital across generations</li>
        <li>Clear, candid account and transaction reporting</li>
      </ul>
    </aside>
  );
}
