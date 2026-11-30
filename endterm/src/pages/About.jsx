import { usePageTitle } from "../hooks/usePageTitle.js";

export default function About() {
  usePageTitle("About");
  return (
    <div className="page page--narrow">
      <h1>About CollabHub</h1>
      <p className="lead">
        CollabHub is a marketplace where small and medium businesses in Kazakhstan find bloggers for
        advertising — without agencies and without lost chats.
      </p>

      <section className="card prose">
        <h2>How a deal goes</h2>
        <ol>
          <li>A business creates a campaign (draft) and activates it.</li>
          <li>Bloggers find it with search and filters and apply with a price and a message.</li>
          <li>The business accepts one application — a draft contract appears automatically.</li>
          <li>The blogger agrees, the business starts the work.</li>
          <li>The blogger submits posts with views, likes and comments; the business approves them.</li>
          <li>When all posts are approved the contract is completed and both sides leave a review.</li>
        </ol>
      </section>

      <section className="card prose">
        <h2>What is inside</h2>
        <ul>
          <li>Django REST API with JWT, Redis cache, Celery tasks and EN / RU / KK translations.</li>
          <li>React 19 + Redux Toolkit + React Router frontend, installable as a PWA.</li>
          <li>Works offline: the app shell and the pages you already opened are saved on the device.</li>
          <li>Guests can save campaigns on the device; after login they move to the account.</li>
        </ul>
      </section>

      <section className="card prose">
        <h2>Team</h2>
        <p>KBTU, Web development end-term project. Backend by the CollabHub team, React frontend by Dastan Opabek.</p>
      </section>
    </div>
  );
}
