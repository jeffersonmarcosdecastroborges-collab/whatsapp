const accounts = [
  { label: "WhatsApp Comercial", detail: "Conta de demonstração 01" },
  { label: "WhatsApp Suporte", detail: "Conta de demonstração 02" },
];

export default function App() {
  return <main className="shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark">M</span><span>multdesk</span></div>
      <small className="section-label">ESPAÇO DE TRABALHO</small>
      <button className="nav active">▣ <span>Caixa de entrada</span></button>
      <button className="nav">◷ <span>Não lidas</span></button>
      <button className="nav">☆ <span>Favoritas</span></button>
      <small className="section-label accounts-label">CONTAS WHATSAPP</small>
      {accounts.map(a => <div className="account" key={a.label}><i/><div><b>{a.label}</b><small>{a.detail}</small></div></div>)}
      <button className="add" disabled>＋ Adicionar conta (em breve)</button>
      <div className="user"><span className="avatar">AD</span><div><b>Administrador</b><small>Plano de demonstração</small></div></div>
    </aside>
    <section className="content">
      <header><div><small className="eyebrow">CENTRAL DE ATENDIMENTO</small><h1>Caixa de entrada</h1></div><span className="pill">● Fundação em desenvolvimento</span></header>
      <article className="welcome">
        <div className="hero-mark">M</div><small className="eyebrow">BEM-VINDO AO MULTDESK</small>
        <h2>Suas conversas, em um só lugar.</h2>
        <p>Estamos preparando sua central de atendimento. A estrutura web e a infraestrutura Cloudflare estão sendo organizadas.</p>
        <div className="steps">
          <div><span className="done">✓</span><div><b>Projeto web criado</b><small>Interface React e TypeScript configurada.</small></div></div>
          <div><span className="done">✓</span><div><b>API Cloudflare iniciada</b><small>Worker e endpoint de saúde preparados.</small></div></div>
          <div><span className="pending">3</span><div><b>Conectar WhatsApp Business</b><small>Próxima etapa: autenticação, Meta e webhooks.</small></div></div>
        </div>
      </article>
      <footer>Multdesk Online · Fundação técnica · Ainda não conectado à Meta</footer>
    </section>
  </main>;
}
