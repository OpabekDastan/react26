import { useCallback, useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../hooks/useAuth.js";
import { useFetch } from "../hooks/useFetch.js";
import { useMeta } from "../hooks/useMeta.js";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { useToast } from "../hooks/useToast.js";
import { useSavedCampaigns } from "../hooks/useSavedCampaigns.js";
import { useDashboard } from "../hooks/useDashboard.js";
import { fetchIncomingApplications, fetchMyApplications } from "../services/collaborationsService.js";
import { StatusBadge } from "../components/ui/StatusBadge.jsx";
import { StatCard } from "../components/ui/StatCard.jsx";
import * as profiles from "../services/profileService.js";
import { invalidate } from "../services/queryCache.js";
import { FormField } from "../components/ui/FormField.jsx";
import { InlineError } from "../components/ui/ErrorState.jsx";
import { Spinner } from "../components/ui/Loader.jsx";
import { formatCompact, formatDate, formatMoney } from "../utils/format.js";
import { fieldErrorsFromApi, validateRequired, validateUrl } from "../utils/validation.js";

function AccountCard() {
  const { user, updateName } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user.full_name);
  const [error, setError] = useState("");
  const submit = async (event) => {
    event.preventDefault();
    const problem = validateRequired(name, "Full name");
    if (problem) return setError(problem);
    try {
      await updateName(name.trim());
      toast.success("Name updated");
    } catch (updateError) {
      setError(updateError.message);
    }
  };
  return (
    <form className="card form" onSubmit={submit} noValidate>
      <div className="profile-head">
        <span className="avatar avatar--lg" aria-hidden="true">{user.full_name.slice(0, 1)}</span>
        <div>
          <h2>{user.full_name}</h2>
          <p className="muted small">{user.email} · {user.role === "business" ? "Business" : "Blogger"} · since {formatDate(user.created_at)}</p>
        </div>
      </div>
      <FormField label="Full name" value={name} onChange={(e) => { setName(e.target.value); setError(""); }} error={error} />
      <button type="submit" className="btn btn--primary" disabled={name.trim() === user.full_name}>Save name</button>
    </form>
  );
}

function BusinessProfileForm({ profile }) {
  const toast = useToast();
  const [values, setValues] = useState({
    companyName: profile?.company_name || "",
    city: profile?.city || "",
    website: profile?.website || "",
    description: profile?.description || "",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const change = (name) => (e) => setValues((v) => ({ ...v, [name]: e.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    const found = {};
    if (validateRequired(values.companyName, "Company name")) found.companyName = "Company name is required";
    if (values.website.trim() && validateUrl(values.website.trim())) found.website = validateUrl(values.website.trim());
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    setFormError("");
    try {
      await profiles.saveBusinessProfile(profile, values);
      invalidate("profile:");
      toast.success("Company profile saved");
    } catch (error) {
      setErrors(fieldErrorsFromApi(error, { company_name: "companyName" }));
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  };
  return (
    <form className="card form" onSubmit={submit} noValidate>
      <h2>Company profile</h2>
      {!profile && <p className="notice small">Fill in your company so bloggers know who they work with.</p>}
      <InlineError message={formError} />
      <div className="form__row">
        <FormField label="Company name" required value={values.companyName} onChange={change("companyName")} error={errors.companyName} />
        <FormField label="City" value={values.city} onChange={change("city")} error={errors.city} />
      </div>
      <FormField label="Website" type="url" value={values.website} onChange={change("website")} error={errors.website} placeholder="https://…" />
      <FormField label="About the company" as="textarea" rows={3} value={values.description} onChange={change("description")} />
      <button type="submit" className="btn btn--primary" disabled={saving}>{saving ? "Saving…" : "Save profile"}</button>
    </form>
  );
}

function BloggerProfileForm({ profile }) {
  const toast = useToast();
  const { niches } = useMeta();
  const [values, setValues] = useState({
    nickname: profile?.nickname || "",
    city: profile?.city || "",
    bio: profile?.bio || "",
    pricePerPost: profile ? String(Number(profile.price_per_post)) : "",
    niches: profile?.niches?.map((n) => n.id) || [],
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const change = (name) => (e) => setValues((v) => ({ ...v, [name]: e.target.value }));
  const toggleNiche = (id) =>
    setValues((v) => ({ ...v, niches: v.niches.includes(id) ? v.niches.filter((n) => n !== id) : [...v.niches, id] }));

  const submit = async (event) => {
    event.preventDefault();
    const found = {};
    if (!/^[a-zA-Z0-9_.]{3,}$/.test(values.nickname.trim())) found.nickname = "3+ letters, digits, _ or .";
    if (values.pricePerPost === "" || Number(values.pricePerPost) < 0) found.pricePerPost = "Enter your price";
    if (!values.niches.length) found.niches = "Choose at least one niche";
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    setFormError("");
    try {
      await profiles.saveBloggerProfile(profile, values);
      invalidate("profile:");
      toast.success("Blogger profile saved");
    } catch (error) {
      setErrors(fieldErrorsFromApi(error, { price_per_post: "pricePerPost" }));
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card form" onSubmit={submit} noValidate>
      <h2>Blogger profile</h2>
      {!profile && <p className="notice small">Brands see this profile in recommendations.</p>}
      <InlineError message={formError} />
      <div className="form__row form__row--3">
        <FormField label="Nickname" required value={values.nickname} onChange={change("nickname")} error={errors.nickname} />
        <FormField label="City" value={values.city} onChange={change("city")} />
        <FormField label="Price per post, ₸" type="number" min="0" required value={values.pricePerPost} onChange={change("pricePerPost")} error={errors.pricePerPost} />
      </div>
      <FormField label="Bio" as="textarea" rows={3} value={values.bio} onChange={change("bio")} />
      <fieldset className={`field${errors.niches ? " field--invalid" : ""}`}>
        <legend>Niches *</legend>
        <div className="chips">
          {niches.map((niche) => (
            <button key={niche.id} type="button" aria-pressed={values.niches.includes(niche.id)} className={`chip${values.niches.includes(niche.id) ? " chip--on" : ""}`} onClick={() => toggleNiche(niche.id)}>
              {niche.name}
            </button>
          ))}
        </div>
        {errors.niches && <span className="field__error">{errors.niches}</span>}
      </fieldset>
      {profile?.social_accounts?.length > 0 && (
        <div>
          <h3>Social accounts</h3>
          <ul className="chips">
            {profile.social_accounts.map((acc) => (
              <li key={acc.id} className="chip">{acc.platform}: @{acc.username} · {formatCompact(acc.followers_count)}{acc.is_verified ? " ✓" : ""}</li>
            ))}
          </ul>
        </div>
      )}
      <button type="submit" className="btn btn--primary" disabled={saving}>{saving ? "Saving…" : "Save profile"}</button>
    </form>
  );
}

const RECENT = { page: 1, pageSize: 4 };

// personal activity: numbers from /dashboard + the latest applications
function ActivityCard({ isBusiness, savedCount }) {
  const { data } = useDashboard();
  const recent = useFetch(
    `applications:recent:${isBusiness ? "business" : "blogger"}`,
    useCallback(
      (signal) => (isBusiness ? fetchIncomingApplications(RECENT, signal) : fetchMyApplications(RECENT, signal)),
      [isBusiness],
    ),
  );
  const p = data?.personal;

  return (
    <section className="card">
      <div className="section__head">
        <h2>My activity</h2>
        <Link to="/dashboard" className="link-arrow">Dashboard →</Link>
      </div>
      {!p ? (
        <Spinner />
      ) : (
        <div className="grid grid--stats">
          {isBusiness ? (
            <>
              <StatCard label="Campaigns" value={p.campaigns_total} hint={`${p.campaigns_active} active`} to="/my-campaigns" />
              <StatCard label="Applications received" value={p.applications_total} hint={`${p.applications_pending} waiting`} to="/applications" />
              <StatCard label="Running contracts" value={p.contracts_active} to="/contracts" />
              <StatCard label="Spent" value={formatMoney(p.spent)} />
            </>
          ) : (
            <>
              <StatCard label="Applications sent" value={p.applications_total} hint={`${p.applications_accepted} accepted`} to="/applications" />
              <StatCard label="Active contracts" value={p.contracts_active} to="/contracts" />
              <StatCard label="Earned" value={formatMoney(p.earned)} />
              <StatCard label="Posts" value={p.posts_total} hint={`${formatCompact(p.views_total)} views`} />
            </>
          )}
          <StatCard label="Saved campaigns" value={savedCount} to="/saved" />
        </div>
      )}
      <h3 className="activity__title">{isBusiness ? "Latest applications to my campaigns" : "My latest applications"}</h3>
      {recent.data?.results?.length ? (
        <ul className="activity">
          {recent.data.results.map((item) => (
            <li key={item.id} className="activity__row">
              <Link to={`/campaigns/${item.campaign}`}>{item.campaign_title}</Link>
              <span className="muted small">
                {isBusiness ? item.blogger_name : item.company_name} · {formatDate(item.created_at)}
              </span>
              <span className="activity__end">
                <span className="num">{formatMoney(item.offered_price)}</span>
                <StatusBadge status={item.status} />
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted small">{recent.loading ? "Loading…" : "Nothing yet."}</p>
      )}
    </section>
  );
}

export default function Profile() {
  usePageTitle("Profile");
  const { user, isBusiness, logout } = useAuth();
  const { count } = useSavedCampaigns();
  const fetcher = useCallback(
    (signal) => (isBusiness ? profiles.fetchBusinessProfile(signal) : profiles.fetchBloggerProfile(signal)),
    [isBusiness],
  );
  const { data, loading } = useFetch(`profile:${user.role}:${user.id}`, fetcher);

  return (
    <div className="page page--narrow">
      <header className="page__head">
        <h1>Profile</h1>
        <button type="button" className="btn btn--ghost btn--sm" onClick={logout}>Log out</button>
      </header>
      <AccountCard />
      <ActivityCard isBusiness={isBusiness} savedCount={count} />
      {loading && data === null ? (
        <Spinner />
      ) : isBusiness ? (
        <BusinessProfileForm key={data?.id || "new"} profile={data} />
      ) : (
        <BloggerProfileForm key={data?.id || "new"} profile={data} />
      )}
    </div>
  );
}
