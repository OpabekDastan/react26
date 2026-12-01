import { useCallback } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useFetch } from "../hooks/useFetch.js";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { useToast } from "../hooks/useToast.js";
import { createCampaign, fetchCampaign, updateCampaign } from "../services/campaignsService.js";
import { invalidate } from "../services/queryCache.js";
import { CampaignForm, fromCampaign } from "../components/campaigns/CampaignForm.jsx";
import { PageLoader } from "../components/ui/Loader.jsx";
import { ErrorState } from "../components/ui/ErrorState.jsx";
import { isValidId, NOT_FOUND_ERROR } from "../utils/validation.js";

// /my-campaigns/new and /my-campaigns/:id/edit
export default function CampaignEditor() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const toast = useToast();
  usePageTitle(isNew ? "New campaign" : "Edit campaign");

  const { data: campaign, error, refetch } = useFetch(
    isNew || !isValidId(id) ? null : `campaign:${id}:user`,
    useCallback((signal) => fetchCampaign(id, signal), [id]),
  );

  const submit = async (values) => {
    const saved = isNew ? await createCampaign(values) : await updateCampaign(id, values);
    invalidate("campaign", "mycampaigns", "dashboard");
    toast.success(isNew ? "Draft created — activate it when you are ready" : "Campaign updated");
    navigate(`/campaigns/${saved.id}`);
  };

  if (!isNew && !isValidId(id)) return <div className="page"><ErrorState error={NOT_FOUND_ERROR} /></div>;
  if (!isNew && error) return <div className="page"><ErrorState error={error} onRetry={refetch} /></div>;
  if (!isNew && !campaign) return <PageLoader />;
  if (campaign && !campaign.is_owner) {
    return <div className="page"><ErrorState error={{ status: 403, message: "Only the owner can edit this campaign." }} /></div>;
  }

  return (
    <div className="page page--narrow">
      <nav className="breadcrumbs" aria-label="Breadcrumbs">
        <Link to="/my-campaigns">My campaigns</Link> <span aria-hidden="true">/</span>{" "}
        <span>{isNew ? "New" : campaign.title}</span>
      </nav>
      <h1>{isNew ? "New campaign" : "Edit campaign"}</h1>
      <CampaignForm
        key={campaign?.id || "new"}
        isNew={isNew}
        initialValues={campaign ? fromCampaign(campaign) : undefined}
        submitLabel={isNew ? "Create draft" : "Save changes"}
        onSubmit={submit}
        onCancel={() => navigate(-1)}
      />
    </div>
  );
}
